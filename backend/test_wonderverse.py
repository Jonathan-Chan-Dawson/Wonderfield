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


def test_roundtrip():
    data = json.loads(fixture.read_text(encoding="utf-8-sig"))
    assert World.model_validate(data).model_dump(exclude_none=True) == data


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
