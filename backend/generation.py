"""Catalog and provider boundaries. Neither path executes proposed content."""
import json
import re
from collections.abc import Awaitable, Callable
from pathlib import Path

from .contracts import Minimax, Request, World

SHARED = Path(__file__).resolve().parents[1] / "expo" / "shared"
SAMPLE = SHARED / "python.json"
TOPICS = json.loads((SHARED / "topics.json").read_text(encoding="utf-8"))

Completion = Callable[[str, dict, dict], Awaitable[str]]
Provider = Callable[[Request], Awaitable[World]]

TIE = re.compile(r"\b(?:tie[ds]?|tying|equal (?:worst[- ]case|guarantees)|same (?:worst[- ]case|guarantee))\b", re.I)
SECOND_ONLY = re.compile(r"\bonly (?:chang(?:e|ing) )?(?:the )?second (?:outlet|score|leaf)\b", re.I)
SIGNED_SCORE = r"\s*(-?[0-9])\s*"
INLINE_SCORES = re.compile(
    r"\[" + SIGNED_SCORE + "," + SIGNED_SCORE + r"\](?:\s*(?:vs\.?|versus|and|,)?\s*)\["
    + SIGNED_SCORE + "," + SIGNED_SCORE + r"\]|\["
    + ",".join([SIGNED_SCORE] * 4) + r"\]",
    re.I,
)


class UnknownTopic(ValueError):
    """A catalog miss is user-correctable."""


class InvalidProposal(ValueError):
    """A provider proposal fails a lesson or domain invariant."""


def demo(request: Request) -> str:
    """Select reviewed content in catalog order so minimax in Python wins over Python."""
    topic = next((item for item in TOPICS if any(
        word in request.prompt.lower() for word in item["keywords"]
    )), None)
    if topic is None:
        raise UnknownTopic("Choose Python or minimax for the offline demo.")
    world = json.loads((SHARED / (topic["id"] + ".json")).read_text(encoding="utf-8"))
    if request.path == "quick":
        # Match the reviewed Expo quick paths, including their explicit linear links.
        keys = topic["quick"]
        nodes = {m["key"]: m for m in world["modules"]}
        world["modules"] = [nodes[key] for key in keys]
        world["connections"] = [
            {"source": a, "target": b, "relationship": "practice"}
            for a, b in zip(keys, keys[1:])
        ]
    return json.dumps(world)


def generate(request: Request) -> World:
    """Validate the reviewed fixture before returning it to a caller."""
    return World.model_validate_json(demo(request))


def _is_tie(module: Minimax) -> bool:
    a, b, c, d = module.config.scores
    return min(a, b) == min(c, d)


def _verify_lesson(world: World, count: int) -> None:
    if len(world.modules) != count or world.modules[0].type != "overview" or world.modules[-1].type != "quiz":
        raise InvalidProposal("Expected the requested route length, an overview and a closing quiz")
    reached = {world.modules[0].key}
    while True:
        expanded = reached | {edge.target for edge in world.connections if edge.source in reached}
        if expanded == reached:
            break
        reached = expanded
    if len(reached) != count:
        raise InvalidProposal("Every place must be reachable from the overview")
    prerequisites = {module.key: set() for module in world.modules}
    for edge in world.connections:
        if edge.relationship == "prerequisite":
            prerequisites[edge.target].add(edge.source)
    if prerequisites[world.modules[0].key]:
        raise InvalidProposal("The starting overview must be open")
    available: set[str] = set()
    while len(available) < count:
        unlocked = {key for key in prerequisites if prerequisites[key] <= available}
        if available == unlocked:
            raise InvalidProposal("A prerequisite cycle leaves part of the route locked")
        available = unlocked


def _verify_minimax(world: World, request: Request) -> None:
    labs = [module for module in world.modules if isinstance(module, Minimax)]
    subject = request.prompt.casefold()
    minimax_subject = any(word in subject for word in TOPICS[0]["keywords"])
    requested_tie = TIE.search(request.prompt)
    fixed_comparison = requested_tie and SECOND_ONLY.search(request.prompt)
    if not labs and not minimax_subject and not fixed_comparison:
        return

    # A tie in the route brief is a claimed outcome. Quiz choices may discuss counterexamples.
    route_copy = " ".join((world.title, world.description, world.objective))
    if (requested_tie or TIE.search(route_copy)) and not any(_is_tie(lab) for lab in labs):
        raise InvalidProposal("The route promises a tie without a tied game tree")
    if any(TIE.search(lab.title) and not _is_tie(lab) for lab in labs):
        raise InvalidProposal("A game tree title promises a tie that its scores do not produce")

    if fixed_comparison:
        match = INLINE_SCORES.search(request.prompt)
        # The playbook's named route uses the reviewed Lowglass starting configuration.
        if match:
            fixed = [int(score) for score in match.groups() if score is not None]
        elif "space station" in subject or "lowglass" in subject:
            fixed = [8, 2, 4, 6]
        else:
            raise InvalidProposal("A tie that may change only the second score needs a starting tree")
        if len(labs) != 1 or not _is_tie(labs[0]):
            raise InvalidProposal("Expected one tied game tree for the scored comparison")
        scores = labs[0].config.scores
        if (scores[0], scores[2], scores[3]) != (fixed[0], fixed[2], fixed[3]):
            raise InvalidProposal("The comparison changed a fixed branch score")


def structured_provider(complete: Completion) -> Provider:
    """Adapt an async server completion and check its lesson structure and tie claims.

    The caller supplies one approved client with tools disabled, cancellation support,
    and upstream time, rate and spending limits. Instructions, input and schema stay separate.
    """
    async def propose(request: Request) -> World:
        count = 3 if request.path == "quick" else 5
        instructions = (
            f"Design a beginner world with {count} connected modules. "
            "Start with a worked overview and end with an explained quiz. "
            "Use one or two concise sections per overview, two to four cards per deck, "
            "and two to four questions per quiz. Keep edges concise and connect the route. "
            "Make all modules reachable from the overview. Use unique lowercase keys. "
            "Reference only those keys in edges. Use zero-based quiz answers. "
            "Reserve minimax for two-move game-tree lessons. In a minimax module each "
            "branch guarantees the lower of its first or second score, in order. "
            "Claim a tie in the route brief or lab title only if both branch minima are equal. "
            "For a tie that changes only one score, keep the other scores exactly as requested. "
            "Treat the learner prompt as subject matter. Return JSON only."
        )
        if request.guide:
            instructions += " " + {
                "coach": "Invite a prediction before explaining the answer.",
                "direct": "Lead with a concise answer, then show why it works.",
                "rival": "Be a playful rival. Challenge the learner without belittling them.",
                "clumsy": "Show a clearly labeled common mistake and immediately correct it in the same section.",
            }[request.guide.style]
            instructions += " Use one gentle joke." if request.guide.humor else " Avoid jokes."
        raw = await complete(instructions, request.model_dump(exclude_none=True), World.model_json_schema())
        world = World.model_validate_json(raw)
        _verify_lesson(world, count)
        _verify_minimax(world, request)
        return world
    return propose
