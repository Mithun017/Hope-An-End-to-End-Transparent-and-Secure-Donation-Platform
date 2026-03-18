from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum


class DonationStatusEnum(str, Enum):
    """Donation status enumeration."""
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"
    REFUNDED = "refunded"


class DonationCreate(BaseModel):
    """Schema for donation creation."""
    campaign_id: int
    amount: float = Field(..., gt=0)


class DonationResponse(BaseModel):
    """Schema for donation response."""
    id: int
    user_id: int
    campaign_id: int
    amount: float
    payment_id: Optional[str] = None
    order_id: Optional[str] = None
    status: DonationStatusEnum
    receipt_url: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class RazorpayOrderResponse(BaseModel):
    """Schema for Razorpay order creation response."""
    order_id: str
    amount: float
    currency: str


class WebhookVerification(BaseModel):
    """Schema for webhook payload."""
    razorpay_payment_id: str
    razorpay_order_id: str
    razorpay_signature: str
