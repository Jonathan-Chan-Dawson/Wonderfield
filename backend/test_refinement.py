"""Exercise the actual v1 boundary with an injected, local completion."""
import json
from pathlib import Path

from fastapi.testclient import TestClient

from backend.main import SOURCE_HEADER, create_app


def test_refine_only_the_selected_text():
    data = json.loads((Path(__file__).parents[1] / "web-frontend/tests/refinement.json").read_text(encoding="utf8"))
    edit = data["refine"]
    original = edit["section"]
    answer = "Earth moves sideways as the Sun pulls it inward."
    sent = []

    async def complete(instructions, body, schema):
        assert "fewer characters" in instructions
        assert list(schema["properties"]) == ["replacement"]
        sent.append(body)
        return json.dumps({"replacement": answer})

    with TestClient(create_app(complete=complete)) as client:
        path = "/api/v1/worlds/generate"
        response = client.post(path, json=data)
        assert response.status_code == 200
        assert response.headers[SOURCE_HEADER] == "provider"
        assert sent == [dict(path="quick", prompt=data["prompt"], heading=original["heading"],
                             field="example", text=original["example"])]
        module, = response.json()["modules"]
        assert module["key"] == edit["requestId"] and module["title"] == edit["target"]
        assert module["config"]["sections"] == [{**original, "example": answer}]
        for bad in ({"activity": "quiz"}, {"wonderverse": True}, {"refine": {**edit, "revision": -1}},
                    {"refine": {**edit, "note": "private"}}, {"refine": {**edit, "field": "solution"}}):
            assert client.post(path, json={**data, **bad}).status_code == 422
        assert len(sent) == 1
        for answer in (original["example"], original["body"], "<script>bad</script>", "x" * 120):
            assert client.post(path, json=data).status_code == 502
