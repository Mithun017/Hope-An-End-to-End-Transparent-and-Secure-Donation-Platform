from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class CampaignBase(BaseModel):
    """Base campaign schema."""
    title: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=10)
    goal_amount: float = Field(..., gt=0)


class CampaignCreate(CampaignBase):
    """Schema for campaign creation."""
    pass


class CampaignUpdate(BaseModel):
    """Schema for campaign update."""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, min_length=10)
    goal_amount: Optional[float] = Field(None, gt=0)
    is_active: Optional[bool] = None


class CampaignResponse(CampaignBase):
    """Schema for campaign response."""
    id: int
    ngo_id: int
    raised_amount: float
    image_url: Optional[str] = None
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class CampaignWithProgress(CampaignResponse):
    """Campaign with progress percentage."""
    progress_percentage: float
