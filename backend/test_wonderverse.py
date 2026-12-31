"""Shared fixture also runs through the Vite validator."""
import asyncio
import json
from pathlib import Path

import pytest
from pydantic import ValidationError

from backend.contracts import FocusResult, Proposal, Request, World
from backend.generation import InvalidProposal, generate, structured_provider
from backend.wonderverse.prompts import MOVES, PLANNING, discovery

fixture = Path(__file__).parents[1] / "web-frontend/tests/tides.json"


@pytest.mark.parametrize("count", [1, 2, 5])
def test_topic_groups(count):
    """One structured completion for the course. IDs and layout never come from the model."""
    settings = json.loads(fixture.with_name("course-v5.json").read_text())
    settings.update(topics=count, path="quick" if count == 1 else "full")
    request = Request(**settings)
    calls = []
    topic = dict(question="What does the delay tell us?",
                 lesson=dict(introduction="A returning echo takes time.",
                             sections=[dict(heading="Delay", body="Measure the round trip.",
                                            example="At a fixed speed, twice the delay means twice the distance.")]),
                 cards=[dict(front="Echo", back="Reflected sound"), dict(front="Delay", back="Elapsed time")],
                 questions=[dict(prompt="Which path is measured?", options=["Out only", "Round trip"], answer=1,
                                 explanation="The call must travel out and return."),
                            dict(prompt="With fixed speed, which gives a longer delay?", options=["Far", "Near"],
                                 answer=0, explanation="A longer path takes longer to travel.")])
    course = dict(title="Echoes", description="Compare recordings", objective="Explain delay", biome="wilds",
                  material="copper", topics=[dict(topic, title=f"Survey {i}") for i in range(count)])

    async def complete(instructions, body, schema):
        calls.append(body)
        assert schema["title"] == "Course" and f"exactly {count}" in instructions
        return json.dumps(course)

    provider = structured_provider(complete)
    world = asyncio.run(provider(request))
    assert len(calls) == 1 and calls[0]["topics"] == count
    assert len(world.modules) == count * 3 and len(world.connections) == count * 3 - 1
    assert world.plan.level == world.difficulty == "intermediate"
    for i, region in enumerate(world.plan.regions):
        assert region.conceptIds == [f"idea-{i}", f"cards-{i}", f"check-{i}"]
    course["topics"][0]["question"] = "<script>invalid</script>"
    with pytest.raises(ValidationError):
        asyncio.run(provider(request))
    with pytest.raises(ValidationError):
        Request(**{**settings, "topics": 6})
    with pytest.raises(ValidationError):
        Request(**{**settings, "topics": 2, "path": "quick"})


@pytest.mark.parametrize("settings", json.loads(fixture.with_name("levels.json").read_text()))
def test_teaching_scope(settings):
    async def complete(instructions, body, schema):
        assert settings["level"] in instructions and settings["goal"] == body["goal"]
        raw = generate(Request(prompt="Python", path="quick")).model_dump(exclude_none=True)
        raw["regions"] = [dict(id="r", title="Names", guidingQuestion="How?", biome="machine",
                               material="copper", conceptIds=[m["key"] for m in raw["modules"]])]
        raw["roles"] = [dict(key=m["key"], assetKey="archive") for m in raw["modules"]]
        raw["reasons"] = ["Practice" for _ in raw["connections"]]
        return json.dumps(raw)
    req = Request(prompt="Python", path="quick", wonderverse=True, **settings)
    world = asyncio.run(structured_provider(complete)(req))
    assert world.plan.level == world.difficulty == settings["level"]
    with pytest.raises(ValidationError):
        Request(prompt="Python", level="anything")


def test_roundtrip():
    data = json.loads(fixture.read_text(encoding="utf-8-sig"))
    assert World.model_validate(data).model_dump(exclude_none=True) == data


def test_builtin_lab_registry():
    data = json.loads(fixture.read_text(encoding="utf-8-sig"))
    labs = json.loads(fixture.with_name("instruments.json").read_text())
    for lab in labs["valid"]:
        data["modules"][0]["config"]["lab"] = lab
        assert World.model_validate(data).modules[0].config.lab == lab
    for lab in labs["invalid"]:
        data["modules"][0]["config"]["lab"] = lab
        with pytest.raises(ValidationError):
            World.model_validate(data)


def test_biomes_survive_both_generation_paths_and_v1_saves():
    regions = Proposal.model_json_schema()["$defs"]["Region"]["properties"]
    choices = regions["biome"]["enum"]
    assert len(choices) == 14
    assert FocusResult.model_json_schema()["properties"]["biome"]["enum"] == choices
    data = json.loads(fixture.read_text(encoding="utf-8-sig"))
    for biome in choices:
        assert biome in PLANNING and biome in discovery("overview")
        data["plan"]["regions"][0]["biome"] = biome
        assert World.model_validate(data).model_dump(exclude_none=True) == data
        result = FocusResult(module=data["modules"][0], reason="Compare", objective="Predict",
                             biome=biome, material="marble", assetKey="tower")
        assert result.proposal("Why?").regions[0].biome == biome


def test_only_unknown_cosmetic_strings_get_a_local_default():
    data = json.loads(fixture.read_text(encoding="utf-8-sig"))
    region = data["plan"]["regions"][0]
    region.update(biome="new", material="new")
    data["plan"]["landmarks"][0]["assetKey"] = "new"
    plan = World.model_validate(data).plan
    assert (plan.regions[0].biome, plan.regions[0].material, plan.landmarks[0].assetKey) == (
        "meadow", "marble", "hall",
    )
    region["biome"] = {"name": "frost"}
    with pytest.raises(ValidationError):
        World.model_validate(data)


def test_invalid_references_and_markup():
    data = json.loads(fixture.read_text(encoding="utf-8-sig"))
    data["plan"]["landmarks"][0]["activityId"] = "missing"
    with pytest.raises(ValidationError):
        World.model_validate(data)
    with pytest.raises(ValidationError):
        Request(prompt="<script>alert(1)</script>")


@pytest.mark.parametrize("move", MOVES)
def test_thinking(move):
    async def complete(instructions, body, schema):
        assert MOVES[move] in instructions and body["move"] == move
        data = generate(Request(prompt="Python", path="quick")).model_dump(exclude_none=True)
        data["regions"] = [dict(id="r", title="Python", guidingQuestion="How?", biome="frost",
                                material="copper", conceptIds=[m["key"] for m in data["modules"]])]
        data["roles"] = [dict(key=m["key"], assetKey="tower") for m in data["modules"]]
        data["reasons"] = ["Test transfer" for _ in data["connections"]]
        return json.dumps(data)
    result = asyncio.run(structured_provider(complete)(Request(prompt="Python", path="quick", move=move, wonderverse=True)))
    assert result.plan.landmarks[0].assetKey == "tower"


def test_focus_only_accepts_one_requested_activity():
    data = json.loads(fixture.read_text(encoding="utf-8-sig"))
    data = dict(module=data["modules"][0], reason="Reason", objective="Compare",
                biome="sunken", material="marble", assetKey="tower")

    async def complete(instructions, body, schema):
        assert "exactly ONE" in instructions
        return json.dumps(data)

    focus = dict(requestId="b-test", anchorId="main", revision=0, intent="expand",
                 title="Transit", topic="Moon", activity="overview")
    run = structured_provider(complete)
    result = asyncio.run(run(Request(prompt="Why?", wonderverse=True, focus=focus)))
    assert result.modules[0].key == "moon"
    assert result.plan.regions[0].biome == "sunken"
    with pytest.raises(InvalidProposal):
        asyncio.run(run(Request(prompt="Why?", wonderverse=True, focus={**focus, "activity": "quiz"})))


def test_free_beacon_question_is_independent_of_the_current_world():
    """The map keeps location, old lessons and personal history out of this request."""
    question = "Why can the Moon rise later each day?"
    focus = dict(intent="expand", anchorId="beacon", requestId="b-free", revision=0,
                 topic="Independent question", title="Follow the question alone", activity="overview")
    expected = dict(prompt=question, path="quick", wonderverse=True, focus=focus,
                    guide=dict(style="direct", humor=False, length="brief"))
    module = json.loads(fixture.read_text(encoding="utf-8-sig"))["modules"][0]
    requests = []

    async def complete(instructions, body, schema):
        requests.append(body)
        assert "independent question has no selected lesson" in instructions
        assert "Preferred depth: brief" in instructions
        return json.dumps(dict(module=module, reason="Compare rotations", objective="Explain transit times",
                               biome="cosmic", material="marble", assetKey="tower"))

    result = asyncio.run(structured_provider(complete)(Request(**expected)))
    assert requests == [expected]
    assert not result.connections
    assert result.plan.originalGoal == question
    assert [m.model_dump() for m in result.modules] == [module]

def test_invalid_guide_length_is_rejected():
    with pytest.raises(ValidationError):
        Request(prompt="Space", guide=dict(style="direct", humor=False, length="extra"))


@pytest.mark.parametrize("intent", ["ask", "expand", "standalone"])
def test_coach_gives_the_answer_before_optional_practice(intent):
    """Coach preferences cannot gate answers or add a fixed setting to a new topic."""
    question = "Why does the Moon return later each day?"
    target = dict(requestId="b-day", anchorId="sun", revision=0, intent=intent,
                  title="The Sun", topic="Space", activity="overview")
    scope = dict(activity="overview") if intent == "standalone" else dict(wonderverse=True, focus=target)
    request = Request(prompt=question, path="quick", guide={"style": "coach", "humor": False}, **scope)
    module = json.loads(fixture.read_text(encoding="utf-8-sig"))["modules"][0]

    async def complete(instructions, body, schema):
        assert "answer the question directly in the introduction" in instructions
        assert "optional follow-up after the explanation" in instructions
        assert "before explaining the answer" not in instructions
        assert "Keep characters, roleplay, rewards, missions and world lore out" in instructions
        assert "stop title provides context only" in instructions
        assert body == {"prompt": question, "path": "quick", "guide": {"style": "coach", "humor": False}, **scope}
        if intent == "standalone":
            return json.dumps(module)
        if intent == "ask":
            assert "without a required task or grade" in instructions
        return json.dumps(dict(module=module, reason="Compare rotations", objective="Explain transit times",
                               biome="cosmic", material="marble", assetKey="tower"))

    result = asyncio.run(structured_provider(complete)(request))
    assert [item.model_dump() for item in result.modules] == [module]


@pytest.mark.parametrize("beacon", [True, False])
def test_question_without_a_selected_lesson_reaches_provider_once(beacon):
    """A free question may exceed a stop title's limit. Never fill in a nearby topic."""
    question = "Why does the Moon return later each day, even though Earth keeps spinning at almost the same speed?"
    focus = dict(intent="expand", anchorId="beacon", requestId="b-free", revision=0,
                 topic="Independent question", title="Follow the question alone", activity="overview")
    scope = dict(wonderverse=True, focus=focus) if beacon else dict(activity="overview")
    expected = dict(prompt=question, path="quick", **scope)
    module = json.loads(fixture.read_text(encoding="utf-8-sig"))["modules"][0]
    requests = []

    async def complete(instructions, body, schema):
        requests.append(body)
        assert "context of the selected stop" not in instructions
        if beacon:
            assert "independent question has no selected lesson" in instructions
            return json.dumps(dict(module=module, reason="Compare rotations", objective="Explain transit times",
                                   biome="cosmic", material="marble", assetKey="tower"))
        assert schema["properties"]["type"]["const"] == "overview"
        return json.dumps(module)

    result = asyncio.run(structured_provider(complete)(Request(**expected)))
    assert requests == [expected]
    assert not result.connections
    if beacon:
        assert result.plan.originalGoal == question
        assert result.plan.regions[0].guidingQuestion == question
    else:
        assert result.plan is None
    assert [m.model_dump() for m in result.modules] == [module]


def test_standalone_has_no_plan_or_anchor_and_rejects_mixed_requests():
    data = json.loads(fixture.with_name("standalone.json").read_text(encoding="utf-8"))
    request = Request(prompt=data["prompt"], path="quick", activity="flashcards")

    async def complete(instructions, body, schema):
        assert body == {"prompt": data["prompt"], "path": "quick", "activity": "flashcards"}
        assert "exactly one flashcards" in instructions and "Teach only the requested subject" in instructions
        assert "biome" not in instructions and "map" not in schema["properties"]
        return json.dumps(data["module"])

    run = structured_provider(complete)
    world = asyncio.run(run(request))
    assert not world.connections and world.plan is None
    assert [m.model_dump() for m in world.modules] == [data["module"]]
    with pytest.raises(ValidationError):
        Request(prompt="Test", activity="quiz", wonderverse=True)
    with pytest.raises(ValidationError):
        Request(prompt="Test", activity="quiz", focus=dict(
            requestId="x", anchorId="a", revision=0, intent="ask", title="A", topic="A", activity="overview"))
    cards = data["module"]["config"]["cards"]
    cards[0]["front"] = "End-stopped   line"
    with pytest.raises(InvalidProposal):
        asyncio.run(run(request))
    data["module"]["type"] = "overview"
    with pytest.raises(ValidationError):
        asyncio.run(run(request))


@pytest.mark.parametrize("kind", ["overview", "quiz"])
def test_standalone_uses_only_the_requested_schema(kind):
    """Check both remaining choices through the injected provider without live calls."""
    module = next(m for m in generate(Request(prompt="Python")).modules if m.type == kind)

    async def complete(_instructions, body, schema):
        assert schema["properties"]["type"]["const"] == kind == body["activity"]
        return module.model_dump_json()

    request = Request(prompt="Python", path="quick", activity=kind)
    assert asyncio.run(structured_provider(complete)(request)).modules == [module]
