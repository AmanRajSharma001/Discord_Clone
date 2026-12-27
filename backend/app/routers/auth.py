from datetime import date
from uuid import uuid4
import jwt

from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import (
    hash_password,
    create_access_token,
    verify_password,
    decode_access_token
)
from app.models.user import User
from app.schemas.auth import (
    LoginRequest,
    SignupRequest,
    GuestRequest,
    ClaimAccountRequest
)
from app.schemas.user import UserResponse


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

security = HTTPBearer()

@router.post("/signup", status_code=status.HTTP_201_CREATED)
def signup(
    payload: SignupRequest,
    db: Session = Depends(get_db)
):
    # 1. Normalize email and username
    email = str(payload.email).strip().lower()
    username = payload.username.strip()

    # 2. Validate username
    if not username:
        raise HTTPException(
            status_code=400,
            detail="Username cannot be empty."
        )

    # 3. Validate date of birth
    today = date.today()

    if payload.date_of_birth > today:
        raise HTTPException(
            status_code=400,
            detail="Date of birth cannot be in the future."
        )

    age = today.year - payload.date_of_birth.year

    if (
        (today.month, today.day)
        < (payload.date_of_birth.month, payload.date_of_birth.day)
    ):
        age -= 1

    if age < 13:
        raise HTTPException(
            status_code=400,
            detail="You must be at least 13 years old."
        )

    # 4. Check existing email
    existing_email = db.scalar(
        select(User).where(User.email == email)
    )

    if existing_email:
        raise HTTPException(
            status_code=409,
            detail="Email is already registered."
        )

    # 5. Check existing username
    existing_username = db.scalar(
        select(User).where(User.username == username)
    )

    if existing_username:
        raise HTTPException(
            status_code=409,
            detail="Username is already taken."
        )

    # 6. Hash password
    password_hash = hash_password(payload.password)

    # 7. Create user
    new_user = User(
        username=username,
        email=email,
        password_hash=password_hash,
        display_name=payload.display_name.strip(),
        date_of_birth=payload.date_of_birth,
        tag="user",
        status="online",
        is_guest=False,
        is_verified=False
    )

    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Email or username is already registered."
        )

    # 8. Generate JWT
    access_token = create_access_token(
        subject=str(new_user.user_id)
    )

    # 9. Return safe user data
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": UserResponse.model_validate(new_user)
    }



@router.post("/login")
def login(
    payload: LoginRequest,
    db: Session = Depends(get_db)
):
    # 1. Normalize email
    email = str(payload.email).strip().lower()

    # 2. Find user
    user = db.scalar(
        select(User).where(User.email == email)
    )

    # 3. Verify credentials
    if (
        not user
        or not user.password_hash
        or not verify_password(
            payload.password,
            user.password_hash
        )
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password."
        )

    # 4. Generate access token
    access_token = create_access_token(
        subject=str(user.user_id)
    )

    # 5. Update online status
    user.status = "online"
    db.commit()

    # 6. Return token and user
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": UserResponse.model_validate(user)
    }



@router.post("/guest", status_code=status.HTTP_201_CREATED)
def guest_login(
    payload: GuestRequest,
    db: Session = Depends(get_db)
):
    # 1. Normalize display name
    display_name = payload.display_name.strip()

    if not display_name:
        raise HTTPException(
            status_code=400,
            detail="Display name cannot be empty."
        )

    # 2. Generate unique guest username
    username = f"guest_{uuid4().hex[:16]}"

    # 3. Create guest account
    guest_user = User(
        username=username,
        display_name=display_name,
        tag="user",
        image=None,
        status="online",
        email=None,
        password_hash=None,
        date_of_birth=None,
        is_guest=True,
        is_verified=False
    )

    try:
        db.add(guest_user)
        db.commit()
        db.refresh(guest_user)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Could not create guest account."
        )

    # 4. Generate guest JWT
    access_token = create_access_token(
        subject=str(guest_user.user_id),
        extra_claims={
            "is_guest": True
        }
    )

    # 5. Return guest account and token
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": UserResponse.model_validate(guest_user)
    }


@router.post("/claim")
def claim_account(
    payload: ClaimAccountRequest,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    # 1. Decode guest JWT
    try:
        token_data = decode_access_token(credentials.credentials)
    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired access token."
        )

    # 2. Verify guest identity
    if token_data.get("is_guest") is not True:
        raise HTTPException(
            status_code=403,
            detail="Only guest accounts can be claimed."
        )

    try:
        guest_id = int(token_data["sub"])
    except (KeyError, ValueError, TypeError):
        raise HTTPException(
            status_code=401,
            detail="Invalid access token."
        )

    guest_user = db.get(User, guest_id)

    if not guest_user or not guest_user.is_guest:
        raise HTTPException(
            status_code=403,
            detail="Guest account not found or already claimed."
        )

    # 3. Normalize email
    email = str(payload.email).strip().lower()

    # 4. Check email availability
    existing_email = db.scalar(
        select(User).where(User.email == email)
    )

    if existing_email:
        raise HTTPException(
            status_code=409,
            detail="Email is already registered."
        )

    # 5. Validate date of birth
    today = date.today()
    dob = payload.date_of_birth

    if dob > today:
        raise HTTPException(
            status_code=400,
            detail="Date of birth cannot be in the future."
        )

    age = today.year - dob.year

    if (today.month, today.day) < (dob.month, dob.day):
        age -= 1

    if age < 13:
        raise HTTPException(
            status_code=400,
            detail="You must be at least 13 years old."
        )

    # 6. Convert guest into permanent account
    guest_user.email = email
    guest_user.password_hash = hash_password(payload.password)
    guest_user.date_of_birth = dob
    guest_user.is_guest = False
    guest_user.status = "online"

    try:
        db.commit()
        db.refresh(guest_user)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Email is already registered."
        )

    # 7. Generate permanent-account JWT
    access_token = create_access_token(
        subject=str(guest_user.user_id)
    )

    # 8. Return updated account
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": UserResponse.model_validate(guest_user)
    }
