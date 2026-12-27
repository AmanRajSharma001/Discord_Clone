from datetime import date

from pydantic import BaseModel, EmailStr, Field


class SignupRequest(BaseModel):
    email: EmailStr
    username: str = Field(min_length=2, max_length=32)
    display_name: str = Field(min_length=1, max_length=100)
    password: str = Field(min_length=8, max_length=128)
    date_of_birth: date


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class GuestRequest(BaseModel):
    display_name: str = Field(min_length=1, max_length=100)

class ClaimAccountRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    date_of_birth: date

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
