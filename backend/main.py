"""HTTP boundary. Start with python -m uvicorn backend.main:app."""
import asyncio
import os
from collections import deque
from time import monotonic
from urllib.parse import urlsplit

from fastapi import FastAPI, HTTPException, Request as HTTPRequest, Response
from fastapi.concurrency import run_in_threadpool
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import ValidationError

from .contracts import Request, World
from .generation import Completion, InvalidProposal, UnknownTopic, generate, structured_provider
from .kiro_provider import kiro_completion
from .openai_provider import DEFAULT_MODEL, ProviderBusy, openai_completion

SOURCE_HEADER = "X-Wonderfield-Source"
DEFAULT_ORIGINS = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:8081"
LOOPBACK_PEERS = {"127.0.0.1", "::1", "::ffff:127.0.0.1"}
LOOPBACK_HOSTS = LOOPBACK_PEERS | {"localhost"}
FORWARDING_HEADERS = {"forwarded", "x-forwarded-for", "x-forwarded-host", "x-forwarded-proto", "x-real-ip"}


class LocalGenerationLimit:
    """Reserve at most 20 paid attempts per process, spaced across a rolling minute."""

    def __init__(self, origins: list[str]):
        self.origins = {origin for origin in origins if urlsplit(origin).hostname in LOOPBACK_HOSTS}
        self.attempts = 0
        self.recent: deque[float] = deque()
        self.active = False

    def acquire(self, request: HTTPRequest) -> None:
        """Check access and reserve an attempt before awaiting the provider."""
        origin = request.headers.get("origin")
        # CORS controls browser reads. It does not block a request from spending quota.
        if (
            request.client is None or request.client.host not in LOOPBACK_PEERS
            or request.url.hostname not in LOOPBACK_HOSTS
            or any(header in request.headers for header in FORWARDING_HEADERS)
            or (origin is not None and origin not in self.origins)
        ):
            raise HTTPException(403, "Live expedition generation is available on this computer only.")
        if self.attempts >= 20:
            raise HTTPException(429, "The local expedition generation limit has been reached.")
        now = monotonic()
        while self.recent and now - self.recent[0] >= 60:
            self.recent.popleft()
        if self.active or len(self.recent) >= 3:
            raise HTTPException(429, "Expedition generation is busy. Try again shortly.")
        self.attempts += 1
        self.recent.append(now)
        self.active = True

    def release(self) -> None:
        self.active = False


def create_app(*, complete: Completion | None = None, provider_timeout: float = 40) -> FastAPI:
    """Serve reviewed worlds by default, or enable a provider with explicit server configuration."""
    origins = [origin.strip() for origin in os.getenv("WEB_ORIGIN", DEFAULT_ORIGINS).split(",") if origin.strip()]
    local_limit = None
    provider_name = None
    if complete is None:
        mode = os.getenv("WONDERFIELD_PROVIDER", "reviewed").strip().lower()
        if mode == "openai":
            key = os.getenv("OPENAI_API_KEY", "").strip()
            if not key:
                raise RuntimeError("Set OPENAI_API_KEY before enabling the Wonderfield OpenAI provider.")
            model = os.getenv("OPENAI_MODEL", DEFAULT_MODEL).strip() or DEFAULT_MODEL
            complete = openai_completion(key, model=model)
        elif mode == "kiro":
            key = os.getenv("KIRO_API_KEY", "").strip()
            if not key:
                raise RuntimeError("Set KIRO_API_KEY before enabling the Wonderfield Kiro provider.")
            complete = kiro_completion(key, cli_path=os.getenv("KIRO_CLI_PATH", "").strip())
        elif mode != "reviewed":
            raise RuntimeError("Set WONDERFIELD_PROVIDER to reviewed, openai or kiro.")
        if complete is not None:
            provider_name = mode
            local_limit = LocalGenerationLimit(origins)
    provider = None if complete is None else structured_provider(complete)
    app = FastAPI(title="Wonderfield")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type"],
        expose_headers=[SOURCE_HEADER],
    )

    @app.exception_handler(RequestValidationError)
    async def invalid_request(_request, _error) -> JSONResponse:
        return JSONResponse(status_code=422, content={"detail": "Enter a question and choose a valid expedition path."})

    @app.get("/health")
    def health() -> dict[str, str]:
        status = {"status": "ok", "mode": "demo" if provider is None else "provider"}
        if provider_name is not None:
            status["provider"] = provider_name
        return status

    @app.get("/api/v1/module-types")
    def module_types() -> list[str]:
        return ["overview", "flashcards", "quiz", "minimax"]

    # Omit absent explanations so optional fields match the reviewed client fixtures.
    @app.post("/api/v1/worlds/generate", response_model_exclude_none=True)
    async def create_world(request: Request, response: Response, http_request: HTTPRequest) -> World:
        if local_limit is not None:
            local_limit.acquire(http_request)
        try:
            if provider is None:
                world = await run_in_threadpool(generate, request)
            else:
                world = await asyncio.wait_for(provider(request), timeout=provider_timeout)
        except UnknownTopic:
            raise HTTPException(422, "Choose Python or minimax for the reviewed catalog.") from None
        except TimeoutError:
            raise HTTPException(504, "The expedition request took too long.") from None
        except ProviderBusy:
            raise HTTPException(503, "The expedition provider is busy or its quota has been reached.") from None
        except (ValidationError, InvalidProposal):
            raise HTTPException(502, "The expedition could not be verified.") from None
        except Exception:
            # Upstream errors can contain submitted prompts, provider details or credentials.
            raise HTTPException(502, "The expedition service is temporarily unavailable.") from None
        finally:
            if local_limit is not None:
                local_limit.release()
        response.headers[SOURCE_HEADER] = "reviewed" if provider is None else "provider"
        response.headers["Cache-Control"] = "no-store"
        return world

    return app


app = create_app()
