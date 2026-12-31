# Expo prototype · secondary

Use [the Vite app](../web-frontend) for new frontend work. This prototype preserves the original mobile interaction model and minimax simulator. The legacy Vercel project still builds it.

Run the following from expo/ with Node 24.

```sh
npm ci
npm run web
npm test
npm run typecheck
npx expo lint
npx expo export --platform web --max-workers 2
```

Leave EXPO_PUBLIC_API_URL unset for the offline demo. For the optional API use .env.local and follow the [root README](../README.md). Progress is saved locally with AsyncStorage on native and web. Older wonderfield.v1 browser libraries are retained. A development build needs rebuilding after installing the native dependencies.

- src/app/ contains Expo Router screens. src/ui/ holds controls, colors and BYTE.
- src/dashboard/ owns discovery and creation. src/study/ owns matching and focus sessions. src/map/ owns the interactive canvas and list.
- src/services/storage.ts serializes device writes. src/services/catalog.ts adapts an offline snapshot of web-frontend/src/data/topics.ts. Refresh services/topics.ts from that source when curricula change. The four extra subjects run locally. Python and minimax still use the shared reviewed samples or FastAPI.
- src/worlds/ handles generation, validation and local progress. Fit uses node bounds. Drag coordinates are world-relative.
- src/modules/registry.ts pairs each supported type with its renderer and completion rule. Match config schemas in src/worlds/model.ts and ../backend/contracts.py.
- shared/ is the reviewed demo catalog used by Expo and FastAPI. First keyword match wins. Keep minimax ahead of Python. Quick paths reference three existing keys in order. Register new fixtures in shared/topics.json, src/worlds/generate.ts and tests/demo.mjs.
- Keep keys stable when expanding a world so older attempts still resolve. Try a wrong answer, retry, add a deck, then reopen from My Worlds.

