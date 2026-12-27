"""Simulated provider regressions. Human review cases are recorded separately in teaching.json."""
import asyncio
import json
from pathlib import Path

import pytest
from pydantic import ValidationError

from backend.contracts import Request
from backend.generation import InvalidProposal, structured_provider
from backend.wonderverse.prompts import HINT, MOVES, requested_move

CASES = json.loads((Path(__file__).parents[1] / "web-frontend/tests/teaching.json").read_text(encoding="utf8"))
TUTORING = json.loads((Path(__file__).parents[1] / "web-frontend/tests/tutoring.json").read_text(encoding="utf8"))


def lesson(answer):
    return dict(key="example", title="Example", type="overview", config=dict(introduction=answer,
        sections=[dict(heading="Example", body="Compare the two observations.", example="Change one input.")]))


@pytest.mark.parametrize("question,selected,expected", CASES["intent"])
def test_literal_or_selected(question, selected, expected):
    assert requested_move(question, selected) == expected


@pytest.mark.parametrize("text", CASES["hintRequests"] + CASES["ordinaryRequests"])
def test_hint_request_or_subject_vocabulary(text):
    assert bool(HINT.search(text)) == (text in CASES["hintRequests"])


@pytest.mark.parametrize("payload", TUTORING["invalid"])
def test_invalid_tutoring_request(payload):
    with pytest.raises(ValidationError):
        Request.model_validate(payload)


@pytest.mark.parametrize("payload", TUTORING["legacy"] + TUTORING["valid"])
def test_tutoring_contract(payload):
    from backend.wonderverse.prompts import PREFERENCES, STRATEGIES
    called = []

    async def complete(instructions, body, schema):
        called.append(body)
        if method := payload.get("strategy"):
            assert STRATEGIES[method] in instructions
        if HINT.search(payload["prompt"]):
            assert "guide" not in body and "one useful hint" in instructions
        else:
            assert body == payload
            for key, choices in PREFERENCES.items():
                if value := payload.get("guide", {}).get(key):
                    assert choices[value] in instructions
        return json.dumps(lesson("Which colors does the red lamp supply?"))

    world = asyncio.run(structured_provider(complete)(Request.model_validate(payload)))
    assert len(called) == len(world.modules) == 1


def test_retry_rejects_verbatim_repetition_without_generating_again():
    calls = []

    async def complete(instructions, body, schema):
        calls.append(body)
        return json.dumps(lesson(body["context"]))

    with pytest.raises(InvalidProposal):
        payload = next(case for case in TUTORING["valid"] if case.get("strategy") == "contrast")
        asyncio.run(structured_provider(complete)(Request.model_validate(payload)))
    assert len(calls) == 1


@pytest.mark.parametrize("question,answer", CASES["blocked"] + CASES["allowed"])
def test_generated_answer(question, answer):
    async def complete(instructions, body, schema):
        assert body == dict(prompt=question, path="quick", activity="overview")
        if "pipes" in question:
            assert MOVES["through"] in instructions
        if "hint only" in question:
            assert "one useful hint" in instructions and "answer the question directly" not in instructions
        return json.dumps(lesson(answer))

    run = structured_provider(complete)
    request = Request(prompt=question, path="quick", activity="overview")
    if [question, answer] in CASES["blocked"]:
        with pytest.raises(InvalidProposal):
            asyncio.run(run(request))
    else:
        assert asyncio.run(run(request)).modules[0].config.introduction == answer


@pytest.mark.parametrize("options", CASES["badOptions"])
def test_ambiguous_or_filler_choices(options):
    async def complete(*_):
        return json.dumps(dict(key="review", title="Review", type="quiz", config=dict(questions=[
            dict(prompt="Choose one", options=options, answer=0, explanation="Consider the example."),
            dict(prompt="What is twice two?", options=["2", "4"], answer=1, explanation="Add two and two.")])))

    with pytest.raises(InvalidProposal):
        asyncio.run(structured_provider(complete)(Request(prompt="Review", path="quick", activity="quiz")))


@pytest.mark.parametrize("length", ["brief", "standard", "detailed"])
def test_bounded_length_and_literal_prompt(length):
    async def complete(instructions, body, schema):
        assert body["guide"]["length"] == length
        assert MOVES["through"] not in instructions
        assert "physical process literally" in instructions and "Correct a false premise" in instructions
        assert "Never invent citations" in instructions and "scenery" not in instructions
        assert "Preferred depth: " + length in instructions
        return json.dumps(lesson("Blue glass transmits some wavelengths more strongly than others."))
    request = Request(prompt="Why does light pass through blue glass?", activity="overview", path="quick",
                      guide=dict(style="coach", humor=False, length=length))
    asyncio.run(structured_provider(complete)(request))


@pytest.mark.parametrize("selection,expected", [({}, "through"), ({"move": None}, None), ({"move": "reverse"}, "reverse")])
def test_method_selection_at_api(selection, expected):
    from fastapi.testclient import TestClient
    from backend.main import create_app
    calls = []

    async def complete(instructions, body, schema):
        calls.append([key for key, value in MOVES.items() if value in instructions])
        return json.dumps(lesson("A network carries information between devices."))

    with TestClient(create_app(complete=complete)) as api:
        response = api.post("/api/v1/worlds/generate", json={
            "prompt": "Could you explain computer networks through water pipes?",
            "path": "quick", "activity": "overview", **selection})
    assert response.status_code == 200
    assert calls == [[expected] if expected else []]


def test_short_beats_detailed_and_hint_checks_all_fields():
    async def complete(instructions, body, schema):
        assert "guide" not in body and "Preferred depth" not in instructions
        result = lesson("Which operation would reverse addition?")
        if "hint" in body["prompt"]:
            result["config"]["sections"][0]["example"] = "The final answer is 42."
        return json.dumps(result)

    run = structured_provider(complete)
    guide = dict(style="direct", humor=False, length="detailed")
    asyncio.run(run(Request(prompt="Ask one question in one sentence.", activity="overview", guide=guide)))
    with pytest.raises(InvalidProposal):
        asyncio.run(run(Request(prompt="Just a hint", activity="overview", guide=guide)))


def test_second_hint_uses_only_selected_problem_and_clue():
    prompt = "Another hint please. I tried multiplying both sides."
    excerpt = "3x + 5 = 20. First hint: Which operation came last?"

    async def complete(instructions, body, schema):
        assert body == dict(prompt=prompt, path="quick", activity="overview", context=excerpt)
        assert MOVES["reverse"] not in instructions
        assert "one useful hint" in instructions and "without repeating" in instructions
        assert "first point of confusion" in instructions
        return json.dumps(lesson("You can change both sides, but what would undo the added 5?"))

    request = Request(prompt=prompt, path="quick", activity="overview", context=excerpt,
                      guide=dict(style="rival", humor=True, length="detailed"), move="reverse")
    asyncio.run(structured_provider(complete)(request))
