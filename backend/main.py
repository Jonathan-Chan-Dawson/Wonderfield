"""HTTP boundary. Start with python -m uvicorn backend.main:app."""
import asyncio
import os

from fastapi import FastAPI, HTTPException, Response
from fastapi.concurrency import run_in_threadpool
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import ValidationError

from .contracts import Request, World
from .generation import Completion, InvalidProposal, UnknownTopic, generate, structured_provider

SOURCE_HEADER = "X-Wonderfield-Source"
DEFAULT_ORIGINS = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:8081"


def create_app(*, complete: Completion | None = None, provider_timeout: float = 8) -> FastAPI:
    """Serve the reviewed catalog or an explicitly injected server-side completion."""
    provider = None if complete is None else structured_provider(complete)
    app = FastAPI(title="Wonderfield")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[origin.strip() for origin in os.getenv("WEB_ORIGIN", DEFAULT_ORIGINS).split(",") if origin.strip()],
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type"],
        expose_headers=[SOURCE_HEADER],
    )

    @app.exception_handler(RequestValidationError)
    async def invalid_request(_request, _error) -> JSONResponse:
        return JSONResponse(status_code=422, content={"detail": "Enter a question and choose a valid expedition path."})

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok", "mode": "demo" if provider is None else "provider"}

    @app.get("/api/v1/module-types")
    def module_types() -> list[str]:
        return ["overview", "flashcards", "quiz", "minimax"]

    # Omit absent explanations so optional fields match the reviewed client fixtures.
    @app.post("/api/v1/worlds/generate", response_model_exclude_none=True)
    async def create_world(request: Request, response: Response) -> World:
        try:
            if provider is None:
                world = await run_in_threadpool(generate, request)
            else:
                world = await asyncio.wait_for(provider(request), timeout=provider_timeout)
        except UnknownTopic:
            raise HTTPException(422, "Choose Python or minimax for the reviewed catalog.") from None
        except TimeoutError:
            raise HTTPException(504, "The expedition request took too long.") from None
        except (ValidationError, InvalidProposal):
            raise HTTPException(502, "The expedition could not be verified.") from None
        except Exception:
            # Upstream errors can contain submitted prompts, provider details or credentials.
            raise HTTPException(502, "The expedition service is temporarily unavailable.") from None
        response.headers[SOURCE_HEADER] = "reviewed" if provider is None else "provider"
        response.headers["Cache-Control"] = "no-store"
        return world

    return app


app = create_app()
