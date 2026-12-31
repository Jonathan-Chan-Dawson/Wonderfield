"""World geometry is never accepted from a model. Activity keys double as concept IDs in v1."""
from typing import Annotated, Literal, get_args
from pydantic import BeforeValidator, Field
from .base import Strict, Key, Text

Level = Literal["beginner", "intermediate", "advanced"]


def _cosmetic(keys):
    """Unknown cosmetic strings use the first local key. Other types still fail validation."""
    options = get_args(keys)
    return BeforeValidator(lambda value: options[0] if isinstance(value, str) and value not in options else value)


AssetKey = Literal["hall", "archive", "tower", "gate", "relay"]
BiomeKey = Literal[
    "meadow", "frost", "basalt", "ancient", "volcano", "desert", "cosmic",
    "fungal", "machine", "sunken", "arcane", "sky", "wilds", "mirror",
]
MaterialKey = Literal["marble", "copper", "sandstone"]
Asset = Annotated[AssetKey, _cosmetic(AssetKey)]
Biome = Annotated[BiomeKey, _cosmetic(BiomeKey)]
Material = Annotated[MaterialKey, _cosmetic(MaterialKey)]


class Region(Strict):
    id: Key
    title: Text = Field(max_length=80)
    guidingQuestion: Text
    biome: Biome
    material: Material
    conceptIds: list[Key] = Field(min_length=1, max_length=20)


class Landmark(Strict):
    id: Key
    regionId: Key
    conceptId: Key
    activityId: Key
    assetKey: Asset
    title: Text = Field(max_length=80)
    minutes: int = Field(ge=1, le=60)


class Link(Strict):
    fromId: Key
    toId: Key
    relation: Literal["related", "practice", "prerequisite"]
    reason: Text
    required: bool


class WorldPlan(Strict):
    id: Key
    schemaVersion: Literal[1]
    generatorVersion: Literal[1]
    seed: int = Field(ge=0, le=4294967295)
    revision: int = Field(ge=0, le=1000000)
    originalGoal: Text
    level: Level
    timeBudget: int = Field(ge=1, le=1200)
    scenario: Literal["restoration", "expedition"]
    regions: list[Region] = Field(min_length=1, max_length=20)
    landmarks: list[Landmark] = Field(min_length=1, max_length=20)
    links: list[Link] = Field(max_length=60)

    def check(self, keys, edges):
        """Reject ambiguous ownership and drift between the route and its teaching plan."""
        owners = [(c, r.id) for r in self.regions for c in r.conceptIds]
        if len({r.id for r in self.regions}) != len(self.regions) or sorted(c for c, _ in owners) != sorted(keys):
            raise ValueError("Bad region membership")
        if sorted(p.id for p in self.landmarks) != sorted(keys):
            raise ValueError("Bad landmark set")
        for p in self.landmarks:
            if p.id != p.activityId or (p.id, p.regionId) not in owners or p.conceptId != p.id:
                raise ValueError("Invalid activity reference")
        if [(e.source, e.target, e.relationship, e.relationship == "prerequisite") for e in edges] != [
            (l.fromId, l.toId, l.relation, l.required) for l in self.links
        ]:
            raise ValueError("Inconsistent route")


class Focus(Strict):
    """A request describes one anchor only. The server never receives or mutates the save."""
    anchorId: Key
    title: Text = Field(max_length=80)
    topic: Text = Field(max_length=80)
    intent: Literal["ask", "expand"]
    activity: Literal["overview", "flashcards", "quiz"]
    revision: int = Field(ge=0, le=1000000)
    requestId: Key
