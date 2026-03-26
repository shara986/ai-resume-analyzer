from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database.database import get_db
from models import models
from auth import schemas, password_utils, auth_handler
import logging

router = APIRouter(tags=["authentication"])
logger = logging.getLogger("auth")

@router.post("/register", response_model=schemas.Token)
@router.post("/auth/register", response_model=schemas.Token)
@router.post("/signup", response_model=schemas.Token)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    # Check if user already exists
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Hash password
    hashed_password = password_utils.get_password_hash(user.password)
    
    # Create User
    role = user.role.lower().strip()
    new_user = models.User(
        name=user.name,
        email=user.email,
        password=hashed_password,
        role=role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Initialize profile based on role
    if role == "candidate":
        candidate_profile = models.CandidateProfile(candidate_id=new_user.id)
        db.add(candidate_profile)
    elif role == "recruiter":
        recruiter_profile = models.RecruiterProfile(recruiter_id=new_user.id)
        db.add(recruiter_profile)
    
    db.commit()
    
    # Generate Token
    token_data = auth_handler.signJWT(str(new_user.id), new_user.role)
    
    logger.info("User registered: %s (%s)", new_user.email, new_user.role)
    return {
        "access_token": token_data["access_token"],
        "token_type": "bearer",
        "role": new_user.role,
        "name": new_user.name
    }

@router.post("/login", response_model=schemas.Token)
@router.post("/auth/login", response_model=schemas.Token)
def login(user_credentials: schemas.UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user_credentials.email).first()
    
    if not db_user:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Invalid Credentials")
    
    if not password_utils.verify_password(user_credentials.password, db_user.password):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Invalid Credentials")
        
    token_data = auth_handler.signJWT(str(db_user.id), db_user.role)
    
    logger.info("User login: %s (%s)", db_user.email, db_user.role)
    return {
        "access_token": token_data["access_token"],
        "token_type": "bearer",
        "role": db_user.role,
        "name": db_user.name
    }
