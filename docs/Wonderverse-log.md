# Wonderverse · V3 review

The local working branch is feat/wonderfield-v3. Vite owns the product, FastAPI owns generation and Expo is preserved. [Run the app](#local-review) or inspect the actual Chrome captures below. The W0–W7 sections record the earlier implementation checkpoints.

## Current build

| Scenario | Proof and source |
| --- | --- |
| First visit | [Home](preview/wonderverse/desktop-home.webp), [Infinity settings](preview/wonderverse/phone-teaching.webp). A skippable three-step tour links to a local preview. Opening a map saves it. |
| Live stained glass | [Initial](preview/wonderverse/desktop-rose.webp), [expanded](preview/wonderverse/desktop-expanded.webp). xKiro provided the stops and a glass-restoration lesson. I selected Shadowlands during the preview. |
| Live ocean tides | [Branch preview](preview/wonderverse/phone-frontier.webp), [expanded](preview/wonderverse/phone-expanded-tides.webp). The follow-up asks what changes when the Moon is twice as distant. I selected Cosmic Void for the new terrain. |
| Reviewed Python | [Shadowlands](preview/wonderverse/phone-basalt.webp), [lesson](preview/wonderverse/phone-lesson.webp). The same saved map was repainted fourteen times without calling the provider. |

Both fresh paths and both expansions came through local FastAPI with the configured free xKiro model. The browser opened the new lessons and verified the original positions and completion after reload and after undo. A separate live Ask about the limits of a tidal analogy left the world save identical. Other attempts produced a timeout and an invalid response. Neither was saved. A separately simulated 503 retained the prompt. Schema checks do not certify claims. The glass example included unsupported historical precision and an ambiguous repair question. The revised prompts request explicit assumptions, restrained numerical claims and a single defensible answer. Analogy quality still needs human review.

## Product details

- [Art study and attribution](Wonderverse-art-study.md). Four local WebP sheets supply 27 silhouettes and four mirrored textures. Fourteen climates share the art and vary materials, terrain, light and planting. A saved tile keeps its region owner when another plot appears. The Unwritten uses the same available cell as its preview and accepted branch. The guardian launches a normal quiz. Lesson, recall, card, quiz and minimax dialogs contain no map scenery.
- Settings opens from the hub and both map shells. General includes a local name, default map or list, larger lesson text and reduced motion. Infinity controls the teaching style and humor for future AI requests. Sound has separate switches and gain controls, initially off. The Sound plugin supplied original audio. Two local MP3s in web-frontend/src/audio provide a 68-second loop and five short cues. The browser waits for interaction, lowers music to one-quarter during study and suspends in the background.
- Resume opens the next stop and the first-quiz-attempt link targets that quiz. The library supports search, sorting, map actions and confirmation before deletion. The classic outline editor and older trail renderer stay separate. No account or survey required.
- After the meteor, optional thaw, eclipse and signal storm encounters use completed stops and saved choices. The field guide owns story replay, reversible portal decisions and lore off. A private comparison stays in the world. There are no background AI events or timed penalties.
- Verification passed 72 Python tests, 39 Node tests, TypeScript, the production build, diff checks and targeted ESLint on 41 changed TypeScript files. One TestClient deprecation warning remains. Four 100 ms Kiro mock tests timed out under heavy concurrent browser and build load and passed in the unchanged standalone suite. Browser QA used desktop Chrome and emulated touch viewports on localhost. The full-resolution gallery was kept outside the product tree.

## Wonderverse W0

V3 4923d91, only the two untracked briefs. Baseline 56 Python and 20 web tests passed, typecheck and build passed. Create → expedition validator → studyWorld → StudyPage → TrailMap. Keep React Flow as the camera for map/render and map/art. Pure map/generation owns geography. Backend wonderverse and services own the plan boundary. World operations own persistent changes. Expo stays independent.

## Wonderverse W1

Both woodblock registration and lunar rotation returned live xKiro quick paths in Chrome via FastAPI. See docs/preview/checkpoints/w1-*.webp. New study saves own axial charts. Pre-chart trails keep the existing renderer. The viewport portal shares React Flow's transform. Opening plots now favor a narrower footprint after phone review.

## Wonderverse W2

Added optional v1 WorldPlan, both validators, shared plan fixture and eleven moves. 13 targeted Python tests and three web checks passed. Live xKiro returned plans for woodblock registration and synchronous rotation. A partner analogy drifted to dance and one printing claim was too strong. Tightened instructions. Validation does not certify facts.

## Wonderverse W3

First live expansion rejected. Reduced focused responses to one typed activity and connection reason. Live Moon → libration returned 200 twice. Opened the fourth stop, reloaded with original three plots identical and undid back to three. See frontier, expanded and followup screenshots. Ask is transient. Local changes are titles or region biome, with single-step undo. 14 Python and 4 web targeted tests passed.

## Wonderverse W4

11 targeted study and map tests passed. New charts award 10 XP once. Existing history remains intact. Separate quiz evidence and a 24-hour review suggestion, restored light and next marker. No scenic redesign in study.

## Wonderverse W5

Story trigger suite and typecheck passed. Map-only Field guide carries five captioned signals, reversible containment, replay and lore off. Infinity's expression and Zero's ring share WF-001. Teaching settings and scoring are independent.

## Wonderverse W6

Scenario switch, Sky atlas, optional portal, quiz recall cave and one meteor sequence in Field guide. Seven targeted checks passed. No background generation or timed penalties. Other event types are future work.

## Wonderverse W7

Local V3 checks passed with 70 backend tests (one TestClient deprecation warning), 29 web tests, TypeScript, production build and targeted ESLint on 19 TypeScript files using the installed parser. Twenty seeds exercised replay, land flood-fill, path reachability, spacing and bridge coverage. Chrome checked live creation, Ask with unchanged save, lesson and card expansions, unchanged original coordinates, reload, undo, Zero, lore off, touch, keyboard, notes, older trails, preview cancellation and simulated 503 retry. Added local lesson introduction edits and an optional comparison input. See [the handoff](Wonderverse-log.md) for screenshots, exact commands and limitations. No changes to Expo or deployments.

## Local review

On this machine use two PowerShell terminals. The second checkout name is historical. Verify the branch before editing. The first command uses the existing interpreter and allowlisted local settings without copying keys.

```powershell
Set-Location C:/workspace/Wonderfield-v2
git branch --show-current
node backend/dev.mjs C:/dev/Wonderfield
```

```powershell
Set-Location C:/workspace/Wonderfield-v2/web-frontend
npm run dev -- --host 127.0.0.1 --strictPort
```

Open [Create](http://127.0.0.1:5173/#/create). The default uses reviewed starter lessons. Select Live AI explicitly to submit the prompt, teaching preferences and chosen move. Focused questions also include stop and world titles, anchor key and request metadata. Personal notes stay local. FastAPI validates model data before React renders trusted components. No AI request runs on opening a world. The local xKiro model was qwen/qwen3.7-max:free.

1. Try a short question. Preview and open. Drag or pinch, use the minimap, or switch to List. The initial camera frames up to three stops. Fit shows all. A selected stop opens its activity. Return with Escape or Close.
2. Discover offers three directions from a stop. Ask returns an unsaved answer. Expand makes one lesson, deck or quiz. Check the branch preview and reason before applying. Open new stop reaches it without resetting the camera. Fit, List and Sky atlas also reach it. One-step undo removes the new stop including its progress. A subsequent structural change replaces that undo. A direct title edit clears it.
3. Modify can change titles, a lesson introduction or regional terrain. The thinking menu also accepts plain language and an optional comparison. The eleven moves steer a model. They are not eleven independent simulation engines.
4. Open the top-left companion for scenarios, story replay, lore off, sky travel, the cave challenge, meteor and later encounters. Complete one stop and expand to investigate Zero. Sealing affects the optional portal only. Old pre-chart saves keep their original trail and study tools.

### First-pass evidence before the art refresh

| Run | Proof |
| --- | --- |
| Live W1, woodblock registration | [Desktop](preview/checkpoints/w1-0.webp), [phone](preview/checkpoints/w1-mobile-0.webp), [return](preview/checkpoints/w1-return-0.webp) |
| Live W1, lunar rotation | [Desktop](preview/checkpoints/w1-1.webp), [phone](preview/checkpoints/w1-mobile-1.webp), [return](preview/checkpoints/w1-return-1.webp) |
| Live plan and follow-up | [Moon](preview/checkpoints/lunar.webp), [thinking](preview/checkpoints/thinking.webp), [preview](preview/checkpoints/frontier.webp), [expansion](preview/checkpoints/expanded.webp), [lesson](preview/checkpoints/followup.webp) |
| Reviewed internet path | [Phone](preview/checkpoints/review-phone.webp), [study](preview/checkpoints/review-lesson.webp), [restoration](preview/checkpoints/restored.webp), [skywatch](preview/checkpoints/skywatch.webp), [cave](preview/checkpoints/cave.webp), [discovery](preview/checkpoints/discover-phone.webp) |
| Reviewed space + live eclipse cards | [Zero](preview/checkpoints/zero.webp), [separation](preview/checkpoints/separation.webp), [mobile](preview/checkpoints/branch-mobile.webp), [practice](preview/checkpoints/practice.webp) |
| Original inline SVGs | [Material and silhouette review](preview/checkpoints/kit.webp) |
| Simulated provider busy | [Retry](preview/checkpoints/retry.webp) |

### Recheck

```powershell
Set-Location C:/workspace/Wonderfield-v2
C:/dev/Wonderfield/.venv/Scripts/python -m pytest backend -q
Set-Location web-frontend
node --test tests/*.mjs
npm run typecheck
npm run build
```

### Boundaries

- Chrome desktop and emulated touch, no physical-device or hosted test. Shared wire fixture and injected model results cover each instruction. Live tests sampled only some moves. Output validation cannot guarantee factual quality. In early tests, a registration example overclaimed precision and an analogy drifted to the comparison topic. Check generated examples before relying on them.
- The layout uses a connected solid core, flood fill and one straight downhill channel where space permits. The coast and terrain are procedural. Expansion grows the stored tile collection. There is no chunk streaming. Worlds cap at 20 activities, with local browser storage limits. Duplicate detection uses title and exact question matches, not semantic matching.
- Explicit prerequisites defer scoring while allowing practice. The cave reuses a quiz question or offers a recall challenge. Sky travel connects one saved world or Create. Story events are short, scripted and optional. Browser saves are local. No hosted AI, sync or deployment was enabled.
