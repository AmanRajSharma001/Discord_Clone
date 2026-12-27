
from datetime import date, datetime

from sqlalchemy import String, Boolean, Date, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import (
    String, Boolean, Date, DateTime, func, UniqueConstraint
)
from app.core.database import Base


class User(Base):
    __tablename__ = "users"
    # Existing fields
    user_id: Mapped[int] = mapped_column(primary_key=True,autoincrement=True)
    username: Mapped[str] = mapped_column(String,nullable=False)
    tag: Mapped[str] = mapped_column(String,nullable=False,default="user")
    image: Mapped[str | None] = mapped_column(String,nullable=True)
    status: Mapped[str] = mapped_column(String,default="offline",nullable=False)
    # Authentication fields
    email: Mapped[str | None] = mapped_column(String(255),unique=True,nullable=True)
    password_hash: Mapped[str | None] = mapped_column(String(255),nullable=True)
    display_name: Mapped[str | None] = mapped_column(String(100),nullable=True)
    date_of_birth: Mapped[date | None] = mapped_column(Date,nullable=True)
    is_guest: Mapped[bool] = mapped_column(Boolean,default=False,server_default="false",nullable=False)
    is_verified: Mapped[bool] = mapped_column(Boolean,default=False,server_default="false",nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True),server_default=func.now(),nullable=False)
    # Relationships

    # Profile customization fields
    banner: Mapped[str | None] = mapped_column(String,nullable=True)
    bio: Mapped[str | None] = mapped_column(String(190),nullable=True)
    pronouns: Mapped[str | None] = mapped_column(String(40),nullable=True)
    accent_color: Mapped[str | None] = mapped_column(String(7),nullable=True)
    theme_primary_color: Mapped[str | None] = mapped_column(String(7),nullable=True)
    theme_secondary_color: Mapped[str | None] = mapped_column(String(7),nullable=True)

    # Message Field
    messages = relationship("Message",back_populates="author")
    __table_args__ = (
    UniqueConstraint("username", name="uq_users_username"),
    )
