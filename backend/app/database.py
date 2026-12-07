
import os
from datetime import datetime, timezone

from dotenv import load_dotenv
from sqlalchemy import (
    create_engine,
    Column,
    Integer,
    String,
    Text,
    DateTime,
    Index
)
from sqlalchemy.orm import declarative_base, sessionmaker

load_dotenv()

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "sqlite:///./invoices.db"
)

engine = create_engine(
    DATABASE_URL,
    connect_args=(
        {"check_same_thread": False}
        if DATABASE_URL.startswith("sqlite")
        else {}
    )
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()


class InvoiceRecord(Base):

    __tablename__ = "invoices"

    id = Column(Integer, primary_key=True, index=True)

    filename = Column(String(255))

    file_hash = Column(
        String(64),
        nullable=False,
        index=True
    )

    vendor_name = Column(String(255))
    vendor_key = Column(String(255), index=True)
    vendor_gstin = Column(String(20), index=True)

    invoice_number = Column(String(100))
    invoice_number_key = Column(String(100), index=True)

    invoice_date = Column(String(20))
    currency = Column(String(10))

    grand_total = Column(String(50))

    status = Column(
        String(50),
        default="pending_review"
    )

    invoice_data = Column(Text, nullable=False)
    validation_data = Column(Text, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

    approved_at = Column(
        DateTime(timezone=True),
        nullable=True
    )

    __table_args__ = (
        Index(
            "ix_invoice_identity",
            "vendor_key",
            "invoice_number_key"
        ),
    )


class AuditLog(Base):

    __tablename__ = "audit_logs"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    invoice_id = Column(
        Integer,
        nullable=False,
        index=True
    )

    action = Column(
        String(50),
        nullable=False
    )

    details = Column(Text)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )



def init_db():
    Base.metadata.create_all(bind=engine)


def get_db():

    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()
