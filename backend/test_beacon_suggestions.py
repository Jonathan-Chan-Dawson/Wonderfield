"""No live credentials, network access or local user saves."""
import asyncio
import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from backend import main
from backend.generation import ProviderQuotaExhausted

URL = "/api/v1/beacons/suggestions"
DATA = json.loads((Path(__file__).parents[1] / "web-frontend/tests/beaconSuggestions.json").read_text())
BASE = dict(topic="Dinosaurs", title="The asteroid impact", completed=True, kind="regular")


def test_context_lens_and_response():
    calls = []

    async def complete(instructions, body, schema):
        calls.append((instructions, body, schema))
        return json.dumps(DATA["poetry" if body["topic"] == "Poetry" else "impact" if body["completed"] else "intro"])

    with TestClient(main.create_app(complete=complete)) as client:
        for data, expected in [
            (dict(BASE, title="Dinosaur fossils", completed=False), "intro"),
            (BASE, "impact"), (dict(BASE, kind="abandoned"), "impact"),
            (dict(BASE, title="The sonnet", topic="Poetry"), "poetry"),
        ]:
            result = client.post(URL, json=data)
            assert result.status_code == 200 and result.json() == DATA[expected]
            assert result.headers[main.SOURCE_HEADER] == "provider"
            assert result.headers["cache-control"] == "no-store"
            instructions, body, schema = calls[-1]
            assert body == dict(path="quick", topic=data["topic"], title=data["title"], completed=data["completed"])
            assert set(schema["required"]) == {"investigate", "expand", "challenge"}
            assert schema["additionalProperties"] is False
        assert len(calls) == 4
        assert "no prior study" in calls[0][0] and "completed activity" in calls[1][0]
        assert calls[1][0] != calls[2][0] and "unexplained observation" in calls[2][0]


def test_invalid_requests_and_untrusted_completions():
    replies = []

    async def complete(*_args):
        return replies.pop()

    with TestClient(main.create_app(complete=complete)) as client:
        for extra in [dict(notes="private"), dict(kind="story"), dict(title="x" * 81),
                      dict(completed=1), dict(topic="<script>"), dict(title="")]:
            assert client.post(URL, json=dict(BASE, **extra)).status_code == 422
        valid = DATA["impact"]
        rejected = [dict(valid, challenge=q) for q in DATA["reject"]]
        rejected.extend([DATA["poetry"], dict(valid, extra="lore"), {}, dict(valid, challenge=valid["expand"]),
                         dict(valid, challenge="Why " + "a" * 140 + "?"), dict(valid, expand=42)])
        for raw in ["bad JSON", " " * 4200 + json.dumps(valid), *map(json.dumps, rejected)]:
            replies.append(raw)
            response = client.post(URL, json=BASE)
            assert response.status_code == 502 and response.headers[main.ERROR_HEADER] == "invalid"
            assert not replies and "private" not in response.text


def test_failures_and_shared_quota(monkeypatch):
    monkeypatch.setenv("WONDERFIELD_PROVIDER", "reviewed")
    with TestClient(main.create_app()) as client:
        assert client.post(URL, json=BASE).status_code == 503

    async def timeout(*_args):
        await asyncio.sleep(1)

    with TestClient(main.create_app(complete=timeout, provider_timeout=0.01)) as client:
        assert client.post(URL, json=BASE).status_code == 504

    calls = []

    async def complete(*_args):
        calls.append(1)
        raise ProviderQuotaExhausted("private provider response")

    monkeypatch.setenv("WONDERFIELD_PROVIDER", "xkiro")
    monkeypatch.setenv("XKIRO_API_KEY", "test-only")
    monkeypatch.setattr(main, "xkiro_completion", lambda *a, **kw: complete)
    with TestClient(main.create_app(), base_url="http://localhost:8000", client=("127.0.0.1", 1234)) as client:
        assert client.post(URL, json=BASE, headers={"origin": "https://example.test"}).status_code == 403
        for _ in range(3):
            result = client.post(URL, json=BASE)
            assert result.status_code == 503 and result.headers[main.ERROR_HEADER] == "quota"
            assert "private" not in result.text
        assert client.post("/api/v1/worlds/generate", json={"prompt": "Why?", "path": "quick"}).status_code == 429
        assert len(calls) == 3
