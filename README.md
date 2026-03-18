# Hope - An End-to-End Transparent and Secure Donation Platform

A cloud-native NGO Donation Portal that enables NGOs to create and manage fundraising campaigns while allowing donors to contribute securely through online payments.

## Overview

Hope is a full-stack donation platform built with React and FastAPI, featuring:
- Secure JWT authentication
- Campaign management for NGOs
- Razorpay payment integration
- Automated receipt generation
- Email notifications via AWS SES
- Cloud deployment on AWS

## Features

### 1. Authentication
- User registration (NGO / Donor roles)
- JWT-based login system
- Password hashing with bcrypt

### 2. Campaign Management
- NGOs can create, update, delete campaigns
- Image upload to AWS S3
- Real-time progress tracking

### 3. Donation System
- Secure Razorpay payment integration
- Webhook verification for payment confirmation
- Idempotency protection against duplicate transactions

### 4. Progress Tracking
- Real-time donation progress display
- Visual progress bars

### 5. Receipt Generation
- PDF receipt generation after donation
- Stored in AWS S3
- Includes transaction details

### 6. Email Notifications
- AWS SES for email delivery
- Donation confirmation emails
- Welcome emails for new users

### 7. Cloud Infrastructure
- AWS RDS for PostgreSQL database
- AWS S3 for file storage
- AWS ECS for container deployment
- CloudWatch for monitoring

## Tech Stack

### Frontend
- React 18 (Vite)
- React Router DOM
- Axios for API calls
- CSS (no framework)

### Backend
- Python FastAPI
- SQLAlchemy ORM
- Pydantic validation
- JWT Authentication

### Database
- PostgreSQL (Amazon RDS compatible)

### Cloud & DevOps
- AWS (S3, SES, ECS, CloudWatch, ALB, RDS)
- Docker
- Terraform (Infrastructure as Code)

### Payments
- Razorpay

## Architecture

```
┌─────────────────┐     ┌─────────────────┐
│     React       │────▶│     FastAPI    │
│    Frontend     │     │      Backend    │
│  (Port 5173)    │     │   (Port 8000)   │
└─────────────────┘     └────────┬────────┘
                                 │
         ┌───────────────────────┼───────────────────────┐
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   PostgreSQL    │     │     AWS S3      │     │    Razorpay     │
│      (RDS)      │     │   (Media/Receipts)    │    Payments     │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                                 │
                                 ▼
                        ┌─────────────────┐
                        │     AWS SES     │
                        │    (Emails)     │
                        └─────────────────┘
```

## Project Structure

```
root/
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Page components
│   │   │   ├── Home.jsx
│   │   │   ├── CampaignDetail.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── services/
│   │   │   └── api.js       # API integration
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
│
├── backend/
│   ├── app/
│   │   ├── api/             # API route handlers
│   │   │   ├── auth.py
│   │   │   ├── campaign.py
│   │   │   └── donation.py
│   │   ├── models/          # SQLAlchemy models
│   │   ├── schemas/         # Pydantic schemas
│   │   ├── services/        # Business logic
│   │   │   ├── payment_service.py
│   │   │   ├── email_service.py
│   │   │   └── receipt_service.py
│   │   ├── core/            # Core utilities
│   │   │   ├── config.py
│   │   │   └── security.py
│   │   └── db/              # Database configuration
│   ├── requirements.txt
│   └── Dockerfile
│
├── infra/
│   ├── main.tf
│   ├── variables.tf
│   ├── outputs.tf
│   ├── provider.tf
│   └── modules/
│       ├── vpc/
│       ├── ecs/
│       ├── rds/
│       ├── s3/
│       ├── alb/
│       └── iam/
│
├── scripts/
│   └── run_project.bat
│
└── README.md
```

## Setup Instructions

### Prerequisites

1. **Node.js** (v18 or higher)
2. **Python** (v3.11)
3. **Terraform** (v1.0+)
4. **Docker** (optional for containerization)
5. **AWS CLI** configured

### Environment Variables

Create a `.env` file in the backend directory:

```env
# Application
APP_NAME=Hope Donation Platform
DEBUG=True

# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/hope_db

# Security
SECRET_KEY=your-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# AWS
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
S3_BUCKET_NAME=hope-donations-media
SES_SENDER_EMAIL=noreply@yourdomain.com

# Razorpay
RAZORPAY_KEY_ID=your-razorpay-key-id
RAZORPAY_KEY_SECRET=your-razorpay-key-secret
RAZORPAY_WEBHOOK_SECRET=your-webhook-secret

# Frontend
FRONTEND_URL=http://localhost:5173
```

## Running the Project

### Option 1: One-Click Run (Windows)

```bash
scripts\run_project.bat
```

This script:
1. Initializes and applies Terraform configuration
2. Starts the FastAPI backend
3. Starts the React frontend
4. Opens the browser

### Option 2: Manual Start

#### Start Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### Start Frontend
```bash
cd frontend
npm install
npm run dev
```

## Docker Usage

### Build Docker Image
```bash
cd backend
docker build -t hope-backend .
```

### Run Container
```bash
docker run -p 8000:8000 --env-file .env hope-backend
```

## Terraform Deployment

### Initialize Terraform
```bash
cd infra
terraform init
```

### Plan Deployment
```bash
terraform plan -var-file="variables.tfvars"
```

### Apply Deployment
```bash
terraform apply -var-file="variables.tfvars"
```

### Destroy Infrastructure
```bash
terraform destroy -var-file="variables.tfvars"
```

### Variables Configuration

Create `infra/variables.tfvars`:
```hcl
project_name          = "hope"
environment           = "production"
aws_region            = "us-east-1"
container_image       = "your-ecr-repo/hope-backend:latest"
secret_key            = "your-secret-key"
razorpay_key_id       = "your-razorpay-key-id"
razorpay_key_secret   = "your-razorpay-key-secret"
aws_access_key_id     = "your-aws-access-key"
aws_secret_access_key = "your-aws-secret-key"
domain_name           = "yourdomain.com"
```

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login user |
| GET | `/auth/me` | Get current user |

### Campaigns
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/campaigns/` | Get all campaigns | No |
| GET | `/campaigns/{id}` | Get campaign by ID | No |
| POST | `/campaigns/` | Create campaign | NGO |
| PUT | `/campaigns/{id}` | Update campaign | NGO |
| DELETE | `/campaigns/{id}` | Delete campaign | NGO |
| GET | `/campaigns/ngo/my-campaigns` | Get NGO's campaigns | NGO |

### Donations
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/donations/create-order` | Create Razorpay order | Yes |
| POST | `/donations/webhook` | Razorpay webhook | No |
| GET | `/donations/` | Get user donations | Yes |
| GET | `/donations/{id}` | Get donation by ID | Yes |
| GET | `/donations/campaign/{id}/all` | Get campaign donations | NGO |

## Payment Setup

### Razorpay Configuration

1. Sign up at [Razorpay](https://razorpay.com)
2. Get API keys from Dashboard
3. Add keys to `.env` file
4. Configure webhook endpoint: `https://your-domain.com/donations/webhook`

### Payment Flow

1. User initiates donation on frontend
2. Backend creates Razorpay order
3. Frontend opens Razorpay checkout
4. User completes payment
5. Razorpay sends webhook to backend
6. Backend verifies signature
7. Donation recorded in database
8. Receipt generated and emailed

## Security Features

- JWT authentication with secure token handling
- Password hashing using bcrypt
- Input validation with Pydantic
- CORS configuration for frontend
- Signature verification for webhooks
- No hardcoded secrets (use environment variables)
- HTTPS enforcement via ALB

## Database Schema

### Users Table
```
id, name, email, password_hash, role, is_active, created_at, updated_at
```

### Campaigns Table
```
id, title, description, goal_amount, raised_amount, ngo_id, image_url, is_active, created_at, updated_at
```

### Donations Table
```
id, user_id, campaign_id, amount, payment_id, order_id, signature, status, receipt_url, created_at, updated_at
```

## Testing

### Backend (requires pytest)
```bash
cd backend
pytest
```

### Frontend
```bash
cd frontend
npm test
```

## Monitoring

- CloudWatch logs for ECS tasks
- RDS performance insights
- ALB access logs
- Custom metrics for donations

## License

MIT License - See LICENSE file for details.

## Support

For issues and questions, please open a GitHub issue or contact the development team.
