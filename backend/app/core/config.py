from pathlib import Path
import os
from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BACKEND_DIR / ".env")

ENVIRONMENT = os.getenv("ENVIRONMENT", "development").lower()
BACKEND_HOST = os.getenv("BACKEND_HOST", "127.0.0.1")
BACKEND_PORT = int(os.getenv("BACKEND_PORT", "8000"))

_raw_cors = os.getenv("CORS_ORIGINS", "")
CORS_ORIGINS = [
    origin.strip()
    for origin in _raw_cors.split(",")
    if origin.strip()
] or [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

SERVICE_NAME = "discord-clone-backend"
SERVICE_VERSION = "1.0.0"

USERNAME = os.getenv("POSTGRES_USERNAME")
PASSWORD = os.getenv("PASSWORD")
HOST = os.getenv("HOST", "localhost")
PORT = os.getenv("PORT", "5432")
DB_NAME = os.getenv("DB_NAME", "discord_clone")

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES") or "30")

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
SUPABASE_BUCKET = os.getenv("SUPABASE_BUCKET")

HF_TOKEN = os.getenv("HF_TOKEN")
AI_PROVIDER_URL = os.getenv(
    "AI_PROVIDER_URL",
    "https://router.huggingface.co/v1/chat/completions",
)
AI_MODEL = os.getenv(
    "AI_MODEL",
    "Qwen/Qwen2.5-3B-Instruct:featherless-ai",
)
