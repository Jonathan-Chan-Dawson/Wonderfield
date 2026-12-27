import json

import httpx
import pytest
from fastapi.testclient import TestClient

from backend import main
from backend.xkiro_provider import MAX_RESPONSE_BYTES, xkiro_completion

PATH = "/api/v1/worlds/generate"
MODEL = "qwen/qwen3.7-max:free"
TOKEN = "fixture-credential"


def _overview(key, title, introduction, body, example):
    return {
        "key": key, "title": title, "type": "overview",
        "config": {"introduction": introduction, "sections": [{"heading": title, "body": body, "example": example}]},
    }


def _question(prompt, options, explanation):
    return {"prompt": prompt, "options": options, "answer": 1, "explanation": explanation}


def _world(title, objective, modules, cards, questions):
    modules += [
        {"key": "recall", "title": "Recall the terms", "type": "flashcards", "config": {"cards": [
            {"front": front, "back": back} for front, back in cards
        ]}},
        {"key": "apply", "title": "Try a different example", "type": "quiz", "config": {"questions": questions}},
    ]
    return {
        "title": title, "description": "Work through examples and test the idea in a new case.",
        "objective": objective, "difficulty": "beginner", "modules": modules,
        "connections": [
            {"source": previous["key"], "target": current["key"], "relationship": "practice"}
            for previous, current in zip(modules, modules[1:])
        ],
    }


def _basalt_world():
    return _world(
        "How basalt columns form", "Use cooling and contraction to explain basalt columns.",
        [_overview("cool", "Cooling lava cracks", "A fresh lava flow cools from its exposed surfaces.",
                   "As the lava solidifies and cools, it contracts. Stress builds until the rock cracks.",
                   "Cooling from the top of a level flow can produce columns that grow downward.")],
        [("Contraction", "A material shrinks as it cools."), ("Joint", "A crack where rock on either side has not shifted much.")],
        [_question("Rock cools inward from a vertical wall. How might the columns extend?", ["Vertically", "Horizontally"],
                   "Columns commonly grow perpendicular to the cooling surface, which is vertical here."),
         _question("What produced the cracks in a cooling basalt flow?", ["Expansion from boiling", "Contraction during cooling"],
                   "Contraction creates tensile stress. Once the stress exceeds the strength of the rock, joints form.")],
    )


def _cost_world():
    return _world(
        "What your choice costs", "Identify the next-best alternative you give up when you choose.",
        [_overview("choice", "Name your options", "Every choice rules out some alternative uses of your resources.",
                   "Start with options you could actually take.", "In a free hour you can read, take a walk, or cook dinner."),
         _overview("rank", "Pick the runner-up", "Rank the options by how much you value them.",
                   "Opportunity cost is the value of the next-best option you give up.",
                   "If you prefer reading to walking and walking to cooking, reading costs you the value of the walk."),
         _overview("time", "Include your time", "Choosing a free activity can still have an opportunity cost.",
                   "Compare other ways you could spend the same time, even when the money price is zero.",
                   "A free concert might mean giving up the value of practicing a language that evening.")],
        [("Opportunity cost", "The value of the next-best alternative you give up."),
         ("Feasible option", "An alternative you could actually choose with your resources.")],
        [_question("You choose a game over a swim and rank swimming above reading. What is your opportunity cost?",
                   ["The value of swimming plus reading", "The value of swimming"],
                   "Swimming is your next-best alternative, so you do not also count reading."),
         _question("Does attending a free concert have an opportunity cost?", ["Never", "It can"],
                   "Even if the ticket costs nothing, your time could be used for the next-best alternative.")],
    )


@pytest.fixture
def install_xkiro(monkeypatch):
    monkeypatch.setenv("WONDERFIELD_PROVIDER", "xkiro")
    monkeypatch.setenv("XKIRO_API_KEY", TOKEN)
    monkeypatch.delenv("XKIRO_MODEL", raising=False)
    monkeypatch.delenv("KIRO_API_KEY", raising=False)
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)

    def install(handler):
        def connect(key, *, model):
            return xkiro_completion(key, model=model, transport=httpx.MockTransport(handler))

        monkeypatch.setattr(main, "xkiro_completion", connect)

    return install


def _client():
    return TestClient(main.create_app(), client=("127.0.0.1", 45000), base_url="http://localhost:8000")


def _response(content, *, finish_reason="stop", model=MODEL, **message_fields):
    return httpx.Response(200, json={"model": model, "choices": [{
        "index": 0,
        "finish_reason": finish_reason,
        "message": {"role": "assistant", "content": content, **message_fields},
    }]})


@pytest.mark.parametrize("prompt,path,make_world", [
    ("Why do basalt lava flows form columns?", "quick", _basalt_world),
    ("Teach me opportunity cost with an example about leisure time.", "full", _cost_world),
])
def test_xkiro_returns_validated_worlds_on_unfamiliar_topics(install_xkiro, prompt, path, make_world):
    world = make_world()
    draft = {"prompt": prompt, "path": path, "guide": {"style": "coach", "humor": False}}
    calls = []

    def upstream(request):
        calls.append(request)
        assert request.method == "POST"
        assert str(request.url) == "https://api.xkiro.com/v1/chat/completions"
        assert request.headers["Authorization"] == f"Bearer {TOKEN}"
        assert TOKEN.encode() not in request.content
        payload = json.loads(request.content)
        assert payload["model"] == MODEL and payload["stream"] is False
        assert payload["max_tokens"] == (3000 if path == "quick" else 5000)
        assert payload["reasoning_effort"] == "none"
        assert payload["response_format"] == {"type": "json_object"}
        assert not {"tools", "web_search", "fallback", "models"} & payload.keys()
        instructions, learner = payload["messages"]
        assert instructions["role"] == "system" and prompt not in instructions["content"]
        assert "apply the idea to a different example" in instructions["content"]
        assert "Invite a prediction" in instructions["content"] and "Avoid jokes" in instructions["content"]
        schema = json.loads(instructions["content"].split("\n\nJSON schema:\n")[1])
        assert "modules" in schema["properties"]
        assert learner["role"] == "user" and json.loads(learner["content"]) == draft
        text = json.dumps(world)
        return _response(f"```json\n{text}\n```" if path == "quick" else text, reasoning_content="private provider reasoning")

    install_xkiro(upstream)
    with _client() as client:
        assert client.get("/health").json() == {"status": "ok", "mode": "provider", "provider": "xkiro"}
        denied = client.post(PATH, json=draft, headers={"Origin": "https://example.test"})
        assert denied.status_code == 403 and not calls
        response = client.post(PATH, json=draft, headers={"Origin": "http://localhost:5173"})
        assert response.status_code == 200 and response.headers[main.SOURCE_HEADER] == "provider"
        assert response.json() == world
    assert len(calls) == 1


@pytest.mark.parametrize("failure,status,code,detail", [
    ("auth", 502, "setup", "XKIRO_API_KEY"),
    ("rate", 503, "busy", "Try again later"),
    ("free_quota", 503, "quota", "free allowance is used up"),
    ("invalid_json", 502, "invalid", "could not be verified"),
    ("invalid_world", 502, "invalid", "could not be verified"),
    ("truncated", 502, "incomplete", "Try the Quick path"),
    ("timeout", 504, "busy", "Generation took too long"),
    ("different_model", 502, "invalid", "could not be verified"),
    ("tool_call", 502, "invalid", "could not be verified"),
    ("oversized", 502, "invalid", "could not be verified"),
])
def test_xkiro_failures_are_safe_and_never_fall_back(install_xkiro, failure, status, code, detail):
    calls = []

    def upstream(request):
        calls.append(request)
        if failure == "auth":
            return httpx.Response(401, text=f"private upstream detail {TOKEN}")
        if failure == "rate":
            return httpx.Response(429)
        if failure == "free_quota":
            return httpx.Response(429, headers={"X-Error-Code": "free_token_quota_exceeded"})
        if failure == "invalid_json":
            return httpx.Response(200, text="private upstream detail")
        if failure == "invalid_world":
            return _response('{"summary":"private upstream detail"}')
        if failure == "truncated":
            return _response("{", finish_reason="length")
        if failure == "timeout":
            raise httpx.ReadTimeout("private upstream detail", request=request)
        if failure == "different_model":
            return _response(json.dumps(_basalt_world()), model="different-model")
        if failure == "tool_call":
            return _response(json.dumps(_basalt_world()), tool_calls=[{"id": "private upstream detail"}])
        return httpx.Response(200, content=b"x" * (MAX_RESPONSE_BYTES + 1))

    install_xkiro(upstream)
    with _client() as client:
        response = client.post(PATH, json={"prompt": "Why do basalt flows form columns?", "path": "quick"},
                               headers={"Origin": "http://localhost:5173"})
        assert response.status_code == status and detail in response.json()["detail"]
        assert main.SOURCE_HEADER not in response.headers
        assert response.headers[main.ERROR_HEADER] == code
        assert main.ERROR_HEADER in response.headers["Access-Control-Expose-Headers"]
        assert "private upstream detail" not in response.text and TOKEN not in response.text
    assert len(calls) == 1


def test_xkiro_requires_key_and_uses_an_explicit_model_override(install_xkiro, monkeypatch):
    monkeypatch.setenv("XKIRO_API_KEY", "")
    with pytest.raises(RuntimeError, match="Set XKIRO_API_KEY"):
        main.create_app()

    monkeypatch.setenv("XKIRO_API_KEY", TOKEN)
    monkeypatch.setenv("XKIRO_MODEL", "qwen/example-model:free")

    def upstream(request):
        assert json.loads(request.content)["model"] == "qwen/example-model:free"
        return _response(json.dumps(_basalt_world()), model="qwen/example-model:free")

    install_xkiro(upstream)
    with _client() as client:
        assert client.post(PATH, json={"prompt": "Basalt columns", "path": "quick"}).status_code == 200
