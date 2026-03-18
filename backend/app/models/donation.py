from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.db.session import Base


class DonationStatus(enum.Enum):
    """Enumeration for donation status."""
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"
    REFUNDED = "refunded"


class Donation(Base):
    """Donation model for tracking contributions."""

    __tablename__ = "donations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    campaign_id = Column(Integer, ForeignKey("campaigns.id"), nullable=False)
    amount = Column(Float, nullable=False)
    payment_id = Column(String(100), unique=True, index=True, nullable=True)  # Razorpay payment ID
    order_id = Column(String(100), unique=True, index=True, nullable=True)  # Razorpay order ID
    signature = Column(String(255), nullable=True)  # Razorpay signature
    status = Column(SQLEnum(DonationStatus), default=DonationStatus.PENDING)
    receipt_url = Column(String(500), nullable=True)  # S3 URL for PDF receipt
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    donor = relationship("User", back_populates="donations")
    campaign = relationship("Campaign", back_populates="donations")
