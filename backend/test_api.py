import json
import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError
from backend.main import app
from backend.contracts import World, Overview
from backend.generation import SAMPLE


def test_demo():
    sample = json.loads(SAMPLE.read_text(encoding="utf-8"))
    Overview.model_validate_json(SAMPLE.with_name("bonus.json").read_bytes())
    with TestClient(app) as client:
        assert client.get("/health").json()["status"] == "ok"
        assert set(client.get("/api/v1/module-types").json()) == {m["type"] for m in sample["modules"]}
        path = "/api/v1/worlds/generate"
        for prompt in (" ", "x" * 601):
            assert client.post(path, json={"prompt": prompt}).status_code == 422
        for prompt in ("Python", "Other"):
            assert client.post(path, json={"prompt": prompt}).json() == sample


@pytest.mark.parametrize("field,value", [("type", "script"), ("key", "words"), ("config", {})])
def test_invalid_module(field, value):
    data = json.loads(SAMPLE.read_bytes())
    data["modules"][0][field] = value
    with pytest.raises(ValidationError):
        World.model_validate(data)


def test_invalid_edge():
    data = json.loads(SAMPLE.read_bytes())
    data["connections"][0]["target"] = "missing"
    with pytest.raises(ValidationError):
        World.model_validate(data)
