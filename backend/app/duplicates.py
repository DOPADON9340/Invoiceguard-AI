
import hashlib
import re
import unicodedata

from datetime import date
from decimal import Decimal

from sqlalchemy.orm import Session

from .database import InvoiceRecord
from .schemas import Invoice, ValidationIssue


def generate_file_hash(file_bytes: bytes) -> str:

    return hashlib.sha256(file_bytes).hexdigest()


def normalize_text(value):

    if not value:
        return ""

    value = unicodedata.normalize("NFKC", value)

    return re.sub(
        r"[\W_]+",
        "",
        value.casefold()
    )


def normalize_invoice_number(value):

    if not value:
        return ""

    return unicodedata.normalize(
        "NFKC", value
    ).strip().casefold()


def same_vendor(invoice, record):

    current_gstin = normalize_text(
        invoice.vendor_gstin
    )

    previous_gstin = normalize_text(
        record.vendor_gstin
    )

    # Prefer GSTIN when both invoices have one.
    if current_gstin and previous_gstin:
        return current_gstin == previous_gstin

    current_vendor = normalize_text(
        invoice.vendor_name
    )

    return bool(
        current_vendor
        and current_vendor == record.vendor_key
    )


def dates_are_close(first, second):

    if not first or not second:
        return False

    try:
        first_date = date.fromisoformat(first)
        second_date = date.fromisoformat(second)

        return abs(
            (first_date - second_date).days
        ) <= 7

    except ValueError:
        return False


def check_duplicates(
    db: Session,
    invoice: Invoice,
    file_hash: str,
    exclude_id=None
):

    issues = []

    query = db.query(InvoiceRecord)

    if exclude_id is not None:
        query = query.filter(
            InvoiceRecord.id != exclude_id
        )

    records = query.all()

    current_number = normalize_invoice_number(
        invoice.invoice_number
    )

    for record in records:

        # Level 1: Exact file duplicate
        if record.file_hash == file_hash:

            issues.append(
                ValidationIssue(
                    field="duplicate",
                    severity="error",
                    message=(
                        "Exact duplicate file detected. "
                        f"Matches invoice record #{record.id} "
                        f"({record.status})."
                    )
                )
            )

            continue

        if not same_vendor(invoice, record):
            continue

        # Level 2: Same invoice identity
        if (
            current_number
            and current_number == record.invoice_number_key
        ):

            issues.append(
                ValidationIssue(
                    field="duplicate",
                    severity="error",
                    message=(
                        "An invoice with the same vendor "
                        "and invoice number already exists. "
                        f"Matches record #{record.id} "
                        f"({record.status})."
                    )
                )
            )

            continue

        # Level 3: Potential duplicate
        if (
            invoice.grand_total is not None
            and record.grand_total is not None
            and invoice.currency
            and invoice.currency == record.currency
        ):

            same_amount = abs(
                invoice.grand_total
                - Decimal(record.grand_total)
            ) <= Decimal("0.01")

            if same_amount and dates_are_close(
                invoice.invoice_date,
                record.invoice_date
            ):

                issues.append(
                    ValidationIssue(
                        field="duplicate",
                        severity="warning",
                        message=(
                            "Potential duplicate: same vendor, "
                            "amount and nearby invoice date. "
                            f"Matches record #{record.id} "
                            f"({record.status})."
                        )
                    )
                )

    return issues
