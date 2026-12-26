# Wonderfield V2 review

## Try it locally

Use the feat/wonderfield-v2 branch. From web-frontend run npm ci, then npm run dev with Node 24. Open the URL Vite prints. The first screen and both games work without the Python server or an API key. Use a fresh browser profile for a first visit. Keep your regular browser data intact.

For the study catalog, follow the Python environment setup in the README and run python -m uvicorn backend.main:app from the repository root. Development defaults to http://localhost:8000. Set VITE_API_URL to the API origin before a production build and WEB_ORIGIN to the permitted frontend origin on the server. Both variables are public locations. Never put credentials in Vite variables. The deployment roots remain web-frontend and the repository root.

## A two-minute demonstration

| Time | What to do | What to say |
| --- | --- | --- |
| 0–15s | Pick West at Keeper’s Gate. | “I saw an eight. I got two. Who made the last move?” |
| 15–30s | Pick East and open the Lens. | “I pick a gate. The Keeper picks the lower score. Four beats eight because four is guaranteed.” |
| 30–50s | Raise the West outlet twice to 4. Pick either gate. Raise it to 5 and select West. | “Where is the smallest change that reverses the answer?” |
| 50–75s | Open Keeper trials and Make them disagree. Run 8,2. Swap to 2,8 and run again. | “The two rules agreed before. Now we’ve designed a test that tells them apart.” |
| 75–95s | Open Explore, then Discover and Midnight Counter. Pick round robin, then switch the CPU lens on. | “The same cup is now a process. A one-minute order finishes at minute three instead of seven.” |
| 95–110s | Increase the turn to 6. | “One long turn is enough to erase the advantage.” |
| 110–120s | Return to Lowglass and open the journal. | “We kept the experiment. What would you change next?” |

For a technical review, use Explore → Explore → Minimax in Python → Quick → Preview path → Save and study. Check that the source is Reviewed catalog. Complete the overview, record the right-hand branch at the starting scores and finish the two-question quiz. Reload. Try the full path and a broad Python prompt. A deliberate catalog miss should preserve the draft and offer local practice. Use Tab and Enter for the gates, arrow keys for sliders and Escape to close the sheet.

## Screens from the running app

These are browser captures of the V2 implementation. Text and score controls are rendered by the app. A few labels changed during final review.

| Lowglass | The Lens |
| --- | --- |
| ![Keeper’s Gate](preview/lowglass.webp) | ![Both gates guarantee four](preview/tie.webp) |

| Rule experiment | Midnight Counter |
| --- | --- |
| ![Distinguishing two rules](preview/experiment.webp) | ![Scheduling in a café](preview/counter.webp) |

| Library | Catalog study |
| --- | --- |
| ![My worlds](preview/worlds.webp) | ![Minimax study](preview/study.webp) |

[Phone view after choosing West](preview/mobilewest.webp) · [Seeded practice chart](preview/atlas.webp)

## What the demonstration proves

- The two illustrations of Lowglass, the WF-001 portrait and the café are original generated artwork prepared for this branch. They are static assets, independent of the trusted controls, current, beacon, indicators and animations. The original concept files could not be downloaded in the build environment. The team design briefs informed these new assets.
- The Lens keeps the selected gate, values and outcome. The Python expression returns a score. The evaluator tracks tied choices separately. A newly tuned value can change a preview, but earning evidence requires another choice.
- The seed controls practice geography and challenges. The same chart always offers a tie and both strict winners. The two illustrated scenes are authored. The atlas uses three bounded analogies. The local Ask guide recognizes a small set of gate questions.
- The browser validates the FastAPI response and retains source keys, original configurations, semantic links and provenance. Only prerequisites lock a place. A saved study path uses the existing library and history. The island uses its own small checkpoint, with optional practice excluded from the three core discoveries. No generated code runs.
- FastAPI defaults to reviewed Python and Minimax fixtures. The injected completion interface has tests for structured proposals, reachability, tie claims, malformed output and deadlines. No vendor was chosen or called. A live deployment still needs a server-only client, authorization, per-user limits, cost controls and end-to-end verification. Never represent the sample as live generation.
- No account, cloud sync or deployment is required. The existing map builder still creates local examples. Clearing browser storage loses local progress. Midnight Counter resets on a fresh visit. The optional lab can be removed, but there is no general-purpose conversation editor or multi-step undo stack.

## Verification and handoff

Run npm run typecheck, npm run build and node --test tests/*.mjs from web-frontend. Run python -m pytest backend from the root. The web project does not define an npm lint task. A separate ESLint check used the installed TypeScript parser. The review used headless Chromium against built files and routed API requests through the FastAPI test client because the sandbox could not reach the localhost server. This verifies the rendered workflow without certifying deployed networking, DNS or live CORS.

Before recording, ask a first-time learner to explain why four wins, then solve the sled trial without coaching. Check touch and screen-reader interaction on physical devices. Confirm teammate credits, event requirements and permission to publish. A backup recording, human trials and production sign-off remain open.
