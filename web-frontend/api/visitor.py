"""Same-origin web entry point for visitor-funded xKiro calls only."""
import re
from contextvars import ContextVar
from pathlib import Path
import sys

from fastapi.responses import JSONResponse

# Vercel stages an explicit list of sources under the Vite root. Local
# integration tests run against those same modules from the repository.
root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / "_wf" if (root / "_wf").is_dir() else root.parent))
from backend.main import create_app
from backend.xkiro_provider import xkiro_completion

_current = ContextVar("visitor_completion")


async def _complete(instructions, body, schema):
    """The selected provider closure belongs only to this request."""
    return await _current.get()(instructions, body, schema)


# Supplying a completion explicitly prevents fallback to a server-funded model.
app = create_app(complete=_complete)
routes = {"generate": "/api/v1/worlds/generate", "suggest": "/api/v1/beacons/suggestions"}


def reject(status):
    return JSONResponse({"detail": "Check your xKiro settings and try again."}, status_code=status,
                        headers={"Cache-Control": "no-store", "X-Wonderfield-Error": "setup"})


@app.middleware("http")
async def visitor(request, call_next):
    op = request.query_params.get("op")
    if request.method == "GET":
        if op == "health":
            return JSONResponse({"visitor": "xkiro", "version": 1}, headers={"Cache-Control": "no-store"})
        if op == "schema":
            return JSONResponse(app.openapi())
        return reject(404)
    if request.method != "POST" or op not in routes:
        return reject(405)
    h = request.headers
    if h.get("origin") != "https://" + h.get("host", "") or h.get("sec-fetch-site", "same-origin") != "same-origin":
        return reject(403)
    auth = re.fullmatch(r"Bearer ([!-~]{8,512})", h.get("authorization", ""))
    if not auth:
        return reject(401)
    size = h.get("content-length", "")
    if not size.isdecimal() or len(size) > 6 or int(size) > 65536:
        return reject(413)
    if h.get("content-type", "").split(";")[0] != "application/json":
        return reject(415)
    # Only these two operations can reach the provider. Reuse the complete
    # FastAPI validation, timeout and error handling for each.
    request.scope["path"] = routes[op]
    request.scope["root_path"] = ""
    request.scope["headers"] = [(k,v) for k,v in request.scope["headers"] if k.lower() != b"authorization"]
    token = _current.set(xkiro_completion(auth.group(1)))
    try:
        response = await call_next(request)
        response.headers["Cache-Control"] = "no-store"
        return response
    finally:
        _current.reset(token)
