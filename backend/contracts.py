"""Authoritative wire models. Mirror changes in src/model.ts and both test suites."""
from typing import Annotated, Literal
from pydantic import BaseModel, ConfigDict, Field, StringConstraints, model_validator

Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=600)]
Key = Annotated[str, StringConstraints(pattern=r"^[a-z][a-z0-9-]{0,39}$")]


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)


class Guide(Strict):
    """Optional teaching preferences, never free-form system instructions."""
    style: Literal['coach', 'direct', 'rival', 'clumsy']
    humor: bool


class Request(Strict):
    prompt: Text
    path: Literal['quick', 'full'] = 'full'
    guide: Guide | None = None


class Section(Strict):
    heading: Text
    body: Text
    example: Text


class Lesson(Strict):
    introduction: Text
    sections: list[Section] = Field(min_length=1, max_length=12)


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


class World(Strict):
    title: Text = Field(max_length=80)
    description: Text
    objective: Text
    difficulty: Literal["beginner"]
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
        return self
