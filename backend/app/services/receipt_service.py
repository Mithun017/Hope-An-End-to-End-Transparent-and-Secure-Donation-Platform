import io
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from app.services.s3_service import upload_file_to_s3
import uuid
from datetime import datetime


def generate_receipt_pdf(donation, campaign) -> str:
    """
    Generate a PDF receipt for a donation and upload to S3.

    Args:
        donation: Donation object
        campaign: Campaign object

    Returns:
        S3 URL of the generated receipt
    """
    # Create PDF in memory
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter)
    styles = getSampleStyleSheet()

    # Custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#1a1a1a'),
        spaceAfter=30
    )

    # Build PDF content
    elements = []

    # Title
    elements.append(Paragraph("Donation Receipt", title_style))
    elements.append(Spacer(1, 0.25*inch))

    # Organization info
    org_info = Paragraph(f"<b>Hope Donation Platform</b><br/>Receipt Date: {datetime.now().strftime('%Y-%m-%d')}", styles['Normal'])
    elements.append(org_info)
    elements.append(Spacer(1, 0.5*inch))

    # Receipt details table
    receipt_data = [
        ['Receipt ID:', str(donation.id)],
        ['Donor Name:', donation.donor.name],
        ['Donor Email:', donation.donor.email],
        ['Campaign:', campaign.title],
        ['Amount:', f"₹{donation.amount:,.2f}"],
        ['Transaction ID:', donation.payment_id or 'N/A'],
        ['Date:', donation.created_at.strftime('%Y-%m-%d %H:%M:%S')],
        ['Status:', donation.status.value.capitalize()]
    ]

    table = Table(receipt_data, colWidths=[2*inch, 3*inch])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#f5f5f5')),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
        ('TOPADDING', (0, 0), (-1, -1), 12),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.grey)
    ]))

    elements.append(table)
    elements.append(Spacer(1, 0.5*inch))

    # Thank you message
    thank_you = Paragraph(
        "<b>Thank you for your generous contribution!</b><br/>"
        "Your donation will make a real difference. This receipt serves as proof of your donation "
        "and may be used for tax purposes where applicable.",
        styles['Normal']
    )
    elements.append(thank_you)

    # Build PDF
    doc.build(elements)

    # Get PDF data
    pdf_data = buffer.getvalue()
    buffer.close()

    # Upload to S3
    file_name = f"receipts/{donation.id}_{uuid.uuid4()}.pdf"
    s3_url = upload_file_to_s3(pdf_data, file_name, 'application/pdf')

    return s3_url
