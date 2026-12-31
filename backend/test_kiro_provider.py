import asyncio
import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from backend.contracts import Request
from backend.generation import generate
from backend.kiro_provider import MAX_OUTPUT_BYTES
from backend.main import SOURCE_HEADER, create_app

PATH = "/api/v1/worlds/generate"
KEY = "ksk_test_only"


@pytest.fixture
def kiro_executable(monkeypatch, tmp_path):
    executable = tmp_path / "kiro-cli.exe"
    executable.touch()
    monkeypatch.setenv("WONDERFIELD_PROVIDER", "kiro")
    monkeypatch.setenv("KIRO_CLI_PATH", str(executable))
    monkeypatch.setenv("KIRO_API_KEY", KEY)
    return executable


class StubProcess:
    def __init__(self, output=None, exit_code=0):
        self.exit_code = exit_code
        self.returncode = None
        self.prompt = b""
        self.closed_stdin = False
        self.killed = False
        self.reaped = False
        self.stdin = self
        self.stdout = asyncio.StreamReader()
        if output is not None:
            self.stdout.feed_data(output)
            self.stdout.feed_eof()

    def write(self, data):
        self.prompt += data

    def close(self):
        self.closed_stdin = True

    async def wait(self):
        self.returncode = self.exit_code
        return self.returncode

    def kill(self):
        self.killed = True
        self.stdout.feed_eof()

    async def communicate(self):
        await self.stdout.read()
        await self.wait()
        self.reaped = True


def test_kiro_routes_to_isolated_cli_and_validates_the_result(monkeypatch, kiro_executable):
    launched = []
    public_prompt = "Teach minimax with a café and @C:/private.txt"
    sample = generate(Request(prompt="minimax", path="quick"))
    monkeypatch.setenv("OPENAI_API_KEY", "openai-must-stay-private")
    monkeypatch.setenv("AWS_SECRET_ACCESS_KEY", "aws-must-stay-private")
    monkeypatch.setenv("KIRO_HOME", "profile-must-not-be-reused")

    async def launch(*args, **kwargs):
        if args[2] == "whoami":
            assert args == (str(kiro_executable), "--v3", "whoami")
            assert kwargs["stderr"] == asyncio.subprocess.STDOUT
            assert "KIRO_API_KEY" not in kwargs["env"]
            return StubProcess(b"Error: You are not logged in. Run kiro-cli login.", exit_code=1)
        assert args[:6] == (
            str(kiro_executable), "chat", "--v3", "--no-interactive", "--workspace-trust=untrusted", "--agent",
        )
        assert len(args) == 7
        assert kwargs["stderr"] == asyncio.subprocess.DEVNULL
        env = kwargs["env"]
        assert env["KIRO_API_KEY"] == KEY
        assert not {"OPENAI_API_KEY", "AWS_SECRET_ACCESS_KEY"} & env.keys()
        cwd = kwargs["cwd"]
        profile = Path(env["KIRO_HOME"])
        assert not list(cwd.iterdir())
        assert cwd.parent == profile.parent
        assert env["USERPROFILE"] == str(cwd.parent)
        agent = json.loads((profile / "agents" / f"{args[6]}.json").read_text(encoding="utf-8"))
        assert agent["tools"] == []
        assert agent["excludedTools"] == ["*"]
        assert agent["includeMcpJson"] is False
        assert agent["includePowers"] is False
        assert agent["permissions"]["rules"] == [{"capability": "all", "effect": "deny"}]
        settings = json.loads((profile / "settings" / "cli.json").read_text(encoding="utf-8"))
        assert settings["chat.disableInheritingDefaultResources"] is True
        output = f"```json\n{sample.model_dump_json()}\n```" if not launched else '{"modules":[{"type":"script"}]}'
        process = StubProcess(output.encode("utf-8"))
        launched.append((cwd, process))
        return process

    monkeypatch.setattr(asyncio, "create_subprocess_exec", launch)
    with TestClient(create_app(), base_url="http://localhost", client=("127.0.0.1", 50000)) as client:
        assert client.get("/health").json() == {"status": "ok", "mode": "provider", "provider": "kiro"}
        denied = client.post(PATH, json={"prompt": public_prompt}, headers={"X-Forwarded-For": "127.0.0.1"})
        assert denied.status_code == 403
        assert not launched

        result = client.post(PATH, json={"prompt": public_prompt, "path": "quick"})
        assert result.status_code == 200
        assert result.headers[SOURCE_HEADER] == "provider"
        assert result.json() == sample.model_dump(exclude_none=True)
        cwd, process = launched[0]
        assert not cwd.exists()
        assert process.closed_stdin
        prompt = process.prompt.decode("utf-8")
        assert "@C:/private.txt" not in prompt
        learner, schema = prompt.split("Learner input (JSON):\n")[1].split("\n\nJSON schema:\n")
        assert json.loads(learner)["prompt"] == public_prompt
        assert "modules" in json.loads(schema)["properties"]

        invalid = client.post(PATH, json={"prompt": public_prompt, "path": "quick"})
        assert invalid.status_code == 502
        assert invalid.json()["detail"] == "The expedition could not be verified. Try again with one focused question."
        assert launched[1][0] != cwd


@pytest.mark.parametrize("output,exit_code,expected", [
    (None, 0, 504),
    (b"x" * (MAX_OUTPUT_BYTES + 1), 0, 502),
    (KEY.encode("utf-8"), 0, 502),
    (KEY.encode("utf-8"), 1, 502),
])
def test_kiro_reaps_cancelled_processes_and_sanitizes_failures(
    monkeypatch, kiro_executable, output, exit_code, expected,
):
    launched = []

    async def launch(*args, **kwargs):
        if args[2] == "whoami":
            return StubProcess(b"Not logged in", exit_code=1)
        process = StubProcess(output, exit_code)
        launched.append(process)
        return process

    monkeypatch.setattr(asyncio, "create_subprocess_exec", launch)
    with TestClient(create_app(provider_timeout=0.1), base_url="http://localhost", client=("127.0.0.1", 50000)) as client:
        result = client.post(PATH, json={"prompt": "minimax", "path": "quick"})
        assert result.status_code == expected
        assert KEY not in result.text
        assert SOURCE_HEADER not in result.headers
    if output is None or len(output) > MAX_OUTPUT_BYTES:
        assert launched[0].killed and launched[0].reaped


def test_kiro_refuses_a_stored_login_before_sending_the_key_or_prompt(monkeypatch, kiro_executable):
    calls = []

    async def launch(*args, **kwargs):
        assert "KIRO_API_KEY" not in kwargs["env"]
        assert args[1:] == ("--v3", "whoami")
        process = StubProcess(b"Logged in with Builder ID\nProfile: private identity")
        calls.append(process)
        return process

    monkeypatch.setattr(asyncio, "create_subprocess_exec", launch)
    with TestClient(create_app(), base_url="http://localhost", client=("127.0.0.1", 50000)) as client:
        response = client.post(PATH, json={"prompt": "minimax", "path": "quick"})
        assert response.status_code == 502
        assert "private identity" not in response.text
    assert len(calls) == 1
    assert calls[0].prompt == b""


def test_kiro_reports_incompatible_agent_without_exposing_cli_output(monkeypatch, kiro_executable):
    async def launch(*args, **kwargs):
        if args[2] == "whoami":
            return StubProcess(b"Not logged in", exit_code=1)
        return StubProcess(b"agent unavailable: C:/private/profile", exit_code=4)

    monkeypatch.setattr(asyncio, "create_subprocess_exec", launch)
    with TestClient(create_app(), base_url="http://localhost", client=("127.0.0.1", 50000)) as client:
        response = client.post(PATH, json={"prompt": "minimax", "path": "quick"})
    assert response.status_code == 502
    assert "Kiro CLI version" in response.json()["detail"]
    assert "C:/private/profile" not in response.text


def test_kiro_requires_explicit_key_and_installed_executable(monkeypatch, kiro_executable):
    monkeypatch.setenv("KIRO_API_KEY", "")
    with pytest.raises(RuntimeError, match="Set KIRO_API_KEY"):
        create_app()
    monkeypatch.setenv("KIRO_API_KEY", KEY)
    monkeypatch.setenv("KIRO_CLI_PATH", str(kiro_executable.with_name("missing.exe")))
    with pytest.raises(RuntimeError, match="Install Kiro CLI"):
        create_app()
