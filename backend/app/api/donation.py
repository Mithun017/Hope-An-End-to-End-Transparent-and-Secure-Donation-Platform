from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from typing import List
from app.db.session import get_db
from app.schemas.donation import DonationCreate, DonationResponse, DonationStatusEnum
from app.models.donation import Donation
from app.models.user import User
from app.models.campaign import Campaign
from app.api.auth import get_current_user_from_token
from app.services.payment_service import create_stripe_checkout_session, verify_stripe_webhook
from app.services.receipt_service import generate_receipt_pdf
from app.services.email_service import send_donation_email
from app.core.config import settings
import json

router = APIRouter(prefix="/donations", tags=["Donations"])


@router.post("/create-checkout-session", response_model=dict)
async def create_checkout_session(
    donation_data: DonationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_from_token)
):
    """Create a Stripe Checkout session for donation."""
    # Verify campaign exists
    campaign = db.query(Campaign).filter(Campaign.id == donation_data.campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Campaign not found")

    if not campaign.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Campaign is no longer active")

    # Create a pending donation record FIRST to get an internal ID
    new_donation = Donation(
        user_id=current_user.id,
        campaign_id=donation_data.campaign_id,
        amount=donation_data.amount,
        status=DonationStatusEnum.PENDING
    )
    db.add(new_donation)
    db.commit()
    db.refresh(new_donation)

    # Create Stripe Checkout Session
    amount_in_cents = int(donation_data.amount * 100)
    success_url = f"{settings.FRONTEND_URL}/dashboard?status=success"
    cancel_url = f"{settings.FRONTEND_URL}/campaigns/{campaign.id}?status=canceled"

    session = create_stripe_checkout_session(
        amount_in_cents=amount_in_cents,
        campaign_id=campaign.id,
        campaign_title=campaign.title,
        donation_id=new_donation.id,
        success_url=success_url,
        cancel_url=cancel_url
    )

    if not session:
        # Cleanup the pending donation if session creation fails
        db.delete(new_donation)
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create payment session"
        )

    # Update donation with session ID (acting as order_id)
    new_donation.order_id = session.id
    db.commit()

    return {
        "checkout_url": session.url,
        "session_id": session.id,
        "donation_id": new_donation.id
    }


@router.post("/webhook", status_code=status.HTTP_200_OK)
async def handle_stripe_webhook(request: Request, db: Session = Depends(get_db)):
    """Handle Stripe webhook events."""
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")

    if not sig_header:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Missing stripe-signature header")

    event = verify_stripe_webhook(payload, sig_header)
    if not event:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid webhook signature")

    # Handle the checkout.session.completed event
    if event['type'] == 'checkout.session.completed':
        session = event['data']['object']
        
        # Get donation metadata
        donation_id = session.get('metadata', {}).get('donation_id')
        if not donation_id:
            return {"status": "skipped", "reason": "No donation_id in metadata"}

        # Find donation
        donation = db.query(Donation).filter(Donation.id == int(donation_id)).first()
        if not donation:
            print(f"Webhook error: Donation {donation_id} not found")
            return {"status": "error", "message": "Donation not found"}

        # Idempotency check
        if donation.status == DonationStatusEnum.COMPLETED:
            return {"status": "already_processed"}

        # Update donation
        donation.payment_id = session.get('payment_intent')
        donation.status = DonationStatusEnum.COMPLETED
        donation.signature = session.id # Storing session ID as signature for reference

        # Update campaign raised amount
        campaign = db.query(Campaign).filter(Campaign.id == donation.campaign_id).first()
        if campaign:
            campaign.raised_amount += donation.amount

            # Generate receipt
            try:
                receipt_url = generate_receipt_pdf(donation, campaign)
                donation.receipt_url = receipt_url
            except Exception as e:
                print(f"Receipt generation failed: {e}")

            # Send email notification
            try:
                send_donation_email(donation, campaign)
            except Exception as e:
                print(f"Email notification failed: {e}")

        db.commit()
        return {"status": "success", "donation_id": donation.id}

    return {"status": "ignored", "event_type": event['type']}


@router.get("/", response_model=List[DonationResponse])
def get_user_donations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_from_token)
):
    """Get all donations by the current user."""
    donations = db.query(Donation).filter(
        Donation.user_id == current_user.id
    ).order_by(Donation.created_at.desc()).all()

    return donations


@router.get("/{donation_id}", response_model=DonationResponse)
def get_donation(
    donation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_from_token)
):
    """Get a specific donation by ID."""
    donation = db.query(Donation).filter(Donation.id == donation_id).first()
    if not donation:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Donation not found")

    # Only allow users to see their own donations
    if donation.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only view your own donations"
        )

    return donation


@router.get("/campaign/{campaign_id}/all", response_model=List[DonationResponse])
def get_campaign_donations(
    campaign_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_from_token)
):
    """Get all donations for a campaign (NGO only)."""
    if current_user.role != "ngo":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only NGO users can view campaign donations"
        )

    campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Campaign not found")

    if campaign.ngo_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only view donations for your own campaigns"
        )

    donations = db.query(Donation).filter(
        Donation.campaign_id == campaign_id,
        Donation.status == DonationStatusEnum.COMPLETED
    ).all()

    return donations
