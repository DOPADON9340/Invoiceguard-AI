
import re
from decimal import Decimal
from datetime import date

from .schemas import Invoice, ValidationIssue, ValidationResult


ZERO = Decimal("0.00")
TOLERANCE = Decimal("0.01")

GSTIN_PATTERN = (
    r"^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]"
    r"[1-9A-Z]Z[0-9A-Z]$"
)


def validate_invoice(invoice: Invoice) -> ValidationResult:

    issues = []

    def add_issue(
        field,
        severity,
        message,
        expected=None,
        actual=None
    ):
        issues.append(
            ValidationIssue(
                field=field,
                severity=severity,
                message=message,
                expected=str(expected) if expected is not None else None,
                actual=str(actual) if actual is not None else None
            )
        )

    def compare_amounts(field, expected, actual, message):

        if abs(expected - actual) > TOLERANCE:
            add_issue(
                field,
                "error",
                message,
                expected,
                actual
            )

    # 1. Required fields

    required_fields = {
        "vendor_name": invoice.vendor_name,
        "invoice_number": invoice.invoice_number,
        "invoice_date": invoice.invoice_date,
        "currency": invoice.currency,
        "subtotal": invoice.subtotal,
        "grand_total": invoice.grand_total
    }

    for field, value in required_fields.items():

        if value is None or (
            isinstance(value, str) and not value.strip()
        ):
            add_issue(
                field,
                "error",
                f"Required field '{field}' is missing."
            )

    # 2. Currency validation

    if invoice.currency and invoice.currency.upper() != "INR":
        add_issue(
            "currency",
            "error",
            "Only INR invoices are supported.",
            "INR",
            invoice.currency
        )

    # 3. GSTIN format validation

    for field in ["vendor_gstin", "buyer_gstin"]:

        gstin = getattr(invoice, field)

        if gstin and not re.fullmatch(
            GSTIN_PATTERN, gstin.strip().upper()
        ):
            add_issue(
                field,
                "warning",
                "Invalid GSTIN format.",
                actual=gstin
            )

    # 4. Date validation

    parsed_dates = {}

    for field in ["invoice_date", "due_date"]:

        value = getattr(invoice, field)

        if value:
            try:
                parsed_dates[field] = date.fromisoformat(value)
            except ValueError:
                add_issue(
                    field,
                    "error",
                    "Invalid date format. Expected YYYY-MM-DD."
                )

    if (
        "invoice_date" in parsed_dates
        and "due_date" in parsed_dates
    ):
        if parsed_dates["due_date"] < parsed_dates["invoice_date"]:
            add_issue(
                "due_date",
                "error",
                "Due date cannot precede invoice date."
            )

    if (
        "invoice_date" in parsed_dates
        and parsed_dates["invoice_date"] > date.today()
    ):
        add_issue(
            "invoice_date",
            "warning",
            "Invoice date is in the future."
        )

    # 5. Monetary value validation

    monetary_fields = [
        "subtotal",
        "discount",
        "cgst",
        "sgst",
        "igst",
        "total_tax",
        "grand_total"
    ]

    for field in monetary_fields:

        value = getattr(invoice, field)

        if value is not None and value < ZERO:
            add_issue(
                field,
                "error",
                "Negative amount requires manual review."
            )

    # 6. Line item validation

    if not invoice.line_items:
        add_issue(
            "line_items",
            "error",
            "No line items were extracted."
        )

    calculated_subtotal = ZERO
    all_amounts_present = bool(invoice.line_items)

    for index, item in enumerate(invoice.line_items):

        field = f"line_items[{index}]"

        if not item.description:
            add_issue(
                field,
                "warning",
                "Line item description is missing."
            )

        if item.amount is None:
            all_amounts_present = False

            add_issue(
                f"{field}.amount",
                "error",
                "Line item amount is missing."
            )
        else:
            calculated_subtotal += item.amount

        if item.quantity is None or item.unit_price is None:
            add_issue(
                field,
                "warning",
                "Quantity or unit price is missing."
            )
            continue

        if (
            item.quantity <= ZERO
            or item.unit_price < ZERO
            or (item.discount or ZERO) < ZERO
        ):
            add_issue(
                field,
                "error",
                "Invalid quantity, price or discount."
            )

        expected_amount = (
            item.quantity * item.unit_price
            - (item.discount or ZERO)
        )

        if item.amount is not None:
            compare_amounts(
                f"{field}.amount",
                expected_amount,
                item.amount,
                "Line item amount does not match quantity and price."
            )

    # 7. Subtotal validation

    if all_amounts_present and invoice.subtotal is not None:
        compare_amounts(
            "subtotal",
            calculated_subtotal,
            invoice.subtotal,
            "Subtotal does not match the sum of line items."
        )

    # 8. GST validation

    cgst = invoice.cgst or ZERO
    sgst = invoice.sgst or ZERO
    igst = invoice.igst or ZERO

    calculated_tax = cgst + sgst + igst

    if igst > ZERO and (cgst > ZERO or sgst > ZERO):
        add_issue(
            "gst",
            "warning",
            "Both IGST and CGST/SGST are present. Verify tax treatment."
        )

    if (cgst > ZERO or sgst > ZERO) and (
        invoice.cgst is None or invoice.sgst is None
    ):
        add_issue(
            "gst",
            "warning",
            "One component of CGST/SGST is missing."
        )

    if abs(cgst - sgst) > TOLERANCE:
        add_issue(
            "gst",
            "warning",
            "CGST and SGST amounts are different.",
            cgst,
            sgst
        )

    tax_components_present = any(
        value is not None
        for value in [invoice.cgst, invoice.sgst, invoice.igst]
    )

    if invoice.total_tax is not None and tax_components_present:
        compare_amounts(
            "total_tax",
            calculated_tax,
            invoice.total_tax,
            "Total tax does not match GST components."
        )

    if not tax_components_present and invoice.total_tax is None:
        add_issue(
            "total_tax",
            "warning",
            "Tax information is missing. Confirm whether tax applies."
        )

    # 9. GST rate verification for simple invoices

    if (
        invoice.line_items
        and all(
            item.amount is not None
            and item.tax_rate is not None
            for item in invoice.line_items
        )
        and not invoice.discount
    ):
        expected_tax = sum(
            (
                item.amount * item.tax_rate / Decimal("100")
                for item in invoice.line_items
            ),
            ZERO
        )

        reported_tax = (
            invoice.total_tax
            if invoice.total_tax is not None
            else calculated_tax
        )

        if tax_components_present or invoice.total_tax is not None:
            compare_amounts(
                "total_tax",
                expected_tax,
                reported_tax,
                "Reported tax does not match line item tax rates."
            )

    # 10. Grand total validation

    tax_known = (
        tax_components_present
        or invoice.total_tax is not None
    )

    if (
        invoice.subtotal is not None
        and invoice.grand_total is not None
        and tax_known
    ):
        tax = (
            invoice.total_tax
            if invoice.total_tax is not None
            else calculated_tax
        )

        expected_total = (
            invoice.subtotal
            - (invoice.discount or ZERO)
            + tax
            + (invoice.round_off or ZERO)
        )

        compare_amounts(
            "grand_total",
            expected_total,
            invoice.grand_total,
            "Grand total does not match calculated invoice total."
        )

    # 11. AI extraction warnings

    for warning in invoice.extraction_warnings:
        add_issue(
            "extraction",
            "warning",
            warning
        )

    # 12. Determine final status

    if any(issue.severity == "error" for issue in issues):
        status = "blocked"

    elif issues:
        status = "needs_review"

    else:
        status = "ready_for_review"

    return ValidationResult(
        status=status,
        issues=issues
    )
