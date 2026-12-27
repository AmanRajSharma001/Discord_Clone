from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.message import Message
from app.models.server import Channel
from app.models.user import User
from app.schemas.message import MessageCreate, MessageResponse

router = APIRouter(prefix="/messages", tags=["Messages"])


@router.post("/", response_model=MessageResponse)
def create_message(message: MessageCreate, db: Session = Depends(get_db)):
    if not message.content.strip():
        raise HTTPException(status_code=400, detail="Message content cannot be empty.")

    try:
        channel = db.query(Channel).filter(Channel.channel_id == message.channel_id).first()
        if not channel:
            raise HTTPException(status_code=404, detail="Channel not found.")

        author = db.query(User).filter(User.user_id == message.author_id).first()
        if not author:
            raise HTTPException(status_code=404, detail="Author user not found.")

        new_message = Message(
            channel_id=message.channel_id,
            author_id=message.author_id,
            content=message.content,
        )
        db.add(new_message)
        db.commit()
        db.refresh(new_message)
        return new_message
    except HTTPException:
        db.rollback()
        raise
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(
            status_code=503,
            detail="Database unavailable while saving message.",
        ) from exc


@router.get("/{channel_id}", response_model=list[MessageResponse])
def get_messages(channel_id: int, db: Session = Depends(get_db)):
    try:
        messages = (
            db.query(Message)
            .filter(Message.channel_id == channel_id)
            .order_by(Message.created_at.asc())
            .all()
        )
        return messages
    except SQLAlchemyError as exc:
        raise HTTPException(
            status_code=503,
            detail="Database unavailable while loading messages.",
        ) from exc