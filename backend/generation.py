"""Providers supply data only. No provider gets access to storage or tools."""
from pathlib import Path
from typing import Protocol
from .contracts import Request, World

SAMPLE = Path(__file__).resolve().parents[1] / "shared" / "python.json"


class Provider(Protocol):
    def __call__(self, request: Request) -> str: ...


def demo(request: Request) -> str:
    """Every prompt opens the same sample until a live provider is enabled."""
    return SAMPLE.read_text(encoding="utf-8")


def generate(request: Request, provider: Provider = demo) -> World:
    """Validate even trusted fixtures before sending them to clients."""
    return World.model_validate_json(provider(request))
