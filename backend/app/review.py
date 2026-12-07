
from sqlalchemy.orm import Session

from .schemas import Invoice
from .validator import validate_invoice
from .duplicates import (
    check_duplicates,
    normalize_text,
    normalize_invoice_number
)


def revalidate_invoice(
    db: Session,
    invoice: Invoice,
    file_hash: str,
    exclude_id=None
):

    validation = validate_invoice(invoice)

    duplicate_issues = check_duplicates(
        db,
        invoice,
        file_hash,
        exclude_id=exclude_id
    )

    validation.issues.extend(duplicate_issues)

    if any(
        issue.severity == "error"
        for issue in validation.issues
    ):
        validation.status = "blocked"

    elif validation.issues:
        validation.status = "needs_review"

    else:
        validation.status = "ready_for_review"

    return validation


def update_invoice_record(
    record,
    invoice,
    validation
):

    record.vendor_name = invoice.vendor_name

    record.vendor_key = normalize_text(
        invoice.vendor_name
    )

    record.vendor_gstin = invoice.vendor_gstin

    record.invoice_number = invoice.invoice_number

    record.invoice_number_key = normalize_invoice_number(
        invoice.invoice_number
    )

    record.invoice_date = invoice.invoice_date

    record.currency = invoice.currency

    record.grand_total = (
        str(invoice.grand_total)
        if invoice.grand_total is not None
        else None
    )

    record.invoice_data = invoice.model_dump_json()

    record.validation_data = validation.model_dump_json()

    record.status = validation.status

    return record
