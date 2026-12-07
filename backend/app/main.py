
import logging
import os
from fastapi.middleware.cors import CORSMiddleware

from contextlib import asynccontextmanager

from fastapi import (
    FastAPI,
    UploadFile,
    File,
    HTTPException,
    Depends
)

from fastapi.middleware.cors import CORSMiddleware
from starlette.concurrency import run_in_threadpool
from sqlalchemy.orm import Session
from dotenv import load_dotenv

from .extractor import extract_invoice
from .validator import validate_invoice


import json

from datetime import datetime, timezone

from .database import AuditLog

from .schemas import (
    InvoiceUpdate,
    ApprovalRequest,
    ReviewRequest,
    ValidationIssue
)

from .review import (
    revalidate_invoice,
    update_invoice_record
)


from .database import (
    init_db,
    get_db,
    InvoiceRecord
)

from .duplicates import (
    generate_file_hash,
    normalize_text,
    normalize_invoice_number,
    check_duplicates
)

from .schemas import Invoice, ValidationResult

load_dotenv()

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):

    init_db()

    yield


app = FastAPI(
    title="InvoiceGuard AI",
    description="AI-powered invoice verification system",
    version="1.0.0",
    lifespan=lifespan
)
allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

frontend_url = os.getenv("FRONTEND_URL")

if frontend_url:
    allowed_origins.append(frontend_url.rstrip("/"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)


ALLOWED_TYPES = {
    "application/pdf",
    "image/jpeg",
    "image/png"
}

MAX_FILE_SIZE = 10 * 1024 * 1024


@app.get("/")
def root():

    return {
        "message": "Welcome to InvoiceGuard AI",
        "currency": "INR",
        "status": "running"
    }


@app.get("/health")
def health_check():

    return {"status": "healthy"}


@app.post("/api/invoices/extract")
async def upload_invoice(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):

    try:

        if file.content_type not in ALLOWED_TYPES:

            raise HTTPException(
                status_code=400,
                detail="Only PDF, JPG and PNG are supported."
            )

        file_bytes = await file.read(MAX_FILE_SIZE + 1)

        if not file_bytes:

            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty."
            )

        if len(file_bytes) > MAX_FILE_SIZE:

            raise HTTPException(
                status_code=413,
                detail="Maximum file size is 10 MB."
            )

        # Generate unique file fingerprint
        file_hash = generate_file_hash(file_bytes)

        # Check exact duplicates before calling AI
        existing = db.query(InvoiceRecord).filter(
            InvoiceRecord.file_hash == file_hash
        ).first()

        if existing:

            raise HTTPException(
                status_code=409,
                detail={
                    "message": "Exact duplicate invoice detected.",
                    "existing_invoice_id": existing.id,
                    "existing_status": existing.status
                }
            )

        # AI extraction
        invoice = await run_in_threadpool(
            extract_invoice,
            file_bytes,
            file.content_type
        )

        # Financial validation
        validation = validate_invoice(invoice)

        # Duplicate detection
        duplicate_issues = check_duplicates(
            db,
            invoice,
            file_hash
        )

        validation.issues.extend(duplicate_issues)

        # Recalculate status
        if any(
            issue.severity == "error"
            for issue in validation.issues
        ):
            validation.status = "blocked"

        elif validation.issues:
            validation.status = "needs_review"

        else:
            validation.status = "ready_for_review"

        # Store structured invoice
        record = InvoiceRecord(
            filename=file.filename,
            file_hash=file_hash,

            vendor_name=invoice.vendor_name,

            vendor_key=normalize_text(
                invoice.vendor_name
            ),

            vendor_gstin=invoice.vendor_gstin,

            invoice_number=invoice.invoice_number,

            invoice_number_key=normalize_invoice_number(
                invoice.invoice_number
            ),

            invoice_date=invoice.invoice_date,
            currency=invoice.currency,

            grand_total=(
                str(invoice.grand_total)
                if invoice.grand_total is not None
                else None
            ),

            status=validation.status,

            invoice_data=invoice.model_dump_json(),

            validation_data=validation.model_dump_json()
        )

        db.add(record)
        db.commit()
        db.refresh(record)

        return {
            "success": True,
            "invoice_id": record.id,
            "filename": file.filename,
            "invoice": invoice,
            "validation": validation,
            "status": validation.status
        }

    except HTTPException:

        db.rollback()
        raise

    except Exception as exc:

        db.rollback()

        logger.exception("Invoice processing failed")

        raise HTTPException(
            status_code=500,
            detail="Invoice processing failed."
        )

    finally:

        await file.close()


@app.get("/api/invoices")
def get_invoices(
    db: Session = Depends(get_db)
):

    records = db.query(InvoiceRecord).order_by(
        InvoiceRecord.id.desc()
    ).all()

    return [
        {
            "id": record.id,
            "filename": record.filename,
            "vendor_name": record.vendor_name,
            "invoice_number": record.invoice_number,
            "invoice_date": record.invoice_date,
            "currency": record.currency,
            "grand_total": record.grand_total,
            "status": record.status,
            "created_at": record.created_at
        }
        for record in records
    ]


@app.get("/api/invoices/{invoice_id}")
def get_invoice(
    invoice_id: int,
    db: Session = Depends(get_db)
):

    record = db.get(InvoiceRecord, invoice_id)

    if not record:

        raise HTTPException(
            status_code=404,
            detail="Invoice not found."
        )

    return {
        "invoice_id": record.id,
        "filename": record.filename,
        "invoice": Invoice.model_validate_json(
            record.invoice_data
        ),
        "validation": ValidationResult.model_validate_json(
            record.validation_data
        ),
        "status": record.status
    }



@app.put("/api/invoices/{invoice_id}")
def correct_invoice(
    invoice_id: int,
    payload: InvoiceUpdate,
    db: Session = Depends(get_db)
):

    record = db.get(InvoiceRecord, invoice_id)

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Invoice not found."
        )

    if record.status == "approved":
        raise HTTPException(
            status_code=409,
            detail="Approved invoices cannot be modified."
        )

    old_data = Invoice.model_validate_json(
        record.invoice_data
    ).model_dump(mode="json")

    new_invoice = payload.invoice

    validation = revalidate_invoice(
        db,
        new_invoice,
        record.file_hash,
        exclude_id=record.id
    )

    update_invoice_record(
        record,
        new_invoice,
        validation
    )

    new_data = new_invoice.model_dump(mode="json")

    changes = {}

    for field in old_data:
        if old_data[field] != new_data[field]:
            changes[field] = {
                "old": old_data[field],
                "new": new_data[field]
            }

    audit = AuditLog(
        invoice_id=record.id,
        action="invoice_corrected",
        details=json.dumps({
            "reason": payload.correction_reason,
            "changes": changes
        })
    )

    db.add(audit)
    db.commit()
    db.refresh(record)

    return {
        "success": True,
        "invoice_id": record.id,
        "invoice": new_invoice,
        "validation": validation,
        "status": record.status
    }



@app.post("/api/invoices/{invoice_id}/approve")
def approve_invoice(
    invoice_id: int,
    payload: ApprovalRequest,
    db: Session = Depends(get_db)
):

    record = db.get(InvoiceRecord, invoice_id)

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Invoice not found."
        )

    if record.status == "approved":
        raise HTTPException(
            status_code=409,
            detail="Invoice is already approved."
        )

    if not payload.confirmed:
        raise HTTPException(
            status_code=400,
            detail="Human confirmation is required."
        )

    if record.status != "ready_for_review":
        raise HTTPException(
            status_code=409,
            detail="Resolve outstanding review issues first."
        )

    invoice = Invoice.model_validate_json(
        record.invoice_data
    )

    # Recheck before approval
    validation = revalidate_invoice(
        db,
        invoice,
        record.file_hash,
        exclude_id=record.id
    )

    if validation.status != "ready_for_review":

        record.status = validation.status
        record.validation_data = (
            validation.model_dump_json()
        )

        db.commit()

        raise HTTPException(
            status_code=409,
            detail={
                "message": "Invoice cannot be approved.",
                "validation": validation.model_dump(
                    mode="json"
                )
            }
        )

    record.status = "approved"

    record.approved_at = datetime.now(timezone.utc)

    audit = AuditLog(
        invoice_id=record.id,
        action="invoice_approved",
        details="Human confirmation received."
    )

    db.add(audit)
    db.commit()

    return {
        "success": True,
        "invoice_id": record.id,
        "status": "approved",
        "approved_at": record.approved_at,
        "message": "Invoice approved for further processing."
    }



@app.post("/api/invoices/{invoice_id}/flag")
def flag_invoice(
    invoice_id: int,
    payload: ReviewRequest,
    db: Session = Depends(get_db)
):

    record = db.get(InvoiceRecord, invoice_id)

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Invoice not found."
        )

    if record.status == "approved":
        raise HTTPException(
            status_code=409,
            detail="Approved invoice cannot be flagged."
        )

    validation = ValidationResult.model_validate_json(
        record.validation_data
    )

    validation.issues.append(
        ValidationIssue(
            field="manual_review",
            severity="warning",
            message=payload.reason
        )
    )

    if record.status != "blocked":
        record.status = "needs_review"

    validation.status = record.status

    record.validation_data = (
        validation.model_dump_json()
    )

    audit = AuditLog(
        invoice_id=record.id,
        action="flagged_for_review",
        details=payload.reason
    )

    db.add(audit)
    db.commit()

    return {
        "success": True,
        "invoice_id": record.id,
        "status": record.status,
        "validation": validation
    }


@app.get("/api/invoices/{invoice_id}/audit")
def get_audit_history(
    invoice_id: int,
    db: Session = Depends(get_db)
):

    record = db.get(InvoiceRecord, invoice_id)

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Invoice not found."
        )

    logs = db.query(AuditLog).filter(
        AuditLog.invoice_id == invoice_id
    ).order_by(
        AuditLog.id.desc()
    ).all()

    return [
        {
            "id": log.id,
            "action": log.action,
            "details": log.details,
            "created_at": log.created_at
        }
        for log in logs
    ]
