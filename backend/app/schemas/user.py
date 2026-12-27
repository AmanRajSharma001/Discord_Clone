
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: int
    username: str
    tag: str
    display_name: str | None = None
    image: str | None = None
    banner: str | None = None
    bio: str | None = None
    pronouns: str | None = None
    accent_color: str | None = None
    theme_primary_color: str | None = None
    theme_secondary_color: str | None = None
    status: str
    is_guest: bool
    is_verified: bool
    created_at: datetime


class UserProfileUpdate(BaseModel):
    display_name: str | None = None
    bio: str | None = None
    pronouns: str | None = None
    accent_color: str | None = None
    theme_primary_color: str | None = None
    theme_secondary_color: str | None = None
