import stripe
from app.core.config import settings

# Initialize Stripe client
stripe.api_key = settings.STRIPE_SECRET_KEY


def create_stripe_checkout_session(
    amount_in_cents: int,
    campaign_id: int,
    campaign_title: str,
    donation_id: int,
    success_url: str,
    cancel_url: str
) -> dict:
    """
    Create a Stripe Checkout Session for payment.
    """
    try:
        session = stripe.checkout.Session.create(
            payment_method_types=['card'],
            line_items=[{
                'price_data': {
                    'currency': 'inr',
                    'product_data': {
                        'name': f"Donation to {campaign_title}",
                        'description': f"Campaign ID: {campaign_id}",
                    },
                    'unit_amount': amount_in_cents,
                },
                'quantity': 1,
            }],
            mode='payment',
            success_url=f"{success_url}?session_id={{CHECKOUT_SESSION_ID}}",
            cancel_url=cancel_url,
            metadata={
                'campaign_id': campaign_id,
                'donation_id': donation_id,
            },
            client_reference_id=str(donation_id)
        )
        return session
    except Exception as e:
        print(f"Error creating Stripe checkout session: {e}")
        return None


def verify_stripe_webhook(payload: bytes, sig_header: str) -> dict:
    """
    Verify Stripe webhook signature and return the event.
    """
    try:
        event = stripe.Webhook.construct_event(
            payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
        )
        return event
    except ValueError as e:
        # Invalid payload
        print(f"Invalid Stripe payload: {e}")
        return None
    except stripe.error.SignatureVerificationError as e:
        # Invalid signature
        print(f"Invalid Stripe signature: {e}")
        return None


def fetch_stripe_session(session_id: str) -> dict:
    """Fetch Stripe session details."""
    try:
        session = stripe.checkout.Session.retrieve(session_id)
        return session
    except Exception as e:
        print(f"Error fetching Stripe session: {e}")
        return None
