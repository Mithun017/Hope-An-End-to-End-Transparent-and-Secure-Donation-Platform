from app.db.session import Base

# Import all models to ensure they are registered with Base
from app.models.user import User
from app.models.campaign import Campaign
from app.models.donation import Donation
