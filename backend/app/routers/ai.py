from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.core.config import AI_MODEL, HF_TOKEN
from app.services.ai_service import AIServiceError, generate_ai_reply

router = APIRouter(prefix="/ai", tags=["AI"])


class AIChatMessage(BaseModel):
    role: Literal["system", "user", "assistant"]
    content: str = Field(..., min_length=1, max_length=6000)


class AIChatRequest(BaseModel):
    messages: list[AIChatMessage] = Field(..., min_length=1, max_length=30)
    model: str | None = None


class AIChatResponse(BaseModel):
    reply: str
    model: str


@router.get("/status")
def ai_status():
    return {
        "configured": bool(HF_TOKEN and HF_TOKEN.strip()),
        "model": AI_MODEL,
        "provider": "huggingface-router",
    }


@router.post("/chat", response_model=AIChatResponse)
def chat_with_ai(request: AIChatRequest):
    payload_messages = [
        {"role": msg.role, "content": msg.content}
        for msg in request.messages
    ]
    try:
        reply, used_model = generate_ai_reply(
            messages=payload_messages,
            model=request.model,
        )
    except AIServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc

    return AIChatResponse(reply=reply, model=used_model)
