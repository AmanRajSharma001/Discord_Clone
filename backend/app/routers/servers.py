from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.server import Category, Channel, Server, ServerMember
from app.models.user import User
from app.schemas.server import (
    CategoryResponse,
    ChannelResponse,
    ServerCreate,
    ServerResponse,
)

router = APIRouter(prefix="/servers", tags=["Servers"])


def _build_server_response(server: Server, db: Session) -> ServerResponse:
    categories = (
        db.query(Category)
        .filter(Category.server_id == server.server_id)
        .all()
    )

    category_data = []
    for category in categories:
        channels = (
            db.query(Channel)
            .filter(Channel.category_id == category.category_id)
            .all()
        )
        channel_data = [
            ChannelResponse(
                channel_id=channel.channel_id,
                channel_name=channel.channel_name,
                channel_type=channel.channel_type,
                is_private=channel.is_private
            )
            for channel in channels
        ]
        category_data.append(
            CategoryResponse(
                category_id=category.category_id,
                category_name=category.category_name,
                channels=channel_data,
            )
        )

    return ServerResponse(
        server_id=server.server_id,
        server_name=server.server_name,
        server_icon=server.server_icon,
        owner_id=server.owner_id,
        description=server.description,
        created_at=server.created_at,
        categories=category_data,
    )


@router.post("/", response_model=ServerResponse)
def create_server(server: ServerCreate, db: Session = Depends(get_db)):
    try:
        owner = db.query(User).filter(User.user_id == server.owner_id).first()
        if not owner:
            raise HTTPException(
                status_code=404,
                detail=f"Owner user (id={server.owner_id}) was not found.",
            )

        new_server = Server(
            server_name=server.server_name,
            server_icon=server.server_icon,
            owner_id=server.owner_id,
            description=server.description,
        )
        db.add(new_server)
        db.flush()

        # Record owner membership in server_members within the same transaction
        db.add(
            ServerMember(
                server_id=new_server.server_id,
                member_id=server.owner_id,
                member_role="owner",
            )
        )

        for category_data in server.categories:
            new_category = Category(
                server_id=new_server.server_id,
                category_name=category_data.category_name.strip(),
            )
            db.add(new_category)
            db.flush()

            for channel_data in category_data.channels:
                new_channel = Channel(
                    category_id=new_category.category_id,
                    channel_name=channel_data.channel_name.strip(),
                    channel_type=channel_data.channel_type.strip(),
                    is_private=False
                )
                db.add(new_channel)

        db.commit()
        db.refresh(new_server)
        return _build_server_response(new_server, db)
    except HTTPException:
        db.rollback()
        raise
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(
            status_code=503,
            detail="Database error while creating server. Please verify PostgreSQL is running.",
        ) from exc


@router.get("/", response_model=list[ServerResponse])
def get_servers(db: Session = Depends(get_db)):
    try:
        servers = db.query(Server).order_by(Server.server_id.asc()).all()
        return [_build_server_response(server, db) for server in servers]
    except SQLAlchemyError as exc:
        raise HTTPException(
            status_code=503,
            detail="Database unavailable while fetching servers.",
        ) from exc