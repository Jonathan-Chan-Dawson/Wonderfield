"""Authoritative wire models. Mirror changes in src/model.ts and both test suites."""
from typing import Annotated, Literal
from pydantic import Field, model_validator
from .wonderverse.base import Text, Key, Strict
from .wonderverse.plan import Asset, Biome, Focus, Level, Material, Region, WorldPlan
from .wonderverse.prompts import Move


class Guide(Strict):
    """Optional teaching preferences, never free-form system instructions."""
    style: Literal['coach', 'direct', 'rival', 'clumsy']
    humor: bool
    length: Literal['brief', 'standard', 'detailed'] | None = None
    approach: Literal['adaptive', 'direct', 'guided'] | None = None
    tone: Literal['curious', 'warm', 'calm'] | None = None
    challenge: Literal['gentle', 'balanced', 'challenging'] | None = None
    creativity: Literal['grounded', 'balanced', 'imaginative'] | None = None


class Section(Strict):
    heading: Text
    body: Text
    example: Text


class Refinement(Strict):
    """Only the chosen field may change. No grades, notes, profile or route data."""
    requestId: Key
    target: Key
    revision: int = Field(ge=0, le=2_147_483_647)
    section: Section
    field: Literal["body", "example"]
    action: Literal["shorten", "simplify", "another", "custom"]

    @model_validator(mode="after")
    def example_scope(self):
        if self.action == "another" and self.field != "example":
            raise ValueError("A new example can only replace an example")
        return self


class Replacement(Strict):
    """The provider supplies text only. It cannot redirect or apply the edit."""
    replacement: Text


class Request(Strict):
    prompt: Text
    topics: int | None = Field(default=None, ge=1, le=5)
    level: Level | None = None
    goal: Literal["understand", "practice", "remember", "investigate"] | None = None
    path: Literal['quick', 'full'] = 'full'
    guide: Guide | None = None
    wonderverse: Literal[True] | None = None
    move: Move | None = None
    focus: Focus | None = None
    activity: Literal["overview", "flashcards", "quiz"] | None = None
    context: Text | None = None
    strategy: Literal["example", "contrast", "step"] | None = None
    refine: Refinement | None = None

    @model_validator(mode="after")
    def separate_standalone(self):
        """A standalone activity never creates a plan or changes a saved world."""
        if self.topics is not None and (
            not self.wonderverse or self.focus or (self.path == "quick" and self.topics != 1)
        ):
            raise ValueError("Topic groups belong to a new world only")
        if self.activity and (self.focus or self.wonderverse):
            raise ValueError("Choose a standalone activity or a world")
        if self.context and (not self.activity or self.refine):
            raise ValueError("Selected context belongs to one standalone activity")
        if self.strategy and (self.path != "quick" or self.activity != "overview" or self.refine):
            raise ValueError("A strategy retry needs a standalone quick overview")
        if self.refine and (self.activity != "overview" or self.path != "quick" or self.move or self.guide):
            raise ValueError("Refine one paragraph independently")
        return self


class Lesson(Strict):
    introduction: Text
    sections: list[Section] = Field(min_length=1, max_length=12)
    lab: Literal["orbit", "line", "motion", "loop", "none"] | None = Field(
        default=None, exclude_if=lambda value: value is None
    )


class Card(Strict):
    front: Text
    back: Text
    explanation: Text | None = None


class Deck(Strict):
    cards: list[Card] = Field(min_length=1, max_length=30)


class Question(Strict):
    prompt: Text
    options: list[Text] = Field(min_length=2, max_length=6)
    answer: int
    explanation: Text

    @model_validator(mode="after")
    def valid_choice(self):
        if len(set(self.options)) != len(self.options) or not 0 <= self.answer < len(self.options):
            raise ValueError("Expected distinct options and a valid answer index")
        return self


class TestConfig(Strict):
    questions: list[Question] = Field(min_length=1, max_length=20)


class Node(Strict):
    key: Key
    title: Text = Field(max_length=80)


class Overview(Node):
    type: Literal["overview"]
    config: Lesson


class Flashcards(Node):
    type: Literal["flashcards"]
    config: Deck


class Quiz(Node):
    type: Literal["quiz"]
    config: TestConfig


class TreeConfig(Strict):
    """Two possible replies per branch. The renderer computes the answer."""
    scores: list[Annotated[int, Field(ge=-9, le=9)]] = Field(min_length=4, max_length=4)


class Minimax(Node):
    type: Literal["minimax"]
    config: TreeConfig


class Edge(Strict):
    source: Key
    target: Key
    relationship: Literal["related", "practice", "prerequisite"]


class Route(Strict):
    title: Text = Field(max_length=80)
    description: Text
    objective: Text
    difficulty: Level
    modules: list[Annotated[Overview | Flashcards | Quiz | Minimax, Field(discriminator="type")]] = Field(min_length=1, max_length=20)
    connections: list[Edge] = Field(max_length=60)

    @model_validator(mode="after")
    def references(self):
        keys = {m.key for m in self.modules}
        if len(keys) != len(self.modules):
            raise ValueError("Duplicate module key")
        for edge in self.connections:
            if edge.source == edge.target or not {edge.source, edge.target} <= keys:
                raise ValueError("Invalid connection")
        remaining = set(keys)
        while remaining:
            blocked = {e.target for e in self.connections if e.relationship == "prerequisite" and e.source in remaining}
            if not remaining - blocked:
                raise ValueError("Cyclic prerequisites")
            remaining &= blocked
        return self


class World(Route):
    plan: WorldPlan | None = None

    @model_validator(mode="after")
    def validate_plan(self):
        if self.plan:
            if self.plan.level != self.difficulty:
                raise ValueError("Course and plan levels differ")
            self.plan.check({m.key for m in self.modules}, self.connections)
        return self


class Role(Strict):
    key: Key
    assetKey: Asset


class Topic(Strict):
    """A model supplies subject matter only. The server owns all links and IDs."""
    title: Text = Field(max_length=56)
    question: Text
    lesson: Lesson
    cards: list[Card] = Field(min_length=2, max_length=3)
    questions: list[Question] = Field(min_length=2, max_length=3)


class Course(Strict):
    title: Text = Field(max_length=80)
    description: Text
    objective: Text
    biome: Biome
    material: Material
    topics: list[Topic] = Field(min_length=1, max_length=5)


class Proposal(Route):
    regions: list[Region] = Field(min_length=1, max_length=5)
    roles: list[Role] = Field(min_length=1, max_length=15)
    reasons: list[Text] = Field(max_length=20)


class FocusResult(Strict):
    """A follow-up never proposes a replacement graph or any geometry."""
    module: Overview | Flashcards | Quiz = Field(discriminator="type")
    reason: Text
    objective: Text
    biome: Biome
    material: Material
    assetKey: Asset

    def proposal(self, question: str) -> Proposal:
        """Attach the new activity to its own region with trusted ownership."""
        m = self.module
        return Proposal(title=m.title, description=self.reason, objective=self.objective,
                        difficulty="beginner", modules=[m], connections=[], reasons=[],
                        roles=[Role(key=m.key, assetKey=self.assetKey)],
                        regions=[Region(id="branch", title=m.title, guidingQuestion=question,
                                        biome=self.biome, material=self.material, conceptIds=[m.key])])
