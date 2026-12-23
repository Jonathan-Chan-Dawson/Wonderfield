"""HTTP boundary. Start with python -m uvicorn backend.main:app."""
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import ValidationError
from .contracts import Request, World
from .generation import UnknownTopic, generate

app = FastAPI(title="Wonderfield demo")
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("WEB_ORIGIN", "http://localhost:5173,http://localhost:8081").split(","),
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "mode": "demo"}


@app.get("/api/v1/module-types")
def module_types() -> list[str]:
    return ["overview", "flashcards", "quiz", "minimax"]


# Omit absent explanations so optional fields match the reviewed client fixtures.
@app.post("/api/v1/worlds/generate", response_model_exclude_none=True)
def create_world(request: Request) -> World:
    try:
        # To enable a model, inject structured_provider(complete) here after adding
        # server-side access controls. Never pass a provider name from the browser.
        return generate(request)
    except UnknownTopic as error:
        raise HTTPException(422, str(error)) from error
    except (ValidationError, OSError) as error:
        raise HTTPException(502, "Invalid or unavailable demo world") from error
