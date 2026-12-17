"""HTTP boundary. Start with python -m uvicorn backend.main:app."""
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import ValidationError
from .contracts import Request, World
from .generation import generate

app = FastAPI(title="Wonderfield demo")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("WEB_ORIGIN", "http://localhost:8081")],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "mode": "demo"}


@app.get("/api/v1/module-types")
def module_types() -> list[str]:
    return ["overview", "flashcards", "quiz"]


@app.post("/api/v1/worlds/generate")
def create_world(request: Request) -> World:
    try:
        return generate(request)
    except (ValidationError, OSError) as error:
        raise HTTPException(502, "Invalid or unavailable demo world") from error
