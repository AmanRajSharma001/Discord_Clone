import logging

from fastapi import FastAPI, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError
from app.routers.auth import router as auth_router
from app.core.config import (
    CORS_ORIGINS,
    ENVIRONMENT,
    SERVICE_NAME,
    SERVICE_VERSION,
)
from app.core.database import Base, check_database_connection, engine
from app.models.message import Message  # noqa: F401
from app.models.server import Category, Channel, Server, ServerMember  # noqa: F401
from app.models.user import User  # noqa: F401
from app.routers.ai import router as ai_router
from app.routers.messages import router as message_router
from app.routers.servers import router as server_router

logger = logging.getLogger(__name__)

app = FastAPI(title="Discord Clone API", version=SERVICE_VERSION)

cors_kwargs = {
    "allow_origins": CORS_ORIGINS,
    "allow_credentials": True,
    "allow_methods": ["*"],
    "allow_headers": ["*"],
}
if ENVIRONMENT == "development":
    cors_kwargs["allow_origin_regex"] = r"^http://(localhost|127\.0\.0\.1)(:\d+)?$"

app.add_middleware(CORSMiddleware, **cors_kwargs)


@app.middleware("http")
async def add_service_identity_header(request, call_next):
    response: Response = await call_next(request)
    response.headers["X-Service"] = SERVICE_NAME
    return response


try:
    Base.metadata.create_all(bind=engine)
except SQLAlchemyError as exc:
    logger.warning("Database initialization skipped (database unavailable): %s", type(exc).__name__)

app.include_router(server_router)
app.include_router(message_router)
app.include_router(ai_router)
app.include_router(auth_router)

@app.get("/")
def root():
    return {
        "message": "Backend is running",
        "service": SERVICE_NAME,
        "status": "ok",
        "version": SERVICE_VERSION,
    }


@app.get("/health")
def health_check():
    db_ok, db_status = check_database_connection()
    payload = {
        "service": SERVICE_NAME,
        "status": "ok" if db_ok else "degraded",
        "database": db_status,
        "version": SERVICE_VERSION,
        "environment": ENVIRONMENT,
    }
    return JSONResponse(status_code=200 if db_ok else 503, content=payload)

