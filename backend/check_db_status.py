import sys
import os
from dotenv import load_dotenv

# Force load environment variables
load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.db.session import SessionLocal
from app.models.user import User
from app.models.campaign import Campaign
from app.models.donation import Donation

def check_status():
    db = SessionLocal()
    try:
        user_count = db.query(User).count()
        campaign_count = db.query(Campaign).count()
        donation_count = db.query(Donation).count()
        print(f"Users in DB: {user_count}")
        print(f"Campaigns in DB: {campaign_count}")
        print(f"Donations in DB: {donation_count}")
        
        if user_count > 0:
            print("\nLatest Users:")
            users = db.query(User).order_by(User.id.desc()).limit(5).all()
            for u in users:
                print(f"- {u.name} ({u.email}, role: {u.role})")
    finally:
        db.close()

if __name__ == "__main__":
    check_status()
