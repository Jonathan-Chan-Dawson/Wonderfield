import asyncio
import json

import httpx
import pytest
from fastapi.testclient import TestClient

from backend import main
from backend.contracts import Request
from backend.generation import generate
from backend.openai_provider import DEFAULT_MODEL, openai_completion

PATH = "/api/v1/worlds/generate"
BODY = {"prompt": "Teach me minimax in Python", "path": "quick"}
LOCAL_ORIGIN = "http://localhost:5173"


def _response(content):
    return httpx.Response(200, json={
        "status": "completed",
        "output": [{"type": "message", "role": "assistant", "status": "completed", "content": [content]}],
    })


def _client(peer="127.0.0.1", host="127.0.0.1"):
    return TestClient(main.create_app(), client=(peer, 45000), base_url=f"http://{host}:8000")


@pytest.fixture
def mock_provider(monkeypatch):
    """Opt in through the production configuration and replace only its HTTP transport."""
    monkeypatch.setenv("WONDERFIELD_PROVIDER", "openai")
    monkeypatch.setenv("OPENAI_API_KEY", "transport-test-token")
    monkeypatch.delenv("OPENAI_MODEL", raising=False)
    monkeypatch.delenv("WEB_ORIGIN", raising=False)

    def install(handler):
        transport = httpx.MockTransport(handler)

        def connect(key, *, model):
            return openai_completion(key, model=model, transport=transport)

        monkeypatch.setattr(main, "openai_completion", connect)

    return install


def test_openai_request_and_response_contract(mock_provider):
    expected = generate(Request.model_validate(BODY))

    def upstream(request):
        assert request.method == "POST"
        assert str(request.url) == "https://api.openai.com/v1/responses"
        assert request.headers["Authorization"] == "Bearer transport-test-token"
        payload = json.loads(request.content)
        assert payload["model"] == DEFAULT_MODEL
        assert json.loads(payload["input"]) == BODY
        assert BODY["prompt"] not in payload["instructions"]
        assert payload["tools"] == []
        assert payload["store"] is False
        assert payload["max_output_tokens"] == 2500
        output_format = payload["text"]["format"]
        assert output_format["type"] == "json_schema"
        assert output_format["strict"] is True
        schema = output_format["schema"]
        assert schema["required"] == list(schema["properties"])
        assert schema["additionalProperties"] is False
        module = schema["properties"]["modules"]["items"]
        assert len(module["anyOf"]) == 4
        assert "discriminator" not in module and "oneOf" not in module
        card = schema["$defs"]["Card"]
        assert "explanation" in card["required"]
        assert {"type": "null"} in card["properties"]["explanation"]["anyOf"]
        return _response({"type": "output_text", "text": expected.model_dump_json()})

    mock_provider(upstream)
    with _client() as client:
        assert client.get("/health").json() == {"status": "ok", "mode": "provider", "provider": "openai"}
        result = client.post(PATH, json=BODY, headers={"Origin": LOCAL_ORIGIN})
        assert result.status_code == 200
        assert result.headers[main.SOURCE_HEADER] == "provider"
        assert result.headers["Access-Control-Allow-Origin"] == LOCAL_ORIGIN
        assert result.json() == expected.model_dump(exclude_none=True)
        assert "transport-test-token" not in result.text


@pytest.mark.parametrize("peer,host,headers", [
    ("192.0.2.55", "127.0.0.1", {}),
    ("127.0.0.1", "example.test", {}),
    ("127.0.0.1", "127.0.0.1", {"Origin": "https://example.test"}),
    ("127.0.0.1", "127.0.0.1", {"X-Forwarded-For": "127.0.0.1"}),
])
def test_live_generation_rejects_nonlocal_access(mock_provider, peer, host, headers):
    calls = []
    mock_provider(lambda request: calls.append(request) or httpx.Response(500))
    with _client(peer, host) as client:
        assert client.post(PATH, json=BODY, headers=headers).status_code == 403
    assert calls == []


def test_live_generation_enforces_rolling_rate_and_process_limit(mock_provider, monkeypatch):
    now = 0
    calls = []
    monkeypatch.setattr(main, "monotonic", lambda: now)
    mock_provider(lambda request: calls.append(request) or httpx.Response(429))
    with _client() as client:
        for _ in range(3):
            assert client.post(PATH, json=BODY).status_code == 503
        assert client.post(PATH, json=BODY).status_code == 429
        assert len(calls) == 3
        for _ in range(17):
            now += 60
            assert client.post(PATH, json=BODY).status_code == 503
        now += 60
        assert client.post(PATH, json=BODY).status_code == 429
        assert len(calls) == 20


@pytest.mark.parametrize("outcome,status", [
    ("refusal", 502), ("incomplete", 502), ("invalid_world", 502), ("timeout", 504), ("upstream_error", 502),
])
def test_openai_failures_return_safe_errors(mock_provider, outcome, status):
    def upstream(request):
        if outcome == "refusal":
            return _response({"type": "refusal", "refusal": "upstream private detail"})
        if outcome == "incomplete":
            return httpx.Response(200, json={"status": "incomplete"})
        if outcome == "invalid_world":
            return _response({"type": "output_text", "text": "{}"})
        if outcome == "timeout":
            raise httpx.ReadTimeout("upstream private detail", request=request)
        return httpx.Response(401, text="upstream private detail")

    mock_provider(upstream)
    with _client() as client:
        response = client.post(PATH, json=BODY)
        assert response.status_code == status and main.SOURCE_HEADER not in response.headers
        assert "upstream private detail" not in response.text


def test_openai_requires_explicit_opt_in_and_server_key(monkeypatch):
    monkeypatch.delenv("WONDERFIELD_PROVIDER", raising=False)
    monkeypatch.setenv("OPENAI_API_KEY", "unused-test-token")
    with _client() as client:
        assert client.get("/health").json() == {"status": "ok", "mode": "demo"}
    monkeypatch.setenv("WONDERFIELD_PROVIDER", "openai")
    monkeypatch.delenv("OPENAI_API_KEY")
    with pytest.raises(RuntimeError, match="Set OPENAI_API_KEY"):
        main.create_app()


def test_live_generation_allows_only_one_upstream_request_at_a_time(mock_provider):
    async def run():
        started = asyncio.Event()
        release = asyncio.Event()

        async def upstream(_request):
            started.set()
            await release.wait()
            return httpx.Response(429)

        mock_provider(upstream)
        transport = httpx.ASGITransport(app=main.create_app(), client=("127.0.0.1", 45000))
        async with httpx.AsyncClient(transport=transport, base_url="http://127.0.0.1:8000") as client:
            first = asyncio.create_task(client.post(PATH, json=BODY))
            try:
                await asyncio.wait_for(started.wait(), timeout=2)
                second = await asyncio.wait_for(client.post(PATH, json=BODY), timeout=2)
                assert second.status_code == 429
            finally:
                release.set()
                assert (await first).status_code == 503
            assert (await client.post(PATH, json=BODY)).status_code == 503

    asyncio.run(run())
