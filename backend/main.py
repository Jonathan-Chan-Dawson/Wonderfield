"""HTTP boundary. Start with python -m uvicorn backend.main:app."""
import asyncio
import os
from collections import deque
from contextlib import asynccontextmanager
from time import monotonic
from typing import Literal
from urllib.parse import urlsplit

from fastapi import FastAPI, HTTPException, Request as HTTPRequest, Response
from fastapi.concurrency import run_in_threadpool
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import ValidationError

from .beacon_suggestions import BeaconContext, BeaconQuestions, suggest
from .contracts import Request, World
from .generation import (
    Completion, FreeAllowanceExhausted, IncompleteProposal, InvalidProposal, ProviderBusy,
    ProviderConfigurationError, ProviderQuotaExhausted, UnknownTopic, generate, structured_provider,
)
from .kiro_provider import kiro_completion
from .openai_provider import DEFAULT_MODEL as OPENAI_MODEL, openai_completion
from .xkiro_provider import DEFAULT_MODEL as XKIRO_MODEL, xkiro_completion

SOURCE_HEADER = "X-Wonderfield-Source"
ERROR_HEADER = "X-Wonderfield-Error"
ErrorCode = Literal["setup", "quota", "incomplete", "invalid", "busy"]
DEFAULT_ORIGINS = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:8081"
LOOPBACK_PEERS = {"127.0.0.1", "::1", "::ffff:127.0.0.1"}
LOOPBACK_HOSTS = LOOPBACK_PEERS | {"localhost"}
FORWARDING_HEADERS = {"forwarded", "x-forwarded-for", "x-forwarded-host", "x-forwarded-proto", "x-real-ip"}


def _generation_error(status: int, code: ErrorCode, detail: str) -> HTTPException:
    return HTTPException(status, detail, headers={ERROR_HEADER: code})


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
            raise _generation_error(403, "setup", "Live expedition generation is available on this computer only.")
        if self.attempts >= 20:
            raise _generation_error(429, "quota", "The local expedition generation limit has been reached.")
        now = monotonic()
        while self.recent and now - self.recent[0] >= 60:
            self.recent.popleft()
        if self.active or len(self.recent) >= 3:
            raise _generation_error(429, "busy", "Expedition generation is busy. Try again shortly.")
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
            model = os.getenv("OPENAI_MODEL", OPENAI_MODEL).strip() or OPENAI_MODEL
            complete = openai_completion(key, model=model)
        elif mode == "xkiro":
            key = os.getenv("XKIRO_API_KEY", "").strip()
            if not key:
                raise RuntimeError("Set XKIRO_API_KEY before enabling the Wonderfield xKiro provider.")
            model = os.getenv("XKIRO_MODEL", XKIRO_MODEL).strip() or XKIRO_MODEL
            complete = xkiro_completion(key, model=model)
        elif mode == "kiro":
            key = os.getenv("KIRO_API_KEY", "").strip()
            if not key:
                raise RuntimeError("Set KIRO_API_KEY before enabling the Wonderfield Kiro provider.")
            complete = kiro_completion(key, cli_path=os.getenv("KIRO_CLI_PATH", "").strip())
        elif mode != "reviewed":
            raise RuntimeError("Set WONDERFIELD_PROVIDER to reviewed, openai, xkiro or kiro.")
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
        expose_headers=[SOURCE_HEADER, ERROR_HEADER],
    )

    @app.exception_handler(RequestValidationError)
    async def invalid_request(_request, _error) -> JSONResponse:
        return JSONResponse(
            status_code=422, content={"detail": "Enter a question and choose a valid expedition path."},
            headers={ERROR_HEADER: "invalid"},
        )

    @app.get("/health")
    def health() -> dict[str, str]:
        status = {"status": "ok", "mode": "demo" if provider is None else "provider"}
        if provider_name is not None:
            status["provider"] = provider_name
        return status

    @app.get("/api/v1/module-types")
    def module_types() -> list[str]:
        return ["overview", "flashcards", "quiz", "minimax"]

    @asynccontextmanager
    async def generation_attempt(http_request: HTTPRequest, response: Response):
        """Both endpoints share the same local-only quota and sanitized errors."""
        if local_limit is not None:
            local_limit.acquire(http_request)
        try:
            yield
        except UnknownTopic:
            raise _generation_error(422, "invalid", "Choose Python or minimax for the reviewed catalog.") from None
        except TimeoutError:
            raise _generation_error(504, "busy", "Generation took too long. Try the Quick path or open a starter expedition.") from None
        except FreeAllowanceExhausted:
            raise _generation_error(503, "quota", "The xKiro free allowance is used up. Try again after it resets or open a starter expedition.") from None
        except ProviderQuotaExhausted:
            raise _generation_error(503, "quota", "The provider reached its quota. Check its usage limits or open a starter expedition.") from None
        except ProviderBusy:
            raise _generation_error(503, "busy", "Generation is busy. Try again later or open a starter expedition.") from None
        except ProviderConfigurationError:
            check_setup = {
                "xkiro": "Check XKIRO_API_KEY, XKIRO_MODEL and your xKiro model access in the server setup.",
                "openai": "Check OPENAI_API_KEY, OPENAI_MODEL and your OpenAI model access in the server setup.",
                "kiro": "Check the Kiro CLI version, isolated profile and API key in the server setup.",
            }.get(provider_name, "Check the live generation settings on the server.")
            raise _generation_error(502, "setup", check_setup) from None
        except IncompleteProposal:
            raise _generation_error(502, "incomplete", "The provider could not finish the expedition. Try the Quick path or narrow the question.") from None
        except (ValidationError, InvalidProposal):
            raise _generation_error(502, "invalid", "The expedition could not be verified. Try again with one focused question.") from None
        except Exception:
            # Upstream errors can contain submitted prompts, provider details or credentials.
            raise _generation_error(502, "busy", "Generation is unavailable. Try again later or open a starter expedition.") from None
        finally:
            if local_limit is not None:
                local_limit.release()
        response.headers[SOURCE_HEADER] = "reviewed" if provider is None else "provider"
        response.headers["Cache-Control"] = "no-store"

    @app.post("/api/v1/beacons/suggestions")
    async def suggestions(request: BeaconContext, response: Response, http_request: HTTPRequest) -> BeaconQuestions:
        if complete is None:
            raise _generation_error(503, "setup", "Live suggestions are unavailable.")
        async with generation_attempt(http_request, response):
            return await asyncio.wait_for(suggest(complete, request), timeout=provider_timeout)

    # Omit absent explanations so optional fields match the reviewed client fixtures.
    @app.post("/api/v1/worlds/generate", response_model_exclude_none=True)
    async def create_world(request: Request, response: Response, http_request: HTTPRequest) -> World:
        async with generation_attempt(http_request, response):
            if provider is None:
                return await run_in_threadpool(generate, request)
            return await asyncio.wait_for(provider(request), timeout=provider_timeout)

    return app


app = create_app()
