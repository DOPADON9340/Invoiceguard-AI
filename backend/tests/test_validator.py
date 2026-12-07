
from decimal import Decimal

from app.schemas import Invoice, LineItem
from app.validator import validate_invoice


def create_invoice():

    return Invoice(
        vendor_name="Sharma Office Supplies",
        invoice_number="INV-001",
        invoice_date="2026-12-01",
        due_date="2026-12-31",
        currency="INR",
        subtotal=Decimal("50000"),
        cgst=Decimal("4500"),
        sgst=Decimal("4500"),
        total_tax=Decimal("9000"),
        grand_total=Decimal("59000"),
        line_items=[
            LineItem(
                description="Office Chairs",
                quantity=Decimal("10"),
                unit_price=Decimal("5000"),
                tax_rate=Decimal("18"),
                amount=Decimal("50000")
            )
        ]
    )


def test_valid_invoice():
    invoice = create_invoice()
    result = validate_invoice(invoice)

    assert result.status == "ready_for_review"
    assert len(result.issues) == 0


def test_incorrect_grand_total():
    invoice = create_invoice()
    invoice.grand_total = Decimal("58000")

    result = validate_invoice(invoice)

    assert result.status == "blocked"
    assert any(
        issue.field == "grand_total"
        for issue in result.issues
    )


def test_missing_invoice_number():
    invoice = create_invoice()
    invoice.invoice_number = None

    result = validate_invoice(invoice)

    assert result.status == "blocked"


def test_incorrect_currency():
    invoice = create_invoice()
    invoice.currency = "USD"

    result = validate_invoice(invoice)

    assert result.status == "blocked"


def test_incorrect_line_item():
    invoice = create_invoice()
    invoice.line_items[0].amount = Decimal("49000")

    result = validate_invoice(invoice)

    assert result.status == "blocked"


def test_invalid_due_date():
    invoice = create_invoice()
    invoice.due_date = "2026-11-01"

    result = validate_invoice(invoice)

    assert result.status == "blocked"


def test_extraction_warning():
    invoice = create_invoice()
    invoice.extraction_warnings = [
        "Vendor address is blurry."
    ]

    result = validate_invoice(invoice)

    assert result.status == "needs_review"


def test_invalid_gst():
    invoice = create_invoice()
    invoice.cgst = Decimal("4000")

    result = validate_invoice(invoice)

    assert result.status == "blocked"


def test_missing_tax():
    invoice = create_invoice()
    invoice.cgst = None
    invoice.sgst = None
    invoice.total_tax = None

    result = validate_invoice(invoice)

    assert result.status == "needs_review"
