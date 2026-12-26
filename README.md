# Wonderfield

Start at **Keeper’s Gate**. Pick a gate, see which score survives and switch to the Lens. My worlds opens the library and Midnight Counter. [V2 walkthrough and screenshots](docs/V2-DEMO.md) · [Project memory](docs/PROJECT_MEMORY.md) · [Roadmap](docs/ROADMAP.md)

The illustrated games work without a server. Explore → Explore requests a study path from FastAPI. The default API uses reviewed fixtures. The older map creator uses local samples. Browser storage is per origin. The published links below may show the previous release.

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
