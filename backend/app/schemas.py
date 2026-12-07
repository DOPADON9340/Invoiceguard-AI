
from pydantic import BaseModel, Field
from typing import Optional
from decimal import Decimal


class LineItem(BaseModel):
    description: Optional[str] = None
    hsn_sac: Optional[str] = None
    quantity: Optional[Decimal] = None
    unit_price: Optional[Decimal] = None
    discount: Optional[Decimal] = None
    tax_rate: Optional[Decimal] = None
    amount: Optional[Decimal] = None


class Invoice(BaseModel):
    # Vendor information
    vendor_name: Optional[str] = None
    vendor_address: Optional[str] = None
    vendor_gstin: Optional[str] = None

    # Buyer information
    buyer_name: Optional[str] = None
    buyer_gstin: Optional[str] = None

    # Invoice information
    invoice_number: Optional[str] = None
    invoice_date: Optional[str] = None
    due_date: Optional[str] = None
    purchase_order_number: Optional[str] = None
    currency: Optional[str] = None

    # Line items
    line_items: list[LineItem] = Field(default_factory=list)

    # Financial information
    subtotal: Optional[Decimal] = None
    discount: Optional[Decimal] = None

    # Indian GST
    cgst: Optional[Decimal] = None
    sgst: Optional[Decimal] = None
    igst: Optional[Decimal] = None
    total_tax: Optional[Decimal] = None

    # Final amount
    round_off: Optional[Decimal] = None
    grand_total: Optional[Decimal] = None

    # Extraction concerns
    extraction_warnings: list[str] = Field(default_factory=list)


class ValidationIssue(BaseModel):
    field: str
    severity: str
    message: str
    expected: Optional[str] = None
    actual: Optional[str] = None


class ValidationResult(BaseModel):
    status: str
    issues: list[ValidationIssue] = Field(default_factory=list)


class ExtractionResponse(BaseModel):
    invoice: Invoice
    validation: ValidationResult



class InvoiceUpdate(BaseModel):
    invoice: Invoice
    correction_reason: str = Field(
        min_length=5,
        max_length=500
    )


class ApprovalRequest(BaseModel):
    confirmed: bool = False


class ReviewRequest(BaseModel):
    reason: str = Field(
        min_length=5,
        max_length=500
    )
