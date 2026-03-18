import sys
import os

# Ensure we can import from 'app'
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Force load environment variables from .env if running directly
from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

from sqlalchemy.orm import Session
from app.db.session import SessionLocal, engine
from app.db.base import Base
from app.models.user import User
from app.models.campaign import Campaign
from app.models.donation import Donation, DonationStatus
from app.core.security import get_password_hash

def seed():
    print("Starting database seed with realistic data...")
    db = SessionLocal()
    try:
        # Create Tables if they don't exist
        Base.metadata.create_all(bind=engine)

        # 1. Create NGO Users
        ngos_data = [
            {"name": "GreenLife Foundation", "email": "contact@greenlife.org", "password": "password123"},
            {"name": "EduCare Global", "email": "info@educare.org", "password": "password123"},
            {"name": "HealthFirst", "email": "support@healthfirst.org", "password": "password123"},
            {"name": "Hope for All", "email": "admin@hopeforall.ngo", "password": "password123"},
        ]
        
        ngo_objs = []
        for ngo_item in ngos_data:
            user = db.query(User).filter(User.email == ngo_item["email"]).first()
            if not user:
                user = User(
                    name=ngo_item["name"],
                    email=ngo_item["email"],
                    password_hash=get_password_hash(ngo_item["password"]),
                    role="ngo"
                )
                db.add(user)
                db.commit()
                db.refresh(user)
                print(f"Created NGO: {user.name}")
            ngo_objs.append(user)

        # 2. Create Donor Users
        donors_data = [
            {"name": "John Doe", "email": "john@example.com", "password": "password123"},
            {"name": "Jane Smith", "email": "jane@example.com", "password": "password123"},
            {"name": "Alice Wonderland", "email": "alice@example.com", "password": "password123"},
        ]
        
        donor_objs = []
        for donor_item in donors_data:
            user = db.query(User).filter(User.email == donor_item["email"]).first()
            if not user:
                user = User(
                    name=donor_item["name"],
                    email=donor_item["email"],
                    password_hash=get_password_hash(donor_item["password"]),
                    role="donor"
                )
                db.add(user)
                db.commit()
                db.refresh(user)
                print(f"Created Donor: {user.name}")
            donor_objs.append(user)

        # 3. Create Campaigns
        campaigns_list = [
            {"title": "Clean Water for Coastal Villages", "desc": "Providing sustainable water filtration systems to 10 coastal communities struggling with salinity.", "goal": 500000, "ngo": ngo_objs[0]},
            {"title": "Digital Literacy for Rural Teens", "desc": "Setting up 5 computer labs in underserved regional schools to bridge the digital divide.", "goal": 1200000, "ngo": ngo_objs[1]},
            {"title": "Emergency Medical Supplies", "desc": "Fast-tracked delivery of essential vaccines and first-aid kits to remote healthcare centers.", "goal": 300000, "ngo": ngo_objs[2]},
            {"title": "Wildlife Protection Initiative", "desc": "Reforestation and sanctuary building for endangered local fauna in the Western Ghats.", "goal": 800000, "ngo": ngo_objs[0]},
            {"title": "Feed the Hungry", "desc": "Providing 10,000 meals to homeless families across major urban centers.", "goal": 250000, "ngo": ngo_objs[3]},
        ]

        camp_objs = []
        for c_item in campaigns_list:
            camp = db.query(Campaign).filter(Campaign.title == c_item["title"]).first()
            if not camp:
                camp = Campaign(
                    title=c_item["title"],
                    description=c_item["desc"],
                    goal_amount=c_item["goal"],
                    ngo_id=c_item["ngo"].id,
                    image_url=None,
                    raised_amount=0
                )
                db.add(camp)
                db.commit()
                db.refresh(camp)
                print(f"Created Campaign: {camp.title}")
            camp_objs.append(camp)

        # 4. Create Completed Donations (to show stats)
        donations_list = [
            {"user": donor_objs[0], "camp": camp_objs[0], "amount": 15000.0, "p_id": "pay_TEST001"},
            {"user": donor_objs[0], "camp": camp_objs[1], "amount": 25000.0, "p_id": "pay_TEST002"},
            {"user": donor_objs[0], "camp": camp_objs[4], "amount": 1000.0, "p_id": "pay_TEST003"},
            {"user": donor_objs[1], "camp": camp_objs[2], "amount": 5000.0, "p_id": "pay_TEST004"},
            {"user": donor_objs[1], "camp": camp_objs[0], "amount": 20000.0, "p_id": "pay_TEST005"},
            {"user": donor_objs[2], "camp": camp_objs[4], "amount": 1500.0, "p_id": "pay_TEST006"},
            {"user": donor_objs[2], "camp": camp_objs[3], "amount": 12000.0, "p_id": "pay_TEST007"},
        ]

        for d_item in donations_list:
            # Check if this donation already exists by payment_id
            donation_exists = db.query(Donation).filter(
                Donation.payment_id == d_item["p_id"]
            ).first()
            
            if not donation_exists:
                donation = Donation(
                    user_id=d_item["user"].id,
                    campaign_id=d_item["camp"].id,
                    amount=d_item["amount"],
                    status=DonationStatus.COMPLETED,
                    payment_id=d_item["p_id"],
                    order_id=f"ord_{d_item['p_id']}"
                )
                db.add(donation)
                # Update raised amount in campaign
                d_item["camp"].raised_amount += d_item["amount"]
                db.commit()
                print(f"Added Donation: INR {d_item['amount']} from {d_item['user'].name} to {d_item['camp'].title}")

        print("\n✅ Database seeded successfully!")
        print(f"NGO Credentials: contact@greenlife.org / password123")
        print(f"Donor Credentials: john@example.com / password123")
        
    except Exception as e:
        db.rollback()
        print(f"ERROR: Seeding failed: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed()

