"""xKiro Chat Completions adapter for the server-side completion interface."""
import json

import httpx

from .generation import (
    Completion, FreeAllowanceExhausted, IncompleteProposal, InvalidProposal,
    ProviderBusy, ProviderConfigurationError, ProviderQuotaExhausted,
)

CHAT_URL = "https://api.xkiro.com/v1/chat/completions"
DEFAULT_MODEL = "qwen/qwen3.7-max:free"
MAX_RESPONSE_BYTES = 256 * 1024


def _output_text(result: object, model: str) -> str:
    if isinstance(result, dict) and result.get("model") == model:
        choices = result.get("choices")
        if isinstance(choices, list) and len(choices) == 1 and isinstance(choice := choices[0], dict):
            if choice.get("finish_reason") == "length":
                raise IncompleteProposal
            message = choice.get("message")
            if choice.get("finish_reason") == "stop" and isinstance(message, dict):
                if message.get("role") == "assistant" and not message.get("tool_calls") and not message.get("refusal"):
                    content = message.get("content")
                    if isinstance(content, str) and content.strip():
                        return content
    raise InvalidProposal("Expected one complete assistant proposal from the requested model")


def xkiro_completion(
    api_key: str, *, model: str = DEFAULT_MODEL, transport: httpx.AsyncBaseTransport | None = None,
) -> Completion:
    """Build a single-model completion client without tools, web search or retries."""
    async def complete(instructions: str, body: dict, schema: dict) -> str:
        payload = {
            "model": model,
            "messages": [
                {"role": "system", "content": f"{instructions}\n\nJSON schema:\n{json.dumps(schema)}"},
                {"role": "user", "content": json.dumps(body, ensure_ascii=False)},
            ],
            "stream": False,
            "max_tokens": 3000 if body["path"] == "quick" else max(5000, 1300 * (body.get("topics") or 1)),
            "reasoning_effort": "none",
            # xKiro treats JSON mode as a prompt instruction on Qwen. Validation is local.
            "response_format": {"type": "json_object"},
        }
        async with httpx.AsyncClient(transport=transport, trust_env=False, timeout=httpx.Timeout(40, connect=5)) as client:
            try:
                async with client.stream("POST", CHAT_URL, headers={"Authorization": f"Bearer {api_key}"}, json=payload) as response:
                    if response.status_code == 429 and response.headers.get("X-Error-Code") == "free_token_quota_exceeded":
                        raise FreeAllowanceExhausted
                    if response.status_code == 402:
                        raise ProviderQuotaExhausted
                    if response.status_code in {429, 503}:
                        raise ProviderBusy
                    if response.status_code in {401, 403, 404}:
                        raise ProviderConfigurationError
                    if response.status_code in {400, 422}:
                        raise InvalidProposal("xKiro rejected the request")
                    response.raise_for_status()
                    raw = bytearray()
                    async for chunk in response.aiter_bytes():
                        if len(raw) + len(chunk) > MAX_RESPONSE_BYTES:
                            raise InvalidProposal("xKiro exceeded the response size limit")
                        raw.extend(chunk)
            except httpx.TimeoutException:
                raise TimeoutError from None
        try:
            result = json.loads(raw)
        except (ValueError, RecursionError):
            raise InvalidProposal("xKiro returned malformed JSON") from None
        text = _output_text(result, model)
        if api_key in text:
            raise InvalidProposal("xKiro did not return a usable proposal")
        return text

    return complete
