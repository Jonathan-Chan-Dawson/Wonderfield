# Wonderfield project memory

Read this before a new pass. Update it with evidence at each handoff. Latest direction from Jonathan on December 26, 2026 takes precedence over earlier planning prompts.

## V4 · lakeside handoff

[The Living World](Wonderverse-V4.md) extends the [V3 playbook](Wonderverse-Playbook.md). 01 owns the map, host, world saves, plan integration and this record. 02 owns interactions, story and Discovery. 03 owns the website, settings and sound. [04 Education](Wonderverse-Education.md) owns lesson content, trusted activities, teaching AI and the paired activity validators. The activity endpoint retains its own limits. Large worlds grow by deliberate expansions.

The 01 host at 2d11d23 includes a generated shore on eligible new maps, seven sites, a list, layered relief, zoom controls, a shared read-only preview, settlement-scoped state and study context. 02's question editor and 03's library and reviewed sample are now integrated locally. Tests exercise 32 seeds, reachability, a dry map, state isolation, reload and undo. Older charts retain their saved geometry. See the plan for pending work. No new provider runs in this milestone.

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
