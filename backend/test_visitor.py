"""Exercise the same-origin Vercel entry with simulated, per-request keys."""
import asyncio
import importlib.util
import json
from pathlib import Path

import httpx
from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("wf_visitor", ROOT / "web-frontend/api/visitor.py")
visitor = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(visitor)
HOST = "https://preview.example"
URL = "/api/visitor?op=suggest"
BODY = dict(kind="abandoned", topic="Dinosaurs", title="Asteroid impact", completed=True)
RESULT = json.loads((ROOT / "web-frontend/tests/beaconSuggestions.json").read_text())["impact"]


def test_session_boundary(monkeypatch):
    def unexpected(*args):
        raise AssertionError("unexpected provider access")

    monkeypatch.setattr(visitor, "xkiro_completion", unexpected)
    with TestClient(visitor.app, base_url=HOST) as client:
        assert client.get("/api/visitor?op=health").json() == {"visitor": "xkiro", "version": 1}
        assert "Guide" in client.get("/api/visitor?op=schema").json()["components"]["schemas"]
        assert client.post(URL, headers={"origin": HOST}, json=BODY).status_code == 401
        headers = {"origin": "https://other.example", "authorization": "Bearer test-only"}
        assert client.post(URL, headers=headers, json=BODY).status_code == 403
        assert client.post("/api/visitor?op=other", headers=headers, json=BODY).status_code == 405


def test_request_isolation_and_error_redaction(monkeypatch):
    observed = []

    def provider(key):
        async def completion(instructions, body, schema):
            await asyncio.sleep(0.01)
            observed.append((body.get("title"), key))
            if key == "test-reject":
                raise RuntimeError(key)
            return json.dumps(RESULT)
        return completion

    monkeypatch.setattr(visitor, "xkiro_completion", provider)

    async def exercise():
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=visitor.app), base_url=HOST) as client:
            async def send(i):
                headers = {"origin": HOST, "authorization": "Bearer test-" + i}
                return await client.post(URL, headers=headers, json=dict(BODY, title="Impact " + i))
            one, two, error = await asyncio.gather(*(send(i) for i in ("first", "other", "reject")))
            assert one.json() == two.json() == RESULT
            assert one.headers["X-Wonderfield-Source"] == "provider"
            assert one.headers["cache-control"] == "no-store"
            assert error.status_code == 502 and "test-reject" not in error.text
            assert sorted(observed) == [("Impact " + i, "test-" + i) for i in ("first", "other", "reject")]
            r = await client.post("/api/visitor?op=generate", headers={
                "origin": HOST, "authorization": "Bearer test-reject"
            }, json={"prompt": "Tell me about orbits", "path": "quick"})
            assert r.status_code == 502 and "test-reject" not in r.text
            assert len(observed) == 4
    asyncio.run(exercise())
