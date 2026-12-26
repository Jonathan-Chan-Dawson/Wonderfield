# Wonderfield

Start with a question or open a topic on the scrolling 2D map. Drag or scroll to pan, pinch or use the controls to zoom. Choose a lesson, flashcards, quiz or simulation. [V2 walkthrough and screenshots](docs/V2-DEMO.md) · [Project memory](docs/PROJECT_MEMORY.md) · [Roadmap](docs/ROADMAP.md)

The Vite app includes reviewed Python and Minimax paths, editable samples and two optional illustrated games. These work offline after loading. Saves are local to the browser origin.

## Optional local AI generation

From the repository root in the activated Python environment, run `python -m pip install -r backend/requirements.txt`. Copy backend/.env.example to backend/.env if missing. Set WONDERFIELD_PROVIDER=openai and OPENAI_API_KEY to a funded key. OPENAI_MODEL is optional. Never put a key in frontend code or in VITE_ variables.

```sh
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --no-proxy-headers --env-file backend/.env
```

Run Vite on port 5173. It checks http://localhost:8000/health on Create. Set VITE_API_URL=http://127.0.0.1:8000 in web-frontend/.env.local if needed. Reload Create after starting the backend. Generate with AI sends the prompt and may cost money even if you cancel. Preview before saving. Infinity hints and classic edits remain local.

Use one local process without a public proxy. Limits are one concurrent request, three attempts per minute and twenty per process, reset on restart. Hosted live access still needs authentication and shared spending controls.

[Open Wonderfield](https://wonderfield-web.vercel.app) · [Next phases](docs/ROADMAP.md) · [Team workflow](CONTRIBUTING.md)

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
