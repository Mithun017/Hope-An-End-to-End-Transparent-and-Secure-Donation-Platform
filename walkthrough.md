# Hope – Complete Project Walkthrough

## What Is This Project?

**Hope** is a full-stack **NGO Donation Platform** — a web application where NGOs can create fundraising campaigns and donors can contribute money securely via Razorpay. The platform handles the entire donation lifecycle: authentication, campaign management, payment processing, receipt generation, and email notifications.

---

## Architecture Overview

```mermaid
graph TB
    subgraph Frontend ["Frontend (React + Vite, port 5173)"]
        A[Home Page] --> B[Campaign Detail]
        C[Login/Register] --> D[Dashboard]
    end

    subgraph Backend ["Backend (FastAPI, port 8000)"]
        E[Auth API] --> F[Security - JWT/bcrypt]
        G[Campaign API] --> H[S3 Service]
        I[Donation API] --> J[Payment Service - Razorpay]
        I --> K[Receipt Service - PDF]
        I --> L[Email Service - SES]
    end

    subgraph Database ["PostgreSQL (RDS)"]
        M[Users Table]
        N[Campaigns Table]
        O[Donations Table]
    end

    subgraph AWS ["AWS Cloud Services"]
        P[S3 - Images & Receipts]
        Q[SES - Email Notifications]
        R[ECS Fargate - Container Hosting]
        S[CloudWatch - Monitoring]
    end

    Frontend -->|Axios HTTP| Backend
    Backend --> Database
    H --> P
    K --> P
    L --> Q
    J -->|Webhook| I
```

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 18 + Vite | SPA with routing via React Router DOM |
| HTTP Client | Axios | API calls with JWT interceptor |
| Backend | Python FastAPI | REST API server |
| ORM | SQLAlchemy 2.0 | Database models & queries |
| Validation | Pydantic 2.5 | Request/response schemas |
| Auth | python-jose + passlib | JWT tokens + bcrypt hashing |
| Payments | Razorpay SDK | Order creation + webhook verification |
| File Storage | AWS S3 (boto3) | Campaign images & PDF receipts |
| Email | AWS SES (boto3) | Donation confirmations & welcome emails |
| PDF | ReportLab | Donation receipt generation |
| Database | PostgreSQL | Persistent data (via psycopg2) |
| Container | Docker | Backend containerization |
| IaC | Terraform | AWS infrastructure provisioning |

---

## Project Structure

```
root/
├── frontend/                  # React SPA
│   ├── src/
│   │   ├── pages/             # 5 page components
│   │   ├── components/        # Header component
│   │   ├── services/api.js    # Axios API client
│   │   ├── App.jsx            # Router + layout
│   │   └── main.jsx           # Entry point
│   ├── index.html
│   └── package.json
│
├── backend/                   # FastAPI server
│   ├── app/
│   │   ├── api/               # 3 route files (auth, campaign, donation)
│   │   ├── models/            # 3 SQLAlchemy models
│   │   ├── schemas/           # 3 Pydantic schemas
│   │   ├── services/          # 4 services (payment, email, receipt, s3)
│   │   ├── core/              # config.py + security.py
│   │   ├── db/                # session.py + base.py
│   │   └── main.py            # FastAPI app entry
│   ├── Dockerfile
│   └── requirements.txt
│
├── infra/                     # Terraform IaC
│   ├── main.tf                # Root module wiring
│   ├── variables.tf / outputs.tf / provider.tf
│   └── modules/               # 7 modules: vpc, ecs, rds, s3, alb, iam, ecr
│
└── scripts/run_project.bat    # One-click startup script
```

---

## Backend Deep Dive

### Entry Point: [main.py](file:///c:/Users/MITHUN/Desktop/STUDIES/PROJECT/53.Hope%20–%20An%20End-to-End%20Transparent%20and%20Secure%20Donation%20Platform/backend/app/main.py)

- Creates all DB tables at startup via `Base.metadata.create_all()`
- Configures CORS for `localhost:5173` and `localhost:3000`
- Registers 3 routers: `/auth`, `/campaigns`, `/donations`
- Health check at `/` and `/health`

### Authentication Flow

| Endpoint | What It Does |
|----------|-------------|
| `POST /auth/register` | Creates user with bcrypt-hashed password, role = `donor` or [ngo](file:///c:/Users/MITHUN/Desktop/STUDIES/PROJECT/53.Hope%20%E2%80%93%20An%20End-to-End%20Transparent%20and%20Secure%20Donation%20Platform/backend/app/api/auth.py#119-157) |
| `POST /auth/login` | Verifies credentials → returns JWT with `sub`(email), `user_id`, `role` |
| `GET /auth/me` | Decodes Bearer token → returns current user |

**Key functions in** [security.py](file:///c:/Users/MITHUN/Desktop/STUDIES/PROJECT/53.Hope%20–%20An%20End-to-End%20Transparent%20and%20Secure%20Donation%20Platform/backend/app/core/security.py):
- [get_password_hash()](file:///c:/Users/MITHUN/Desktop/STUDIES/PROJECT/53.Hope%20%E2%80%93%20An%20End-to-End%20Transparent%20and%20Secure%20Donation%20Platform/backend/app/core/security.py#15-18) / [verify_password()](file:///c:/Users/MITHUN/Desktop/STUDIES/PROJECT/53.Hope%20%E2%80%93%20An%20End-to-End%20Transparent%20and%20Secure%20Donation%20Platform/backend/app/core/security.py#10-13) — bcrypt via passlib
- [create_access_token()](file:///c:/Users/MITHUN/Desktop/STUDIES/PROJECT/53.Hope%20%E2%80%93%20An%20End-to-End%20Transparent%20and%20Secure%20Donation%20Platform/backend/app/core/security.py#20-31) / [decode_access_token()](file:///c:/Users/MITHUN/Desktop/STUDIES/PROJECT/53.Hope%20%E2%80%93%20An%20End-to-End%20Transparent%20and%20Secure%20Donation%20Platform/backend/app/core/security.py#33-40) — JWT via python-jose (HS256, 24h expiry)

**Authorization**: [get_current_ngos_user()](file:///c:/Users/MITHUN/Desktop/STUDIES/PROJECT/53.Hope%20%E2%80%93%20An%20End-to-End%20Transparent%20and%20Secure%20Donation%20Platform/backend/app/api/auth.py#119-157) dependency checks `user.role == "ngo"` for campaign management endpoints.

### Database Models

Three tables with SQLAlchemy relationships:

```mermaid
erDiagram
    USERS {
        int id PK
        string name
        string email UK
        string password_hash
        string role "donor | ngo"
        bool is_active
        datetime created_at
        datetime updated_at
    }
    CAMPAIGNS {
        int id PK
        string title
        text description
        float goal_amount
        float raised_amount
        int ngo_id FK
        string image_url
        bool is_active
        datetime created_at
        datetime updated_at
    }
    DONATIONS {
        int id PK
        int user_id FK
        int campaign_id FK
        float amount
        string payment_id UK "Razorpay"
        string order_id UK "Razorpay"
        string signature
        enum status "pending|completed|failed|refunded"
        string receipt_url
        datetime created_at
        datetime updated_at
    }
    USERS ||--o{ CAMPAIGNS : "creates (as NGO)"
    USERS ||--o{ DONATIONS : "makes (as Donor)"
    CAMPAIGNS ||--o{ DONATIONS : "receives"
```

### Campaign API

| Endpoint | Auth | Description |
|----------|------|-------------|
| `GET /campaigns/` | None | List all active campaigns with progress % |
| `GET /campaigns/{id}` | None | Single campaign with progress % |
| `POST /campaigns/` | NGO | Create campaign + optional S3 image upload |
| `PUT /campaigns/{id}` | NGO (owner) | Update campaign fields + re-upload image |
| `DELETE /campaigns/{id}` | NGO (owner) | Hard-delete campaign |
| `GET /campaigns/ngo/my-campaigns` | NGO | List NGO's own campaigns |

### Payment / Donation Flow (Critical Path)

```mermaid
sequenceDiagram
    participant D as Donor (Browser)
    participant F as Frontend
    participant B as Backend
    participant R as Razorpay
    participant S3 as AWS S3
    participant SES as AWS SES

    D->>F: Click "Donate Now"
    F->>B: POST /donations/create-order {campaign_id, amount}
    B->>R: Create Razorpay order (amount in paise)
    R-->>B: order_id
    B->>B: Store Donation (status=PENDING)
    B-->>F: {order_id, amount, currency}
    F->>R: Open Razorpay Checkout modal
    D->>R: Complete payment
    R->>B: POST /donations/webhook {payment_id, order_id, signature}
    B->>B: HMAC-SHA256 signature verification
    B->>B: Idempotency check (skip if already COMPLETED)
    B->>B: Update donation status → COMPLETED
    B->>B: Update campaign.raised_amount += amount
    B->>S3: Generate & upload PDF receipt
    B->>SES: Send confirmation email
    B-->>R: 200 OK
    R-->>D: Payment success callback
    F->>F: Navigate to /dashboard
```

### Services

| Service | File | What It Does |
|---------|------|-------------|
| **Payment** | [payment_service.py](file:///c:/Users/MITHUN/Desktop/STUDIES/PROJECT/53.Hope%20–%20An%20End-to-End%20Transparent%20and%20Secure%20Donation%20Platform/backend/app/services/payment_service.py) | Creates Razorpay orders, verifies webhook signatures via HMAC-SHA256 |
| **S3** | [s3_service.py](file:///c:/Users/MITHUN/Desktop/STUDIES/PROJECT/53.Hope%20–%20An%20End-to-End%20Transparent%20and%20Secure%20Donation%20Platform/backend/app/services/s3_service.py) | Upload/delete files, generate presigned URLs |
| **Receipt** | [receipt_service.py](file:///c:/Users/MITHUN/Desktop/STUDIES/PROJECT/53.Hope%20–%20An%20End-to-End%20Transparent%20and%20Secure%20Donation%20Platform/backend/app/services/receipt_service.py) | Generates PDF receipt with ReportLab → uploads to S3 |
| **Email** | [email_service.py](file:///c:/Users/MITHUN/Desktop/STUDIES/PROJECT/53.Hope%20–%20An%20End-to-End%20Transparent%20and%20Secure%20Donation%20Platform/backend/app/services/email_service.py) | Sends donation confirmations + welcome emails via AWS SES |

### Configuration

All settings in [config.py](file:///c:/Users/MITHUN/Desktop/STUDIES/PROJECT/53.Hope%20–%20An%20End-to-End%20Transparent%20and%20Secure%20Donation%20Platform/backend/app/core/config.py) via Pydantic `BaseSettings` loaded from `.env` file:
- Database URL, JWT secret/algorithm, AWS credentials, Razorpay keys, frontend URL

---

## Frontend Deep Dive

### Routing ([App.jsx](file:///c:/Users/MITHUN/Desktop/STUDIES/PROJECT/53.Hope%20–%20An%20End-to-End%20Transparent%20and%20Secure%20Donation%20Platform/frontend/src/App.jsx))

| Route | Component | Auth Required |
|-------|-----------|---------------|
| `/` | Home | No |
| `/login` | Login | No |
| `/register` | Register | No |
| `/campaign/:id` | CampaignDetail | No (to view) |
| `/dashboard` | Dashboard | Yes (redirects to `/login`) |

- User state persisted in `localStorage` ([token](file:///c:/Users/MITHUN/Desktop/STUDIES/PROJECT/53.Hope%20%E2%80%93%20An%20End-to-End%20Transparent%20and%20Secure%20Donation%20Platform/backend/app/core/security.py#20-31) + [user](file:///c:/Users/MITHUN/Desktop/STUDIES/PROJECT/53.Hope%20%E2%80%93%20An%20End-to-End%20Transparent%20and%20Secure%20Donation%20Platform/backend/app/api/auth.py#15-40) JSON)
- Global `Header` component with conditional nav links and logout

### API Layer ([api.js](file:///c:/Users/MITHUN/Desktop/STUDIES/PROJECT/53.Hope%20–%20An%20End-to-End%20Transparent%20and%20Secure%20Donation%20Platform/frontend/src/services/api.js))

- Axios instance pointing to `http://localhost:8000`
- **Request interceptor**: auto-attaches `Bearer` token from localStorage
- **Response interceptor**: on 401, clears auth and redirects to `/login`
- Exports: `authAPI`, `campaignAPI`, `donationAPI` objects

### Pages

| Page | Key Features |
|------|-------------|
| **Home** | Hero section + campaign cards grid with progress bars |
| **CampaignDetail** | Full campaign view + donation form with Razorpay checkout integration |
| **Dashboard** | Role-based: NGOs see their campaigns + create form; Donors see their donation history + receipt downloads |
| **Login** | Email/password form → JWT stored → fetch user → redirect to dashboard |
| **Register** | Name/email/password/role form → auto-login after registration |

---

## Infrastructure (Terraform)

The [infra/main.tf](file:///c:/Users/MITHUN/Desktop/STUDIES/PROJECT/53.Hope%20–%20An%20End-to-End%20Transparent%20and%20Secure%20Donation%20Platform/infra/main.tf) orchestrates 7 AWS modules:

| Module | What It Provisions |
|--------|-------------------|
| **VPC** | Public + private + database subnets, Internet Gateway, NAT Gateway |
| **S3** | Media bucket for campaign images + donation receipts |
| **ECR** | Docker container registry for backend image |
| **IAM** | ECS execution roles with S3, SES, CloudWatch permissions |
| **ALB** | Application Load Balancer with target groups + HTTPS listener |
| **RDS** | PostgreSQL instance in private subnet, password via AWS Secrets Manager |
| **ECS** | Fargate cluster + service + task definition running the Docker container |

Additional resources in [main.tf](file:///c:/Users/MITHUN/Desktop/STUDIES/PROJECT/53.Hope%20%E2%80%93%20An%20End-to-End%20Transparent%20and%20Secure%20Donation%20Platform/infra/main.tf): ACM certificate for HTTPS, Route53 DNS validation, random DB password generation.

### Docker ([Dockerfile](file:///c:/Users/MITHUN/Desktop/STUDIES/PROJECT/53.Hope%20–%20An%20End-to-End%20Transparent%20and%20Secure%20Donation%20Platform/backend/Dockerfile))

- Python 3.11-slim base image
- Installs system deps (`libpq-dev` for PostgreSQL)
- Runs `uvicorn app.main:app` on port 8000

---

## How To Run Locally

1. **Backend**: `cd backend && pip install -r requirements.txt && uvicorn app.main:app --reload`
2. **Frontend**: `cd frontend && npm install && npm run dev`
3. **One-click**: [scripts\run_project.bat](file:///c:/Users/MITHUN/Desktop/STUDIES/PROJECT/53.Hope%20%E2%80%93%20An%20End-to-End%20Transparent%20and%20Secure%20Donation%20Platform/scripts/run_project.bat) (also runs `terraform apply`)

> [!IMPORTANT]
> Requires a `.env` file in `backend/` with PostgreSQL URL, AWS credentials, and Razorpay API keys.
