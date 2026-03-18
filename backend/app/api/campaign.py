from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
from app.db.session import get_db
from app.schemas.campaign import CampaignCreate, CampaignUpdate, CampaignResponse, CampaignWithProgress
from app.models.campaign import Campaign
from app.models.user import User
from app.api.auth import get_current_ngos_user, get_current_user_from_token
from app.services.s3_service import upload_file_to_s3, get_s3_file_url
import uuid

router = APIRouter(prefix="/campaigns", tags=["Campaigns"])


@router.get("/", response_model=List[CampaignWithProgress])
def get_all_campaigns(db: Session = Depends(get_db)):
    """Get all active campaigns."""
    campaigns = db.query(Campaign).filter(Campaign.is_active == True).all()
    result = []
    for campaign in campaigns:
        campaign_dict = campaign.__dict__
        progress = (campaign.raised_amount / campaign.goal_amount) * 100 if campaign.goal_amount > 0 else 0
        campaign_dict["progress_percentage"] = round(progress, 2)
        result.append(CampaignWithProgress(**campaign_dict))
    return result


@router.get("/{campaign_id}", response_model=CampaignWithProgress)
def get_campaign(campaign_id: int, db: Session = Depends(get_db)):
    """Get a specific campaign by ID."""
    campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Campaign not found")

    campaign_dict = campaign.__dict__
    progress = (campaign.raised_amount / campaign.goal_amount) * 100 if campaign.goal_amount > 0 else 0
    campaign_dict["progress_percentage"] = round(progress, 2)
    return CampaignWithProgress(**campaign_dict)


@router.post("/", response_model=CampaignResponse, status_code=status.HTTP_201_CREATED)
async def create_campaign(
    title: str,
    description: str,
    goal_amount: float,
    image: UploadFile = File(None),
    db: Session = Depends(get_db),
    current_ngo: User = Depends(get_current_ngos_user)
):
    """Create a new campaign (NGO only)."""
    image_url = None
    if image:
        # Upload image to S3
        file_extension = image.filename.split(".")[-1]
        file_name = f"campaigns/{uuid.uuid4()}.{file_extension}"
        file_data = await image.read()
        image_url = upload_file_to_s3(file_data, file_name, image.content_type)

    new_campaign = Campaign(
        title=title,
        description=description,
        goal_amount=goal_amount,
        ngo_id=current_ngo.id,
        image_url=image_url
    )

    db.add(new_campaign)
    db.commit()
    db.refresh(new_campaign)

    return new_campaign


@router.put("/{campaign_id}", response_model=CampaignResponse)
async def update_campaign(
    campaign_id: int,
    title: str = None,
    description: str = None,
    goal_amount: float = None,
    is_active: bool = None,
    image: UploadFile = File(None),
    db: Session = Depends(get_db),
    current_ngo: User = Depends(get_current_ngos_user)
):
    """Update a campaign (NGO only)."""
    campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Campaign not found")

    # Check if current user owns this campaign
    if campaign.ngo_id != current_ngo.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only update your own campaigns"
        )

    # Update fields
    if title is not None:
        campaign.title = title
    if description is not None:
        campaign.description = description
    if goal_amount is not None:
        campaign.goal_amount = goal_amount
    if is_active is not None:
        campaign.is_active = is_active

    # Handle image upload
    if image:
        file_extension = image.filename.split(".")[-1]
        file_name = f"campaigns/{uuid.uuid4()}.{file_extension}"
        file_data = await image.read()
        campaign.image_url = upload_file_to_s3(file_data, file_name, image.content_type)

    db.commit()
    db.refresh(campaign)

    return campaign


@router.delete("/{campaign_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_campaign(
    campaign_id: int,
    db: Session = Depends(get_db),
    current_ngo: User = Depends(get_current_ngos_user)
):
    """Delete a campaign (NGO only)."""
    campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Campaign not found")

    # Check if current user owns this campaign
    if campaign.ngo_id != current_ngo.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only delete your own campaigns"
        )

    db.delete(campaign)
    db.commit()

    return None


@router.get("/ngo/my-campaigns", response_model=List[CampaignWithProgress])
def get_my_campaigns(
    db: Session = Depends(get_db),
    current_ngo: User = Depends(get_current_ngos_user)
):
    """Get all campaigns created by the current NGO."""
    campaigns = db.query(Campaign).filter(Campaign.ngo_id == current_ngo.id).all()
    result = []
    for campaign in campaigns:
        campaign_dict = campaign.__dict__
        progress = (campaign.raised_amount / campaign.goal_amount) * 100 if campaign.goal_amount > 0 else 0
        campaign_dict["progress_percentage"] = round(progress, 2)
        result.append(CampaignWithProgress(**campaign_dict))
    return result
