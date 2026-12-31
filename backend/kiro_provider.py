"""Run the installed Kiro CLI as an isolated, text-only completion client."""
import asyncio
import json
import os
import re
import shutil
from contextlib import suppress
from pathlib import Path
from tempfile import TemporaryDirectory
from uuid import uuid4

from .generation import Completion, InvalidProposal, ProviderConfigurationError

MAX_OUTPUT_BYTES = 128 * 1024
SIGNED_OUT = re.compile(rb"^(?:error:[ \t]*)?(?:you(?: are|'re)[ \t]+)?not logged in\b", re.I | re.M)


def _cli_path(configured: str) -> Path:
    executable = "kiro-cli.exe" if os.name == "nt" else "kiro-cli"
    candidate = configured or shutil.which(executable)
    if candidate:
        path = Path(candidate)
        if path.is_absolute() and path.is_file():
            path = path.resolve()
            root = Path(__file__).resolve().parents[1]
            # A PATH lookup must never pick an executable from the repository or working directory.
            if (configured or not (path.is_relative_to(root) or path.parent == Path.cwd())) and (
                os.name != "nt" or path.suffix.lower() == ".exe"
            ):
                return path
    raise RuntimeError("Install Kiro CLI 3.11 or newer and set KIRO_CLI_PATH to its absolute executable path.")


def _prepare_profile(profile: Path, agent: str) -> None:
    """Deny tool permissions even if a future CLI adds a tool to a default set."""
    agents = profile / "agents"
    agents.mkdir(parents=True)
    (agents / f"{agent}.json").write_text(json.dumps({
        "name": agent,
        "description": "Write only the requested educational JSON proposal.",
        "tools": [],
        "excludedTools": ["*"],
        "mcpServers": {},
        "includeMcpJson": False,
        "includePowers": False,
        "resources": [],
        "permissions": {"rules": [{"capability": "all", "effect": "deny"}]},
    }), encoding="utf-8")
    settings = profile / "settings"
    settings.mkdir()
    (settings / "cli.json").write_text(json.dumps({
        "app.disableAutoupdates": True,
        "chat.disableInheritingDefaultResources": True,
        "chat.enableCodeIntelligence": False,
        "chat.enableKnowledge": False,
        "telemetry.enabled": False,
    }), encoding="utf-8")


async def _stop(process: asyncio.subprocess.Process) -> None:
    with suppress(ProcessLookupError):
        process.kill()
    await process.communicate()


async def _run_cli(
    executable: Path, args: tuple[str, ...], input_bytes: bytes, cwd: Path, env: dict[str, str],
    *, stderr: int = asyncio.subprocess.DEVNULL,
) -> tuple[int, bytes]:
    spawn = asyncio.create_task(asyncio.create_subprocess_exec(
        str(executable), *args,
        cwd=cwd, env=env, stdin=asyncio.subprocess.PIPE, stdout=asyncio.subprocess.PIPE,
        stderr=stderr,
    ))
    # If the request expires during process startup, still reap the process before releasing its slot.
    try:
        process = await asyncio.shield(spawn)
    except asyncio.CancelledError:
        with suppress(OSError):
            process = await spawn
            await _stop(process)
        raise

    try:
        process.stdin.write(input_bytes)
        process.stdin.close()
        try:
            await process.stdout.readexactly(MAX_OUTPUT_BYTES + 1)
        except asyncio.IncompleteReadError as output:
            return await process.wait(), output.partial
        raise InvalidProposal("Kiro exceeded the proposal size limit")
    finally:
        if process.returncode is None:
            await _stop(process)


def kiro_completion(api_key: str, *, cli_path: str = "") -> Completion:
    """Create a Kiro adapter that needs API-key authentication and has no repository context."""
    executable = _cli_path(cli_path)

    async def complete(instructions: str, body: dict, schema: dict) -> str:
        # Kiro can expand @file references before tool checks. JSON-escape each @ in the input.
        learner_input = json.dumps(body, ensure_ascii=False).replace("@", r"\u0040")
        prompt = f"{instructions}\n\nLearner input (JSON):\n{learner_input}\n\nJSON schema:\n{json.dumps(schema)}"
        with TemporaryDirectory(prefix="wonderfield-kiro-") as temporary:
            scratch = Path(temporary)
            profile = scratch / "profile"
            workspace = scratch / "workspace"
            workspace.mkdir()
            agent = f"wonderfield-{uuid4().hex}"
            _prepare_profile(profile, agent)
            # Pass an allowlist to the child so unrelated server secrets and user sign-ins stay out.
            env = {key: os.environ[key] for key in ("SYSTEMROOT", "WINDIR") if key in os.environ}
            env.update({
                "KIRO_HOME": str(profile),
                "KIRO_RUNTIME_DIR": str(scratch / "runtime"),
                "HOME": str(scratch),
                "USERPROFILE": str(scratch),
                "APPDATA": str(scratch),
                "LOCALAPPDATA": str(scratch),
                "XDG_CACHE_HOME": str(scratch),
                "XDG_CONFIG_HOME": str(scratch),
                "XDG_DATA_HOME": str(scratch),
                "XDG_RUNTIME_DIR": str(scratch),
                "XDG_STATE_HOME": str(scratch),
                "TEMP": str(scratch),
                "TMP": str(scratch),
                "TMPDIR": str(scratch),
                "NO_COLOR": "1",
                "KIRO_LOG_NO_COLOR": "1",
            })
            # A stored sign-in wins over KIRO_API_KEY. Confirm the isolated profile is signed out
            # before giving the CLI either the learner prompt or the API key.
            status, auth = await _run_cli(executable, ("--v3", "whoami"), b"", workspace, env, stderr=asyncio.subprocess.STDOUT)
            if status not in {0, 1} or SIGNED_OUT.search(auth) is None:
                raise ProviderConfigurationError("Kiro could not confirm that its isolated profile is signed out")
            args = ("chat", "--v3", "--no-interactive", "--workspace-trust=untrusted", "--agent", agent)
            status, output = await _run_cli(executable, args, prompt.encode("utf-8"), workspace, {**env, "KIRO_API_KEY": api_key})
            if status == 4:
                raise ProviderConfigurationError("Kiro could not select its isolated agent")
            if status != 0:
                raise RuntimeError("Kiro did not complete the proposal")

        try:
            result = output.decode("utf-8").strip()
        except UnicodeDecodeError:
            raise InvalidProposal("Kiro returned invalid UTF-8") from None
        if not result or api_key in result:
            raise InvalidProposal("Kiro did not return a usable proposal")
        return result

    return complete
