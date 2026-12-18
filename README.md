# Wonderfield

Turn curiosity into discovery. Milestone 1 is a local, interactive Python Fundamentals demo built with Expo SDK 58, React Native, Expo Router, TypeScript, Zod and an optional FastAPI server.

## First run

Use Node 24 and npm. From the project root run

```sh
npm ci
npm run web
```

Open the local Expo URL. Enter a prompt, generate the curated world, select Meet Python and press Open. Mark it complete, return, drag a card, try the quiz and expand the demo. Reload My Worlds to check progress. Try "Teach me minimax in Python" for a game tree simulation. Choose Quick start for three activities or Full path for five. Both topics use curated content. From any activity, connect a custom flashcard deck. Browser storage is local to the origin and browser profile. Mobile sessions are temporary. No account, API key or cloud is required.

## Vercel demo

Deploy from the repository root. `npm run build` creates `dist/index.html` and the browser bundles. Keep Expo web output set to `single`. The rewrite in `vercel.json` lets Expo Router handle direct links and refreshes such as `/library`.

Leave `EXPO_PUBLIC_API_URL` unset for the bundled demo. The optional Python server runs separately. Saved worlds belong to the browser and domain where you created them, so a world URL alone does not transfer its data.

After deploying, open the home page, create a world, refresh its URL, and reopen it from My Worlds. A successful build alone does not verify those routes.

## Optional server

Use Python 3.12+ in a virtual environment. From the project root on Windows run

```powershell
python -m venv .venv
.venv/Scripts/Activate.ps1
python -m pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --reload
```

On macOS or Linux activate with `source .venv/bin/activate`. Visit http://127.0.0.1:8000/docs. To exercise HTTP, set EXPO_PUBLIC_API_URL in .env.local as shown in .env.example and restart Expo. WEB_ORIGIN is a server process variable. Set it to the exact frontend origin if different from http://localhost:8081. Never place secrets in EXPO_PUBLIC variables.

## Where to work

Read the [frontend guide](docs/FRONTEND.md) for styling, assets and navigation. Follow the [demo content guide](shared/README.md) to edit lessons without changing the UI.

| Goal | Start here |
|---|---|
| Colors, text, buttons, BYTE, header | src/ui/ |
| Home, library, settings, dynamic pages | src/app/ |
| World preview and actions | src/worlds/WorldCard.tsx |
| Prompt validation and HTTP requests | src/worlds/generate.ts |
| Camera and drag behavior | src/worlds/Canvas.tsx |
| Activity registration and defaults | src/modules/registry.ts |
| Validation and progress rules | src/worlds/model.ts |
| Library state and browser storage | src/worlds/store.tsx |
| Python routes, contracts and provider | backend/ |
| Content used by both runtimes | shared/ |

## Verify a change

Run `npm test`, `npm run typecheck`, `npx expo lint`, `npx expo export --platform web --max-workers 2` and `python -m pytest backend`. Expo lint may offer to install ESLint and the SDK preset on first use. Use `npx expo install eslint@9 eslint-config-expo -- --save-dev` if needed.

See [contributing](CONTRIBUTING.md), [product](docs/PRODUCT.md), [architecture](docs/ARCHITECTURE.md), [modules](docs/MODULE_SYSTEM.md), [BYTE](docs/AI_PIPELINE.md), [database](docs/DATABASE.md) and [roadmap](docs/ROADMAP.md).
