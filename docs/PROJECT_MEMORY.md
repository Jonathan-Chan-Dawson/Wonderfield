# Wonderfield project memory

**V5.local** · [Current implementation, verification and limitations](V5-plan/STATUS.md). Follow that handoff for learner-facing names, saved-world behavior and current local preview steps. Earlier records below preserve prior decisions.

Read this before a new pass. Update it with evidence at each handoff. The latest approved interface and study priorities take precedence over earlier planning prompts.

## V4 review after V3.1

The V4 review includes the hex-based Wonder Beacon work below. It uses the shared exploration mask and orbital projection from `7e8b487`, the optional receiver encounter from `3dd2bcc` and the suggestion service from `553676d`. The review base is the V3.1 tree at `52cd8dc`. The separate islands and PixiJS experiments remain outside this release.

The receiver note and Infinity’s correction are authored. The optional `POST /api/v1/beacons/suggestions` request returns three study questions through the same provider limits as lesson generation. The response cannot select map edits or story events. Test with `python -m pytest backend`, then run `node --test tests/*.mjs src/map/**/*.test.mjs src/world/*.test.mjs` in web-frontend. For the Vite browser checks set `WONDERFIELD_TEST_URL` to the isolated local app origin. The suggestion tests use fixed provider replies. Vercel provides the optional same-origin xKiro visitor handler in the web project. Start without a key for local question ideas. Use `tests/browser/visitor.mjs` against a production build for the simulated visitor and audio checks.

## V4.1 · Wonder Beacon and The Second Signal

The delivery branch `feat/v41-hex-wonder-beacon` extends the V4 chart from `4504939`. The separate islands and renderer trials remain experiments.

- Pass A (`cb919eb`) uses the existing world, requests, patches and Journal. From `#/beacon`, choose a spot, then **Try a volcanic extension** and **Preview terrain**. On a map the same tool is in **Field Kit → Place on map**. One connected shelf can grow at an eligible edge of the home chart. A checked lesson adds one authored activity. Moving or refining the same question preserves the checkbox. A changed question is evaluated again. Keep the normal stop limit and protect completed or annotated work from Undo.
- With story enabled, use **Places → Wider view → Inspect signal** after applying. The gold trace and blue socket derive from the latest supported saved home Beacon. The preview has no signal. The optional disclosure is static. Later or Escape dismisses it. Ordinary camera position can persist, and the cue itself writes nothing. Only completing the activity grants its normal 10 XP once.
- Run `node tests/browser/rift.mjs` against Vite on 127.0.0.1:5211 with local Playwright and Chrome. Override WONDERFIELD_TEST_URL, PLAYWRIGHT_MODULE, CHROME_PATH or WONDERFIELD_CAPTURE_DIR as needed. Isolated reviewed Space and Python saves exercise both scopes at 1366 and 390 pixels, with no provider traffic. See also `tests/rift.mjs` for coast, eligibility, score and rollback invariants.

## Infinity · first shared test candidate

The V4 host combines scoped contributions from Living World (aa867c0, optional explanation controls), Experience (b29102f, style and preference preview), and Education (1d3e1ea and fe9c765, rule exercises, generation and shared validation cases). Only the optical bench and checked model are needed from the blue glass experiment. No provider or map is needed for practice.

- From `/#/study`, `/#/beacon` or Discover choose **Try hints without AI**. Under Subject, choose Blue glass or Algebra rules. Compare two reasons for a blue spot, test the red lamp, revise the rule, identify a missing input and predict a new case. These are authored choices. Exiting discards the practice state.
- In Settings → Infinity, open **Customize Infinity**. Each setting has a local example. The request boundary checks each selected enum value independently and drops unsupported preferences. Restore teaching defaults leaves the Live AI switch untouched.
- On a compatible service, ask a question in Study or Discover. **Try another explanation** opens a draft. Edit or remove the excerpt, then explicitly request the new explanation. The method can change while preserving the literal question and hint constraints. No transcript, scores, notes or map data are sent by this path.
- Test with Vite on 127.0.0.1:5173. In web-frontend, run `node tests/browser/practice.mjs --shared`, `node tests/browser/teaching.mjs` and `node tests/browser/beacon.mjs` with local Playwright, Chromium and Python. Teaching uses a FastAPI TestClient with fixed completions. Practice includes a separate pre-standalone schema. The Vite URL alone does not enable the simulated server.

Local evidence at 320, 390 and 1366 pixels includes reasoning, transfer, nested Escape, disabled AI, canceled and invalid retries, preference reload and old-server fallback. Practice at 320 also uses 200% text. The completed FastAPI run made ten explicit simulated submissions per width. Beacon regressions used four intercepted submissions covering rejection, cancellation and two Journal returns. No live generations. Browser emulation does not measure physical phone keyboards or live model quality.

## V4 · Field Kit and regional travel

Run the Vite host on 127.0.0.1:5173. Start at `/#/beacon`, `/#/study` or `/#/create`. A saved chart is authoritative. New Full material can split into connected lesson, recall and challenge routes when the content and prerequisites permit it. Quick and older saves retain their paths. Small and Standard use one area. Large has four and Massive has 36, with on-demand local charts. Additional terrain carries no automatic teaching content. The v1 limit remains 20 activities per save across all areas.

01 integrated the map, regional addressing, position and save guards. 02 supplied question-first Discovery (ff867aa, 2ddfe15, a00a292) and optional field finds (1feb1a4, e559f46). 03 supplied the Field Kit and minimap controls (383655d), permission gate (5a0454e), waymark (9dffd56) and local review (a675beb). 04 supplied independent study and paired teaching checks (ba23a91, 2dc8324, 019a4d9). These are scoped adaptations. No branch merges.

Local evidence includes a reviewed Python world, travel to F6, a moved lunar Beacon, one tried preview, Keep, return to Home, reload, Journal search and both return links. At 390 and 1366, the original chart and module count plus one matched, with less than 0.1 map unit position error. FastAPI used a simulated completion. The source header in those tests exercises the provider branch only. No new live generation was tested. An older running backend may lack Request.activity, Request.context and Guide.length. Check the schema before relying on those paths.

The local teaching checkpoint `16b2b85` includes 04's 019a4d9 validator update, four authored exercises from a7126f1 and compatible parts of 03's e37a5ff length check. The integration also uses 02's a00a292 lunar prompts. Use **Try hints without AI** at `/#/beacon` to try the authored exercises. The older API on 8000 can serve the existing focus path. Its public schema lacks standalone activities and selected context. The UI disables incompatible actions and omits unsupported guide length. No automatic provider fallback or replay runs in the product.

Regression sequence from `web-frontend` with local Playwright and a running Vite server on 5173

- `node tests/browser/beacon.mjs` intercepts provider responses and checks placement, cancellation, Keep, Journal and return.
- `node tests/browser/teaching.mjs` exercises V4 Discover through FastAPI TestClient with a fixture completion. Set WONDERFIELD_TEST_PYTHON to a Python interpreter with backend requirements. It also switches off AI from another tab and checks the existing dialog, direct study and Create.
- `node tests/browser/practice.mjs --shared` verifies all four authored exercises on desktop and two phone widths. The scripts accept PLAYWRIGHT_MODULE and CHROME_PATH when the binaries are installed outside the checkout.

At this checkpoint 143 backend tests, 98 web tests, scoped lint, web typecheck and production build passed. Opening the F6 picker destination to two animation frames took 247 ms at 1366 px and 370 ms at 390 px on this development machine. Treat these as two observations. No physical phone or production benchmark was performed.

## V4 · floating map controls and placement

The local 01 branch now incorporates the approved map-only handoffs. New responsive controls and labels come from 03 through `527ef64`, shoreline details from 02 at `5d19f73` with the ordinary clock wording from `26a0538` and optional Field Guide record from `796bf69`. The Beacon tests adapt 04’s `309c182` to 01’s existing Study component. No branch merges or unrelated product imports.

- Open [the local entry](http://127.0.0.1:5173/#/beacon) and choose Find this spot. On an existing map use Satchel or Place. A valid clearing needs both a survey point and room for the branch. After expansion that site may be full. Both controls offer the same remaining stops. The map uses the current module IDs, chart, progress and Journal. The small brass object previews a placement. Only Keep here saves a new lesson.
- The painted map uses contact shadows, blended soil boundaries and shore shading that retreats around completed stops. Close views keep open space dark. Places contains the map list, camera views and minimap. On phone the stop sheet temporarily reframes the camera. Escape returns from an activity to its trigger, then back to the selected marker and previous camera. Satchel also lists local notes. The optional lake reflection uses the saved settlement seed, remains absent before the bell and disappears with lore off.
- QA used local Chrome at 1366 × 860, 390 × 844 and 320 × 640, plus doubled text and reduced motion. The approved-view comparison replays a previously generated Solstice Daylight Test alongside reviewed Space content. `node tests/browser/beacon.mjs` from web-frontend uses the tides fixture in isolated Chromium with external requests blocked. Set PLAYWRIGHT_MODULE and CHROME_PATH if needed for installed tools. Verified wrong-source refusal, preview, practice, cancel, Keep here, reload, search, Reopen, Show on map, matching placements and focus return. No new live generation. Physical phone performance remains unverified.

## V4 · integrated Wonder Beacon and Discovery Journal

Use [the 01 entry](http://127.0.0.1:5173/#/beacon) and FastAPI on port 8000. The initial integration covered local Beacon changes only. Adapted 02’s 910eb3d and ae2d90a anchored preview and tests, 03’s f1bfbf1 and 480353a search and Journal, and 04’s cee059d focused response checks. No branch merges, remote updates or separate activity API imports. The four branches still own their respective code. Independent website, study and story experiments remain separate.

- **Flow.** Choose a lesson on a saved map or open the reviewed Space starter. Find this spot centers a brass instrument and the lesson together. Place beacon starts an editable question. An explicit request previews one playable activity. Keeping it appends one validated plot and related connection. The Journal reads the existing module question and activity key. Reopen uses `?stop=`, Show on map uses `?locate=`. Both preserve the reviewed origin of the base world and the AI origin of the added activity. Undo removes the entry. No extra database, world copy or generation on return.
- **Live evidence.** One 390 px Chrome run on 01 generated “Why Noon Shadows Change” through xKiro, HTTP 200 with provider source. The location, saved lesson and question survived reload and both Journal paths with one POST total. One summary referred incorrectly to a tilted orbit. The activity itself refers to axial tilt. Use the objective for previews and module descriptions. Validation checks structure and source, not factual accuracy.
- **Replay evidence.** Reused that response at 1366, 390 and 320 px in isolated profiles. Confirmed marker and preview building consistency, camera center through reload, preserved original plots and shoreline, keyboard access, Settings, Journal, undo and unchanged chart on return. The narrower run started at the quiz. 02 separately checked cancel and retry using their hemisphere response. Desktop pan bounds now allow centering coastal stops. The phone minimap starts collapsed.
- **Checks.** 66 web tests, 72 backend tests with a TestClient deprecation warning, typecheck, scoped ESLint (45 files) and production build passed. A regression test covers newer private notes, stale revisions, first score, lesson section order, history and undo. Chrome viewports are emulated. Retain the review checkpoint before more art or a default interface choice.

## V4 · map review

The development-only `#/map-review` comparison uses the same seeded Space map for both options. Trail starts near the current lesson and Atlas at the island. No new art production until review. Chrome checked 1366, 390 and 320 px widths, switch, keyboard, flashcard reveal, exact return, lake, island, zoom and exit. No API requests or world saves in that comparison. See [review rationale](Wonderverse-V4.md#playable-layout-review).

## V4 · grounded Discovery on 01

The brass instrument follows the selected lesson, with a matching List action. The trigger uses `initial` (module ID) and `unwritten=true` with no draft. The toolbar still opens general Discovery. Dry ground, road, village and lesson clearance are covered for 96 placements across 32 seeds. At capacity the marker disappears. Close and Island show an ink-dark edge. Wider view reveals the sky. The river now has tapered banks, stones and riffles, with a painted basin and alpine snow above greener valleys.

Chrome at 1366×820 and 390×844 covered reviewed Space and Python, second lesson by keyboard, same camera on return, cancel, apply, reload and undo. The expansion response was the intercepted tides fixture. Original plots and village survived, and undo restored the chart. This run verified the 01 host, not provider output. This was the pre-integration map proof. The Beacon integration above supersedes it. Keep activity-only requests independent of expansion.

## V4 · direct study before map extensions

Use the [V4 plan](Wonderverse-V4.md) and [education guide](Wonderverse-Education.md). Home links to `#/study` for definitions and `#/study?deck=` for practice. Term links accept `?term=orbit`. The library reuses the reviewed decks and the existing card player. Independent practice has no prerequisites, touches no XP, never completes a world module and needs no server. Live follow-up is an explicit separate action. The optional 04 host props are present. QuickStudy and other work from the separate branches after 73ce9d8 are pending user-authorized integration.

Browser checks at 1366, 390 and 320 covered search, retry, finish, draft, simulated 503 and both entry points. A private recall answer was absent from the outbound test payload. No new live submissions. Reviewed examples remain distinct from provider replies. World Engine has no educational validator edits in progress.

## V4 · lakeside handoff

[The Living World](Wonderverse-V4.md) extends the [V3 playbook](Wonderverse-Playbook.md). 01 owns the map, host, world saves, plan integration and this record. 02 owns interactions, story and Discovery. 03 owns the website, settings and sound. [04 Education](Wonderverse-Education.md) owns lesson content, trusted activities, teaching AI and the paired activity validators. The activity endpoint retains its own limits. Large worlds grow by deliberate expansions.

The 01 host at 2d11d23 includes a generated shore on eligible new maps, seven sites, a list, layered relief, zoom controls, a shared read-only preview, settlement-scoped state and study context. 02's question editor and 03's library and reviewed sample are now integrated locally. Tests exercise 32 seeds, reachability, a dry map, state isolation, reload and undo. Older charts retain their saved geometry. See the plan for pending work. No new provider runs in this milestone.

### First wide crossing · feat/wonderfield-v4

The current V4 branch began at 73ce9d8. Keep stable/v3 and the demo isolated. No further imports between branches. The shared Front in 9d856f1 is optional in VillageState. World Engine validates it at the save boundary and computes a deterministic projection using the settlement seed. 02 is implementing an independent compatible encounter desk. Home, the opposite shore in the fiction and saved worlds have distinct identities.

With an isolated late-story checkpoint on a reviewed Python world, 1366×820 and 390×844 Chrome verified a 70/10 split sheltering 12 streets with one run and a 15/60 split sheltering two with 15 runs. Drag, add, undo, reload and village return passed. The 10,000 units are grouped into 100 formations. These are local fictional outcomes, never assessment results. Projection tests include 40 seeds, repeated points and allocation extremes. The in-session undo stack covers 20 edits. Reload retains the chosen plan.

## Wonderverse · painted map and sound · current V3

Work in the independent V3 checkout. Keep the two deployment roots and preserve old Expo and Vite saves. The Wonderverse playbook, its thinking amendment and [implementation log](Wonderverse-log.md) supersede the dashboard and map assumptions below. xKiro has returned real provider results locally. It can time out. Continue to require an explicit AI action and show the actual outcome.

The learner chose option 2 on the nine-style board, with weathering and luminous details from 1 and 8. Shared atlases now replace the first-pass SVG drawings on new charts. The fourteen region palettes and The Unwritten are different concepts. The latter is an invitation to extend a world. Region edits change appearance without changing activities. Legacy worlds keep their older geography. Music and effects are independent local preferences, both opt-in. Events advance only through map interactions. Study remains free of scenery, autoplay and narrative interruptions.

### Current verification and onboarding

The opening tour is optional. A starter shows a preview before saving and a typed custom question can select Live AI, with explicit submission. Settings has General, Infinity and Sound. The library has search, sorting and world actions. Resume and scores open the appropriate stop. The new gate reservation, deferred prerequisite scoring, first-quiz analytics, sky and cave actions and all four optional events are covered by the latest handoff.

The painted build passed 72 backend tests, 39 web tests, typecheck, build and targeted lint. Verified fresh xKiro paths for medieval stained glass and ocean tides, a follow-up lesson for each, a transient Ask, original geometry after reload/undo and both audio streams in Chrome. Some generation attempts timed out or failed validation. Check factual claims. The rest of this file records earlier milestones.

## Prior V3 handoff

Jonathan chose feat/wonderfield-v3 for passes 2–4. It starts from V2 d6386a8. Leave V2 and main untouched. The protected C:/dev/Wonderfield checkout may show local changes because Git cannot advance its ref from this environment. The independent C:/workspace/Wonderfield-v2 working copy now uses the V3 branch. Check tree equality before future pushes.

Keep the original dashboard, scrolling road, functional minimap and unobtrusive cartoon scenery. Infinity now has six expressive faces. Ruins, an old mill and a stream imply a history without requiring exposition. Fork only when a lesson and flashcards are independent. One activity per stop. Edits target a single title and personal note. Flashcards resurface misses. Quizzes keep first-attempt performance during review. Existing worlds retain IDs and progress.

The requested provider is xKiro HTTPS, model qwen/qwen3.7-max:free. Its server-only key is separate from Kiro CLI credentials. No paid fallback. Local health passed. Network DNS blocked live output verification. Continue with a real quick-path quality check on a connected machine with permission. No secrets or private prompts in documentation. Hosted generation remains off. See V3-DEMO.md.

## Foundation reset · December 26, 2026 · historical checkpoint

Jonathan rejected the illustrated island, Lens, numerical puzzle focus and elaborate robot. Remove those experiences and assets. Vite is primary. Expo and its deployment root remain intact. Use the original cream and forest dashboard with the simple cartoon Infinity. A world is a scrollable 2D learning map. Each stop does one thing. Keep starter topics varied and visuals reusable. Test one small pass before expanding. No automatic merger into main.

Foundation 1 restores topic discovery, a light repeating meadow, numbered hex stops and roads, a map/list switch, and activities in a dialog. Starter topics cover space, the brain, the internet, AI and Python. Minimax remains compatible as ordinary data. Older editable worlds still use their existing editor. Preserve saved progress. Kiro and OpenAI are optional local providers. Guide voice and humor use bounded request options. Clumsy must immediately correct a clearly labeled mistake. The guide itself is local. No free-form live chat. No paid model verification yet.

Working copy for this pass is C:/workspace/Wonderfield-v2 with an independent Git history. Compare trees with remote before pushing. The C:/dev/Wonderfield checkout has a protected Git directory. Keep backend/.env local and ignored. Use README for setup. Run the checks in README, plus browser checks and changed-file lint before release.

## Archived decisions before the reset

- Pass 0 found a Vite/React web demo with local sample creation, React Flow, activities, rewards and browser saves. FastAPI serves reviewed Expo fixtures. It has no live provider. The quick minimax path connects root, lab and final. The lab has [8,2,4,6], distinct from the overview. Keep existing saves and IDs intact.
- Pass 0.5 selected an illustrated wilderness with a miniature centerpiece, atlas navigation and mechanical cutaways. Source concepts include Lowglass, Infinity, the Lens, Floating Island Scenery Kit and Midnight Counter in Jonathan's saved files. Use real interactive controls over art. Keep the first screen playable without an account or model.
- WF-001 is a permanent designation. Infinity is a configurable nickname, replacing Mote in the design. Keep legacy Byte identifiers where needed. Personality, companion visibility and challenge rules are independent. Explicit, escapable Glitch and adversary challenges only. Ordinary teaching always gives accurate explanations.
- A vanished civilization built the surveyor to preserve answers. It began recording questions the archive could not answer. Reveal this history through consequences and optional field notes. Firmware can evolve across releases. Never force a lore tutorial.
- One action per landmark. The Lens switches representations while preserving the experiment. Prioritize predict, play the opponent, change a boundary, distinguish competing rules, transfer to an unfamiliar case and explain where an analogy breaks. Keep progression separate from sightseeing.
- Trusted code controls scores, geometry, rewards and persistence. Later generation proposes validated data only. Keep a seed and version for reproducible composition, readable anchors and optional routes. Preserve keyboard, touch, reduced motion and a direct study route.
- Work toward a clear SyntaxHacks demonstration and a reusable product. Prove Lowglass before adding Midnight Counter, live generation, extra settings or more worlds. See docs/Jonathan-Wonderfield-Plan for both original briefs. The revised pass order is in docs/ROADMAP.md.

## Archived work

Passes 1 through 9 have a local review build. See ROADMAP.md for scope by pass and V2-DEMO.md for launch, screenshots, architecture, demo and remaining tests. Live AI and public release are pending.

## Integration log

- Jonathan later authorized publishing only the feat/wonderfield-v2 branch. Main, merging, deployment and submission remain out of scope. The remote baseline is 78af493 on GitHub. The independent local copy started four commits earlier. A tree comparison verified identical project contents between the local preservation commit and the new GitHub branch snapshot. Use GitHub as the canonical history after handoff.
- Use at most one or two independent contributors when worthwhile. Prefer GPT-6.2 Sol medium/high for development or review, rare GPT-6 Luna high for routine exploration. No additional Astra agents without an explicit request. Lead reviews integrations and visuals.
- Integrated a shared score model, saved survey and illustration, FastAPI wire adapter and study activities, journal and trials, optional rule change and Midnight Counter. First pass through browser review found portrait distortion. A dedicated phone composition replaced the stretched scene. The reviewed API is the default. No live vendor credentials or approved budget were supplied.

## Archived review checkpoint

- The illustrated surface is at / in the hash router. /counter compares scheduling rules. /library preserves previous worlds. Typed study worlds and classic maps share /world/:id. The reviewed island uses wonderfield.lowglass.v1. Existing worlds use wonderfield.worlds.v1. There is no cloud persistence.
- Tests passed for 25 web cases and 13 backend cases. TypeScript and Vite succeeded. A targeted ESLint run covered 25 changed TypeScript files. One installed TestClient dependency warned about deprecation. The web app has no configured npm lint command.
- Browser review used the built files and FastAPI TestClient, with server traffic routed in process. Verified West → East, tie at 4, reversal at 5, keyboard selection, journal 3/3, Lens reload, changed nickname, optional lab undo, rule experiment, scheduling changes and the three-step catalog route through completion and reload. Checked widths 320, 390, 768, 1366 and 1440 with reduced motion. No physical-device, deployment or live-vendor verification.
- Review fixes included dedicated portrait art, avoiding a blocking badge over study entry, unambiguous terrain module naming on Windows and keeping legacy browser saves safe on load failure. A single illustration is not a world generator. The practice atlas composes three deterministic islands, names and scores from a seed. The richer kit pipeline, open-ended dialogue, extended personalities and advanced editing are future work.
- Next priority is an unaided learner run. Look for whether a player can explain the second chooser and transfer it to the sled problem. Keep Creative challenges opt-in and require factual corrections. Proceed with a provider only after a vendor, access limits, budget and server-side credentials are available.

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
