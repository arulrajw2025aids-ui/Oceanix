import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from sqlalchemy.orm import Session
from app.database import SessionLocal
from app import models, schemas, auth

def test_register():
    db = SessionLocal()
    try:
        user = schemas.UserCreate(
            email="test_internal@test.com",
            full_name="Internal Test",
            user_type="Fisherman",
            password="testpassword"
        )
        
        db_user = db.query(models.User).filter(models.User.email == user.email).first()
        if db_user:
            print("User already exists")
            return
            
        hashed_password = auth.get_password_hash(user.password)
        new_user = models.User(
            email=user.email,
            full_name=user.full_name,
            user_type=user.user_type,
            hashed_password=hashed_password
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        print("Success!", new_user.id)
    except Exception as e:
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    test_register()
