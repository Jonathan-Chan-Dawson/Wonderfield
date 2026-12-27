import asyncio
import json
import threading

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from backend.contracts import Overview, Request, World
from backend.generation import SAMPLE, generate
from backend.main import ERROR_HEADER, SOURCE_HEADER, app, create_app

PATH = "/api/v1/worlds/generate"
MINIMAX_PROMPT = "Teach me minimax in Python"
TIE_PROMPT = "Use a space station to teach minimax. Start with [8, 2] vs [4, 6]. Change only the second outlet and make a tie."


def _world(prompt=MINIMAX_PROMPT, path="quick"):
    return generate(Request(prompt=prompt, path=path)).model_dump()


def _fake(data):
    async def complete(_instructions, _body, _schema):
        return json.dumps(data)
    return complete


def test_demo():
    sample = json.loads(SAMPLE.read_text(encoding="utf-8"))
    Overview.model_validate_json(SAMPLE.with_name("bonus.json").read_bytes())
    with TestClient(app) as client:
        assert client.get("/health").json() == {"status": "ok", "mode": "demo"}
        assert set(client.get("/api/v1/module-types").json()) == {"overview", "quiz", "flashcards", "minimax"}
        for prompt in (" ", "x" * 601, "Other"):
            assert client.post(PATH, json={"prompt": prompt}).status_code == 422
        for prompt in ("Python", "variables"):
            response = client.post(PATH, json={"prompt": prompt}, headers={"Origin": "http://127.0.0.1:5173"})
            assert response.json() == sample
            assert response.headers[SOURCE_HEADER] == "reviewed"
            assert response.headers["Access-Control-Expose-Headers"] == f"{SOURCE_HEADER}, {ERROR_HEADER}"
            assert response.headers["Cache-Control"] == "no-store"


def test_reviewed_quick_path_keeps_its_order_scores_and_edges():
    with TestClient(app) as client:
        response = client.post(PATH, json={"prompt": "Python", "activity": "flashcards", "path": "quick"})
        assert response.status_code == 502 and response.headers[ERROR_HEADER] == "setup"
        quick = client.post(PATH, json={"prompt": MINIMAX_PROMPT, "path": "quick"}).json()
        assert [module["key"] for module in quick["modules"]] == ["root", "lab", "final"]
        assert quick["modules"][1]["config"]["scores"] == [8, 2, 4, 6]
        assert quick["connections"] == [
            {"source": "root", "target": "lab", "relationship": "practice"},
            {"source": "lab", "target": "final", "relationship": "practice"},
        ]
        full = client.post(PATH, json={"prompt": MINIMAX_PROMPT, "path": "full"}).json()
        assert full == json.loads(SAMPLE.with_name("minimax.json").read_bytes())


@pytest.mark.parametrize("field,value", [("type", "script"), ("key", "words"), ("config", {})])
def test_invalid_module(field, value):
    data = json.loads(SAMPLE.read_bytes())
    data["modules"][0][field] = value
    with pytest.raises(ValidationError):
        World.model_validate(data)


def test_invalid_edge_and_answer():
    data = json.loads(SAMPLE.read_bytes())
    data["connections"][0]["target"] = "missing"
    data["modules"][-1]["config"]["questions"][0]["answer"] = 8
    with pytest.raises(ValidationError) as raised:
        World.model_validate(data)
    assert any("valid answer index" in error["msg"] for error in raised.value.errors())
    data["modules"][-1]["config"]["questions"][0]["answer"] = 1
    with pytest.raises(ValidationError, match="Invalid connection"):
        World.model_validate(data)


def test_injected_completion_receives_separate_instructions_input_and_schema():
    data = _world()
    data["title"] = "Space station tie"
    data["modules"][1]["config"]["scores"] = [8, 4, 4, 6]

    async def complete(instructions, body, schema):
        assert "3 connected" in instructions
        assert TIE_PROMPT not in instructions
        assert body == {"prompt": TIE_PROMPT, "path": "quick"}
        assert "modules" in schema["properties"]
        return json.dumps(data)

    with TestClient(create_app(complete=complete)) as client:
        assert client.get("/health").json()["mode"] == "provider"
        response = client.post(PATH, json={"prompt": TIE_PROMPT, "path": "quick"})
        assert response.status_code == 200
        assert response.headers[SOURCE_HEADER] == "provider"
        assert response.json()["modules"][1]["config"]["scores"] == [8, 4, 4, 6]


@pytest.mark.parametrize("scores", [[8, 5, 4, 6], [7, 4, 4, 6], [100]])
def test_rejects_untied_altered_and_invalid_tie_proposals(scores):
    data = _world()
    data["title"] = "Space station tie"
    data["modules"][1]["config"]["scores"] = scores
    with TestClient(create_app(complete=_fake(data))) as client:
        response = client.post(PATH, json={"prompt": TIE_PROMPT, "path": "quick"})
        assert response.status_code == 502
        assert response.json()["detail"] == "The expedition could not be verified. Try again with one focused question."
        assert SOURCE_HEADER not in response.headers


def test_rejects_false_tie_promise_in_a_lab_title():
    data = _world()
    data["modules"][1]["title"] = "The branches tie"
    with TestClient(create_app(complete=_fake(data))) as client:
        assert client.post(PATH, json={"prompt": MINIMAX_PROMPT, "path": "quick"}).status_code == 502


def test_provider_supports_non_minimax_and_rejects_disconnected_or_locked_routes():
    data = _world("Python", "full")
    with TestClient(create_app(complete=_fake(data))) as client:
        response = client.post(PATH, json={"prompt": "Explain Python variables", "path": "full"})
        assert response.status_code == 200
        assert response.json() == json.loads(SAMPLE.read_bytes())
        assert response.headers[SOURCE_HEADER] == "provider"
        data["connections"].append({"source": "flow", "target": "intro", "relationship": "prerequisite"})
        assert client.post(PATH, json={"prompt": "Python"}).status_code == 502
        data["connections"].clear()
        assert client.post(PATH, json={"prompt": "Python"}).status_code == 502


@pytest.mark.parametrize("issue", ["repeated_edge", "repeated_title", "repeated_question", "one_question", "answer_only"])
def test_provider_rejects_redundant_or_incomplete_learning_stops(issue):
    data = _world()
    questions = data["modules"][-1]["config"]["questions"]
    if issue == "repeated_edge":
        data["connections"].append({**data["connections"][0], "relationship": "related"})
    elif issue == "repeated_title":
        data["modules"][-1]["title"] = data["modules"][0]["title"].upper()
    elif issue == "repeated_question":
        questions[1]["prompt"] = questions[0]["prompt"]
    elif issue == "one_question":
        questions.pop()
    elif issue == "answer_only":
        questions[0]["explanation"] = questions[0]["options"][questions[0]["answer"]]
    with TestClient(create_app(complete=_fake(data))) as client:
        response = client.post(PATH, json={"prompt": MINIMAX_PROMPT, "path": "quick"})
        assert response.status_code == 502
        assert SOURCE_HEADER not in response.headers


def test_malformed_unavailable_and_timeout_errors_are_safe_and_cancel_the_wait():
    async def malformed(_instructions, _body, _schema):
        return "{secret: invalid"

    async def unavailable(_instructions, _body, _schema):
        raise RuntimeError("upstream secret")

    cancelled = threading.Event()

    async def slow(_instructions, _body, _schema):
        try:
            await asyncio.sleep(30)
        finally:
            cancelled.set()

    for completion, status in [(malformed, 502), (unavailable, 502), (slow, 504)]:
        with TestClient(create_app(complete=completion, provider_timeout=0.02)) as client:
            response = client.post(PATH, json={"prompt": MINIMAX_PROMPT, "path": "quick"})
            assert response.status_code == status
            assert "secret" not in response.text
            assert SOURCE_HEADER not in response.headers
    assert cancelled.is_set()

@pytest.mark.parametrize(("style", "phrase"), [("coach", "prediction"), ("direct", "concise answer"),
                                            ("rival", "harder example"), ("clumsy", "immediately correct")])
def test_teaching_preferences_are_bounded(style, phrase):
    async def complete(instructions, body, schema):
        assert phrase in instructions and "warm and concise" in instructions
        assert "Teach only the requested subject" in instructions
        assert "playful rival" not in instructions and "gentle joke" not in instructions
        assert body["guide"] == {"style": style, "humor": True}
        return json.dumps(_world())

    with TestClient(create_app(complete=complete)) as client:
        payload = {"prompt": "learn minimax", "path": "quick", "guide": {"style": style, "humor": True}}
        assert client.post(PATH, json=payload).status_code == 200
        payload["guide"]["style"] = "untrusted instructions"
        assert client.post(PATH, json=payload).status_code == 422
