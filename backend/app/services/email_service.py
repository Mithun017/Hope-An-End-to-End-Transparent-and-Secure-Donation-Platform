import boto3
from botocore.exceptions import ClientError
from app.core.config import settings
from app.models.donation import Donation
from app.models.campaign import Campaign
from datetime import datetime

# Initialize SES client
ses_client = boto3.client(
    'ses',
    aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
    aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
    region_name=settings.AWS_REGION
)


def send_donation_email(donation: Donation, campaign: Campaign) -> bool:
    """
    Send donation confirmation email via AWS SES.

    Args:
        donation: Donation object
        campaign: Campaign object

    Returns:
        True if email sent successfully, False otherwise
    """
    try:
        # Get donor email from donation relationship
        donor_email = donation.donor.email
        donor_name = donation.donor.name

        # Email content
        subject = f"Donation Receipt - {campaign.title}"

        body_html = f"""
        <html>
        <head></head>
        <body>
            <h2>Thank you for your donation!</h2>
            <p>Dear {donor_name},</p>
            <p>Thank you for your generous donation to <strong>{campaign.title}</strong>.</p>

            <h3>Donation Details:</h3>
            <table style="border-collapse: collapse; width: 100%;">
                <tr>
                    <td style="border: 1px solid #ddd; padding: 8px;"><strong>Amount:</strong></td>
                    <td style="border: 1px solid #ddd; padding: 8px;">₹{donation.amount:,.2f}</td>
                </tr>
                <tr>
                    <td style="border: 1px solid #ddd; padding: 8px;"><strong>Campaign:</strong></td>
                    <td style="border: 1px solid #ddd; padding: 8px;">{campaign.title}</td>
                </tr>
                <tr>
                    <td style="border: 1px solid #ddd; padding: 8px;"><strong>Transaction ID:</strong></td>
                    <td style="border: 1px solid #ddd; padding: 8px;">{donation.payment_id}</td>
                </tr>
                <tr>
                    <td style="border: 1px solid #ddd; padding: 8px;"><strong>Date:</strong></td>
                    <td style="border: 1px solid #ddd; padding: 8px;">{donation.created_at.strftime('%Y-%m-%d %H:%M:%S')}</td>
                </tr>
            </table>

            <p>Your donation receipt is available for download in your dashboard.</p>

            <p>Best regards,<br>The Hope Team</p>
        </body>
        </html>
        """

        body_text = f"""
        Thank you for your donation!

        Dear {donor_name},

        Thank you for your generous donation to {campaign.title}.

        Donation Details:
        - Amount: ₹{donation.amount:,.2f}
        - Campaign: {campaign.title}
        - Transaction ID: {donation.payment_id}
        - Date: {donation.created_at.strftime('%Y-%m-%d %H:%M:%S')}

        Your donation receipt is available for download in your dashboard.

        Best regards,
        The Hope Team
        """

        # Send email
        response = ses_client.send_email(
            Source=settings.SES_SENDER_EMAIL,
            Destination={'ToAddresses': [donor_email]},
            Message={
                'Subject': {'Data': subject},
                'Body': {
                    'Text': {'Data': body_text},
                    'Html': {'Data': body_html}
                }
            }
        )

        print(f"Email sent to {donor_email}: {response['MessageId']}")
        return True

    except ClientError as e:
        print(f"Error sending email: {e}")
        return False


def send_welcome_email(user_email: str, user_name: str, role: str) -> bool:
    """
    Send welcome email to new users.

    Args:
        user_email: User's email address
        user_name: User's name
        role: User's role (donor/ngo)

    Returns:
        True if email sent successfully, False otherwise
    """
    try:
        subject = "Welcome to Hope Donation Platform!"

        body_html = f"""
        <html>
        <head></head>
        <body>
            <h2>Welcome to Hope, {user_name}!</h2>
            <p>Thank you for joining our platform.</p>
            <p>Your account has been created as a <strong>{role}</strong>.</p>
            <p>Start making a difference today!</p>
            <p>Best regards,<br>The Hope Team</p>
        </body>
        </html>
        """

        response = ses_client.send_email(
            Source=settings.SES_SENDER_EMAIL,
            Destination={'ToAddresses': [user_email]},
            Message={
                'Subject': {'Data': subject},
                'Body': {
                    'Html': {'Data': body_html}
                }
            }
        )

        print(f"Welcome email sent to {user_email}: {response['MessageId']}")
        return True

    except ClientError as e:
        print(f"Error sending welcome email: {e}")
        return False
