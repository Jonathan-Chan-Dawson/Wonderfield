"""OpenAI Responses adapter for the server-side completion interface."""
import json
from collections.abc import Mapping

import httpx

from .generation import Completion, IncompleteProposal, InvalidProposal, ProviderBusy, ProviderConfigurationError

RESPONSES_URL = "https://api.openai.com/v1/responses"
DEFAULT_MODEL = "gpt-5.4-mini"
SUPPORTED_SCHEMA_KEYS = {
    "type", "$ref", "enum", "pattern", "minItems", "maxItems", "minimum", "maximum",
}


def _strict_schema(schema: Mapping) -> dict:
    # The contract uses discriminated oneOf branches that are mutually exclusive.
    # OpenAI accepts nested anyOf and requires even nullable properties to be present.
    result = {key: value for key, value in schema.items() if key in SUPPORTED_SCHEMA_KEYS}
    if "const" in schema:
        result["enum"] = [schema["const"]]
    if "$defs" in schema:
        result["$defs"] = {key: _strict_schema(value) for key, value in schema["$defs"].items()}
    if "properties" in schema:
        properties = schema["properties"]
        result["properties"] = {key: _strict_schema(value) for key, value in properties.items()}
        result["required"] = list(properties)
        result["additionalProperties"] = False
    if "items" in schema:
        result["items"] = _strict_schema(schema["items"])
    union = schema.get("anyOf") or schema.get("oneOf")
    if union:
        result["anyOf"] = [_strict_schema(branch) for branch in union]
    return result


def _output_text(result: dict) -> str:
    if result.get("status") == "incomplete" and (result.get("incomplete_details") or {}).get("reason") == "max_output_tokens":
        raise IncompleteProposal
    if result.get("status") != "completed":
        raise InvalidProposal("OpenAI did not complete the proposal")
    messages = [
        item for item in result.get("output", [])
        if item.get("type") == "message" and item.get("role") == "assistant"
    ]
    if len(messages) == 1 and messages[0].get("status") == "completed":
        content = messages[0].get("content", [])
        if len(content) == 1 and content[0].get("type") == "output_text":
            text = content[0].get("text")
            if isinstance(text, str) and text.strip():
                return text
    raise InvalidProposal("Expected one structured proposal")


def openai_completion(
    api_key: str, *, model: str = DEFAULT_MODEL, transport: httpx.AsyncBaseTransport | None = None,
) -> Completion:
    """Build an isolated completion client with no tools, retries, or stored response."""
    async def complete(instructions: str, body: dict, schema: dict) -> str:
        payload = {
            "model": model,
            "instructions": instructions,
            "input": json.dumps(body, ensure_ascii=False),
            "store": False,
            "tools": [],
            "max_output_tokens": 2500 if body["path"] == "quick" else 4500,
            "text": {
                "format": {
                    "type": "json_schema",
                    "name": "wonderfield_world",
                    "strict": True,
                    "schema": _strict_schema(schema),
                },
            },
        }
        # Live generation is infrequent and limited to one request at a time.
        async with httpx.AsyncClient(transport=transport, trust_env=False, timeout=httpx.Timeout(40, connect=5)) as client:
            try:
                response = await client.post(
                    RESPONSES_URL, headers={"Authorization": f"Bearer {api_key}"}, json=payload,
                )
            except httpx.TimeoutException:
                raise TimeoutError from None
            if response.status_code == 429:
                raise ProviderBusy
            if response.status_code in {401, 403, 404}:
                raise ProviderConfigurationError
            response.raise_for_status()
        return _output_text(response.json())

    return complete
