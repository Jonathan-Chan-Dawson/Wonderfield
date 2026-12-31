# Wonderfield V5 · Local preview

Start with the [playable walkthrough and implementation status](docs/V5-plan/STATUS.md). From `web-frontend`, run `npm run dev -- --host 127.0.0.1 --port 5185 --strictPort` if the preview is stopped. Keep the same browser and port for local saves. Choose **The brain → Save and explore** to play without a key. The discovery tool is now **Wonderseed**. Existing `/#/beacon` links still work.

### Generate a custom V5 world

Run the FastAPI setup below separately from Vite. Set `WEB_ORIGIN=http://127.0.0.1:5185` for this preview. Keep credentials in the backend environment. Select **Create → Live AI → Standard → Customize world**. Confirm the question, level and topic count before choosing **Generate with AI**. After saving, select a landmark and **Plant a Wonderseed**. Edit the question and optionally include the displayed title context. Previewing a live activity makes a separate provider request. Keeping it and reloading are local.

### V4 reference and environment setup

The following notes describe the earlier interface. Use the V5 walkthrough for current controls.

Start at [the V4 plan](docs/Wonderverse-V4.md) and [current handoff](docs/PROJECT_MEMORY.md). Open Definitions or Flashcards on Home for reviewed study without creating a map. Direct links include `/#/study?term=orbit` and `/#/study?deck=`. Open [Wonder Beacon](http://127.0.0.1:5173/#/beacon) on the local Vite server or choose it from My worlds. Select a saved world or the reviewed starter and choose **Choose a spot**. Tap the map or use the arrow keys and **Place here**. Enter a question. **Preview lesson** explicitly requests one activity from the configured backend. Try it before **Keep here**. My worlds → Discovery Journal can reopen or locate a kept activity without generation. Use the same browser and origin to access its local saves.

### Try V4 without a provider

Open `/#/beacon` in the web preview. Choose a spot, then **Place here → Try a volcanic extension → Preview terrain → Apply**. Close the confirmation and choose **Places → Wider view → Inspect signal → Trace reply**. Inspect the correction or pick a question to edit. The receiver appears with story enabled on the home chart. Opening it never requests a lesson. The terrain preview and its optional lava lesson run locally.

### Try personalized Beacon ideas

On the Vercel web preview, choose **Settings → General → Live AI** and enter your personal xKiro API key. Choose **Use for this tab**. The setup check contacts the same-origin service without the key. The first explicit request checks the key with xKiro. Disconnect, switch off Live AI or reload to remove it. Never put a key in a URL or chat. The app keeps it in tab memory and sends it through the preview’s Python function to xKiro for each request. Charges may apply.

With a key or a configured local FastAPI provider, open **Ask Infinity for suggestions** on a placed or abandoned Beacon. Review the context and select **Generate suggestions**. The request sends the Beacon type, world topic, one activity title and its completion flag. It favors the latest eligible completion. Notes, grades, raw answers and other worlds stay local. A provider request may use credits. Investigate, Expand and Challenge each open an editable question. Lesson generation and saving are separate actions.

Without a key or a configured provider, Beacon ideas still offer a local question. The Vercel install step stages the runtime files listed in `web-frontend/scripts/stage-visitor.mjs` for `/api/visitor`. The function only handles visitor-funded requests. A plain static Vite build has no Python function. For local development, use the separate FastAPI setup below.

**[Wonderverse walkthrough and screenshots](docs/Wonderverse-log.md)** · [Playbook](docs/Wonderverse-Playbook.md)

Start with **How it works** on Home or preview a reviewed starter. Open **Settings** for guide style, larger lessons, motion, initial map view and separate music and effects controls. On a fresh browser, music starts at 28% and effects at 50% after the first interaction. Saved mute and volume choices take precedence. In a world, open **Field guide** for the story and optional events. Choose **Discover → Modify → Region terrain** to repaint a region. The Discover toolbar also supports general questions.

Use Create → Live AI → Quick for a custom map. Select a thinking move or type naturally. Each discovery request is explicit. Discover → Ask answers without saving. Expand previews a branch. Modify previews local changes. Starter lessons use reviewed data. Editable outlines retain the classic editor. Pre-Wonderverse study maps keep their old layout.

If the Python virtual environment and ignored settings live in another trusted local checkout, run `node backend/dev.mjs C:/path/to/that/checkout`. Only use a checkout whose interpreter you trust. It serves the current backend code. Never copy the settings into Vite.

Start with a question or a topic. Pan the 2D learning map, open one activity, and return to the same path. See the [walkthrough](docs/V3-DEMO.md), [memory](docs/PROJECT_MEMORY.md) and [roadmap](docs/ROADMAP.md). Vite is the main app. Expo stays separate.

## Optional local AI generation

Starter lessons work without a key. To use live generation, activate the Python environment below and run `python -m pip install -r backend/requirements.txt`. Copy backend/.env.example to backend/.env if missing. Keep credentials out of Git and all VITE_ variables.

| WONDERFIELD_PROVIDER | Setup |
| --- | --- |
| reviewed | Default. No API credits required. |
| xkiro | Set XKIRO_API_KEY and XKIRO_MODEL=qwen/qwen3.7-max:free. This uses the xKiro HTTPS API and needs no CLI. |
| kiro | Install [Kiro CLI](https://kiro.dev/docs/cli/installation/) 3.11 or later. Set KIRO_API_KEY. If the executable is outside PATH, set KIRO_CLI_PATH to its absolute path. The CLI must support a clean signed-out profile and untrusted noninteractive chat. |
| openai | Set OPENAI_API_KEY. OPENAI_MODEL is optional. |

With Node 24 and the repository .venv, run `node backend/dev.mjs` from the root. It loads only the expected backend settings. Environment variables take precedence over backend/.env. Alternatively, with python-dotenv installed, run

```sh
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --no-proxy-headers --env-file backend/.env
```

Use Vite on port 5173. Create checks http://localhost:8000/health. Set VITE_API_URL=http://127.0.0.1:8000 in web-frontend/.env.local if needed. Open Create world and choose Live AI in Map source. Starting the server and checking its health never generate lessons. Generate with AI sends your prompt and teaching preferences to the selected provider and can cost credits even if canceled. Preview before saving. Only validated activity data is rendered.

Run one loopback server without a public proxy. Limits are one simultaneous request, three attempts per minute and twenty attempts per process. Restarting resets the counters. Hosted live access needs shared spending limits and authentication.

## Run the web app

Use Node 24 and npm. From the repository root run

```sh
cd web-frontend
npm ci
npm run dev
```

Open the URL printed by Vite. Try a sample world, open a node, complete an activity and reload. Run `node --test tests/*.mjs`, `npm run typecheck` and `npm run build` here before sharing changes. Build runs TypeScript first.

## Where to edit

| Task | Start here |
| --- | --- |
| Navigation and screens | web-frontend/src/App.tsx, AppShell.tsx and pages/ |
| Map layout and node cards | web-frontend/src/map/ |
| Selected module and mobile list | web-frontend/src/modules/ and world/ |
| Quiz, cards, matching, timer and challenges | web-frontend/src/activities/ |
| Colors and shared controls | web-frontend/tailwind.config.js, src/index.css and src/common/ |
| Web world shape and generation | web-frontend/src/types.ts and src/services/ai.ts |
| Progress and persistence | web-frontend/src/hooks/ and src/utils/storage.ts |
| Python API and validation | backend/main.py, generation.py and contracts.py |
| Secondary Expo prototype | [expo/README.md](expo/README.md) |

Each app installs its own ignored node_modules. There is no root npm workspace. Keep both lockfiles so the React versions stay independent.

## Optional FastAPI demo

From the repository root use Python 3.12+ in a virtual environment.

```sh
python -m venv .venv
# Windows PowerShell
.venv/Scripts/Activate.ps1
# macOS or Linux users run source .venv/bin/activate instead
python -m pip install -r backend/requirements.txt
python -m pytest backend
python -m uvicorn backend.main:app --reload
```

Open http://127.0.0.1:8000/docs and try POST /api/v1/worlds/generate with `{"prompt":"minimax in Python","path":"quick"}`. The demo reads reviewed fixtures from expo/shared. Run with the repository available. WEB_ORIGIN accepts comma-separated origins. Set it explicitly for a hosted API. Keep provider keys server-side.

## Deployment roots

| Vercel project | Root | Build and output |
| --- | --- | --- |
| wonderfield-web (primary) | web-frontend | npm run build → dist, Vite with hash routes |
| wonderfield (legacy) | repository root | vercel.json runs npm in expo and exports to root dist, with SPA fallback |

After a move, check both preview deployments. Try the web sample and refresh a world. On the [legacy demo](https://wonderfield-ten.vercel.app/library), reload /library directly. Storage is separate per domain.
