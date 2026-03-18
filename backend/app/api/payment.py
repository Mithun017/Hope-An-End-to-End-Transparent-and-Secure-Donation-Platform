from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.donation import Donation
from app.models.user import User
from app.api.auth import get_current_user_from_token
from app.services.payment_service import fetch_stripe_session
from app.core.config import settings

router = APIRouter(prefix="/payments", tags=["Payments"])


@router.get("/session-status/{session_id}", response_model=dict)
def get_stripe_session_status(
    session_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_from_token)
):
    """
    Check the status of a Stripe Checkout Session.
    """
    session = fetch_stripe_session(session_id)
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Stripe session not found"
        )

    # Security check: Ensure metadata matching or client_reference_id matches donation
    donation_id = session.metadata.get("donation_id")
    if not donation_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Session metadata missing donation info"
        )

    donation = db.query(Donation).filter(Donation.id == int(donation_id)).first()
    if not donation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Donation not found"
        )

    # Only allow the donor to check their own session
    if donation.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only check your own payment status"
        )

    return {
        "status": session.payment_status, # 'paid', 'unpaid', 'no_payment_required'
        "customer_email": session.customer_details.email if session.customer_details else None,
        "donation_id": donation.id,
        "amount": donation.amount
    }


@router.get("/config/key", response_model=dict)
def get_stripe_key():
    """
    Get the Stripe publishable key for frontend.
    """
    return {
        "publishable_key": settings.STRIPE_PUBLISHABLE_KEY
    }
