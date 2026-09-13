from datetime import datetime, timezone
from pydantic import BaseModel


class MessageCreate(BaseModel):
    channel_id: int
    author_id: int
    content: str


class UserResponse(BaseModel):
    user_id: int
    username: str
    tag: str
    image: str | None
    status: str

    class Config:
        from_attributes = True


class MessageResponse(BaseModel):
    message_id: int
    channel_id: int
    author_id: int
    content: str
    created_at: datetime
    author: UserResponse

    class Config:
        from_attributes = True