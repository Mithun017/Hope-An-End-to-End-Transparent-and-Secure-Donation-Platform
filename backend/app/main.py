import logging
import sys
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.auth import router as auth_router
from app.api.campaign import router as campaign_router
from app.api.donation import router as donation_router
from app.api.payment import router as payment_router
from app.db.base import Base
from app.db.session import engine

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger(__name__)

# Try to create database tables (graceful failure if DB is not ready)
try:
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables created successfully")
except Exception as e:
    logger.warning(f"Could not connect to database at startup: {e}")
    logger.warning("Tables will be created when database becomes available")

# Initialize FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    description="A transparent and secure donation platform for NGOs and donors",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL, 
        "http://localhost:5173", 
        "http://127.0.0.1:5173", 
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_router)
app.include_router(campaign_router)
app.include_router(donation_router)
app.include_router(payment_router)

logger.info("Hope Donation Platform API started successfully")


@app.get("/")
def read_root():
    """Root endpoint - API health check."""
    return {
        "message": "Welcome to Hope Donation Platform API",
        "status": "running",
        "docs": "/docs"
    }


@app.get("/health")
def health_check():
    """Health check endpoint."""
    return {"status": "healthy"}
