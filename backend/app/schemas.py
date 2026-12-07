
from pydantic import BaseModel, Field, field_validator
from typing import Optional
from decimal import Decimal



class LineItem(BaseModel):
    description: str | None = None
    hsn_sac: str | None = None
    quantity: Decimal | None = None
    unit_price: Decimal | None = None
    discount: Decimal | None = None
    tax_rate: Decimal | None = None
    amount: Decimal | None = None

    @field_validator("tax_rate", mode="before")
    @classmethod
    def normalize_tax_rate(cls, value):
        if isinstance(value, str):
            return value.strip().removesuffix("%").strip()
        return value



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
