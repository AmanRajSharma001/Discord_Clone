import json
import urllib.error
import urllib.request
from typing import Literal

from app.core.config import AI_MODEL, AI_PROVIDER_URL, HF_TOKEN


class AIServiceError(Exception):
    def __init__(self, status_code: int, message: str):
        super().__init__(message)
        self.status_code = status_code
        self.message = message


def generate_ai_reply(
    messages: list[dict[str, str]],
    model: str | None = None,
    timeout_seconds: int = 30,
) -> tuple[str, str]:
    """Call the configured Hugging Face Router chat completions endpoint.

    Returns (reply_text, used_model). Never includes secrets or raw keys in errors.
    """
    if not HF_TOKEN or not HF_TOKEN.strip():
        raise AIServiceError(
            503,
            "AI messaging is unavailable: HF_TOKEN is missing in backend/.env.",
        )

    selected_model = (model or AI_MODEL).strip()
    payload = json.dumps(
        {
            "model": selected_model,
            "messages": messages,
        }
    ).encode("utf-8")

    request = urllib.request.Request(
        AI_PROVIDER_URL,
        data=payload,
        headers={
            "Authorization": f"Bearer {HF_TOKEN.strip()}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(request, timeout=timeout_seconds) as response:
            raw_body = response.read().decode("utf-8")
    except urllib.error.HTTPError as exc:
        body_text = ""
        try:
            body_text = exc.read().decode("utf-8", errors="ignore")
        except Exception:
            pass

        detail = ""
        try:
            parsed = json.loads(body_text)
            if isinstance(parsed, dict) and parsed.get("error"):
                detail = str(parsed["error"])
        except Exception:
            detail = ""

        # Ensure the raw token never leaks in any error message
        if HF_TOKEN and detail:
            detail = detail.replace(HF_TOKEN, "[REDACTED]")

        if exc.code == 401:
            msg = "AI provider rejected the configured HF_TOKEN (expired or invalid). Update HF_TOKEN in backend/.env."
            if "expired" in detail.lower():
                msg = "The configured HF_TOKEN in backend/.env is expired. Generate a new Hugging Face access token and update backend/.env."
            raise AIServiceError(502, msg) from exc

        if exc.code == 403:
            raise AIServiceError(
                502,
                "The configured HF_TOKEN does not have permission to call the AI inference provider.",
            ) from exc

        if exc.code == 404:
            raise AIServiceError(
                502,
                f"AI model '{selected_model}' is unavailable at the configured provider.",
            ) from exc

        if exc.code == 429:
            raise AIServiceError(
                429,
                "AI provider rate limit reached. Please wait a moment and try again.",
            ) from exc

        raise AIServiceError(
            502,
            f"AI provider returned HTTP {exc.code}. Please try again later.",
        ) from exc
    except urllib.error.URLError as exc:
        reason = str(getattr(exc, "reason", exc))
        if "timed out" in reason.lower():
            raise AIServiceError(504, "AI provider timed out. Please try again.") from exc
        raise AIServiceError(
            502,
            "Unable to reach the AI provider. Check your internet connection and try again.",
        ) from exc
    except TimeoutError as exc:
        raise AIServiceError(504, "AI provider timed out. Please try again.") from exc

    try:
        result = json.loads(raw_body)
    except json.JSONDecodeError as exc:
        raise AIServiceError(502, "AI provider returned an invalid JSON response.") from exc

    choices = result.get("choices") if isinstance(result, dict) else None
    if not choices or not isinstance(choices, list):
        raise AIServiceError(502, "AI provider returned an unexpected response format.")

    first_message = choices[0].get("message") if isinstance(choices[0], dict) else None
    content = first_message.get("content") if isinstance(first_message, dict) else None
    if not isinstance(content, str) or not content.strip():
        raise AIServiceError(502, "AI provider returned an empty reply.")

    return content.strip(), result.get("model", selected_model)
