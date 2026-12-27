from datetime import datetime

from pydantic import BaseModel, Field, field_validator


class ChannelCreate(BaseModel):
    channel_name: str = Field(..., min_length=1, max_length=100)
    channel_type: str = Field(..., min_length=1, max_length=20)
    is_private: bool = False


class CategoryCreate(BaseModel):
    category_name: str = Field(..., min_length=1, max_length=100)
    channels: list[ChannelCreate] = Field(default_factory=list)


class ServerCreate(BaseModel):
    server_name: str = Field(..., min_length=1, max_length=100)
    server_icon: str | None = None
    owner_id: int
    description: str | None = None
    categories: list[CategoryCreate] = Field(default_factory=list)

    @field_validator("server_name")
    @classmethod
    def validate_server_name(cls, value: str) -> str:
        trimmed = value.strip()
        if not trimmed:
            raise ValueError("Server name cannot be empty.")
        return trimmed


class ChannelResponse(BaseModel):
    channel_id: int
    channel_name: str
    channel_type: str
    is_private: bool


class CategoryResponse(BaseModel):
    category_id: int
    category_name: str
    channels: list[ChannelResponse]


class ServerResponse(BaseModel):
    server_id: int
    server_name: str
    server_icon: str | None
    owner_id: int
    description: str | None
    created_at: datetime
    categories: list[CategoryResponse]