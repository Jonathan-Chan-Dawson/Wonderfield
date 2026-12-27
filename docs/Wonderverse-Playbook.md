# Wonderverse • Astra implementation passes

26 December 2026 | Proposal for the V3 checkout | [Kickoff and follow-ups](Wonderverse-Prompts.md)

The first product test is simple. Enter an unfamiliar topic, see a place take shape, follow a question, complete a real activity and discover a route that was absent before. A second unrelated prompt must change both the geography and the learning path. A screenshot of a preset island does not pass.

This proposal supersedes the old island and Lens direction for new work. Preserve V3 saves, study tools, existing deployment roots and provider preferences. These are planned passes, not claims about shipped features.

## W0 • Establish the boundaries first

Read AGENTS.md, README, CONTRIBUTING, docs/PROJECT_MEMORY.md and docs/ROADMAP.md. Inspect current branch, local edits, provider readiness without secret values, tests, both contracts and the actual active map entry. This checkout was on feat/wonderfield-v3 at 4923d91. Respect subsequent work. Record a baseline before changes. Avoid branch resets, remote writes and Expo changes.

Lay out these responsibilities before feature work. Adapt names to current files, create directories with their first real files and avoid parallel apps or empty scaffolding.

| Location | Owns |
|---|---|
| backend/contracts.py and generation.py | Existing validated activities and provider flow |
| backend/wonderverse/plan.py | Typed WorldPlan, region and landmark references, patch validation |
| backend/wonderverse/prompts.py | Bounded provider instructions, discovery and repair requests |
| web-frontend/src/map/generation/ | Pure seeded terrain, routes, placement, reachability tests |
| web-frontend/src/map/art/ | Reusable original assets, palette tokens, sprite anchors, attribution |
| web-frontend/src/map/render/ | Camera, terrain, paths, objects, selection and effects |
| web-frontend/src/world/ | Persistence, apply and undo, later progression and events |
| web-frontend/src/services/ | Typed client and runtime validation beside existing services |
| web-frontend/src/activities/ | Existing registry, learning interfaces and feedback |
| web-frontend/src/common/ | Extend the existing Infinity component where it lives |
| backend/test_*.py and web-frontend/tests/ | Contract pairs, layout invariants and regression tests |

Use Vite + React + TypeScript and FastAPI. Extend TrailMap, trailLayout, Valley and existing list navigation where practical. Start with SVG scenery and HTML controls. Measure before moving dense scenery to Canvas or PixiJS. Keep one camera transform shared by art, hit targets and minimap.

Exit with a dependency sketch, a real minimal contract fixture and passing round-trip checks. Timebox planning. Move directly to visible work.

## W1 • The first visible world

Hook the real Create flow to a seeded map built from any valid existing generated learning path. Let the learner enter their own topic immediately. Exercise the existing local provider if configured and authorized. Preserve the explicit Live AI action. Do not wait for richer provider metadata to draw terrain. Use actual topic, concept relations and a saved seed. During generation show only honest stages. Reveal land, water, routes, structures and labels as data becomes available. Respect reduced motion.

**Make original assets in this pass.** Start with three terrain families (meadow, frost, basalt), water and shore transitions, two tree silhouettes, boulders, a collapsed arch, a small relay, a civic hall, an archive, a tower, a bridge and a gate. One consistent elevated 2D view, upper-left light, grounded shadows, soft ink edges, moss and warm stone, sparse luminous technology. Make the same civic hall read as marble, oxidized metal or sandstone through a material layer. No baked text, topic-specific monuments, full-scene AI backgrounds or exposed hex buttons. Review an asset sheet at map scale.

1. Use axial hex coordinates as invisible placement cells. Seed a coherent connected landmass, reserve a central overview and place region anchors with expansion room. Cluster related concepts. Leave silhouettes visible beyond the starting viewport.
2. Sample low-frequency elevation and moisture. Assign contiguous biome areas. If a river fits, trace downhill to water, resolve sinks or retry, and bridge every required crossing. Space tears are deliberate boundaries with portal links.
3. Place landmarks with footprints and clear entrances. Connect required stops using terrain costs, then add independent forks and optional shortcuts. Flood-fill from spawn. Repair or regenerate unreachable layouts with bounded attempts and a connected fallback.
4. Place decoration last, away from roads, labels and interaction zones. Sort tall objects by their feet. Let art overlap cells. Hide the grid outside developer tools.
5. Fit the start and two choices into view. Keep drag, touch, zoom, minimap, recenter, fast travel, accessible list and return-to-position. Clicking a landmark opens one real activity. Return to the same zoom and selection.

**First review checkpoint.** Capture desktop and phone views of two unrelated custom prompts and one return from study. Verify stable regeneration and readable silhouettes. Give the local preview URL while running, state which content was live, then continue. Do not spend this pass on lore, currencies or new learning formats.

## W2 • Real AI planning and stable saves

AI decides what belongs together and why. Code decides where each tile goes. Extend the current response with an optional versioned plan, retaining old activity IDs. Define Python models in source control. Never execute model-authored Python, HTML or scripts.

| Record | Minimum fields |
|---|---|
| World | id, schemaVersion, generatorVersion, seed, revision, originalGoal, level, timeBudget, scenario |
| Region | id, title, guidingQuestion, allowed biome key, material key, related concept IDs |
| Landmark | id, regionId, conceptId, activityId, assetKey, short title, estimated minutes |
| Link | fromId, toId, relation, reason, required or optional |
| Saved layout | positions, terrain chunks, expansion anchors, camera, progress by stable ID |

Keep first requests small, typically 3–5 stops. Validate both ends, cap sizes, reject dangling IDs and unsafe content, constrain asset enums and handle unknown optional cosmetics with defaults. Detect prerequisite cycles separately from navigable loops. Keep facts distinct from fictional world text. Maintain reviewed mode, xKiro HTTPS with qwen/qwen3.7-max:free when available, and existing opt-in policies. No silent paid fallback. Keep secrets in backend only.

Test two unrelated fresh prompts through FastAPI and the browser, including one non-STEM subject. Inspect factual relevance and activity answers. If blocked, record the precise issue, keep reviewed examples clearly labeled, and test arbitrary provider-shaped inputs separately. No fake live success. Retry without losing the prompt. Reload older saves without moving or resetting them.

## W3 • Discovery is the centerpiece

One composer with context from selection. Ask answers without mutation. Discover suggests a nearby question, a challenge to an assumption and a distant connection. Allow free text. Expand previews a new branch. Modify previews changes to activity, region or world. Distinguish a content edit from a visual change. Never regenerate a whole world for a local edit.

Use a patch containing base revision, request ID, anchor IDs, additions, links and estimated study time. Reuse existing concepts before adding duplicates. Render a ghost preview on the frontier with a one-sentence reason for the connection. Apply once atomically, cancel freely, reject stale patches, provide undo and preserve previous progress. Store new terrain in adjacent chunks with edge continuity. A cross-world portal requires a deliberate choice.

Acceptance test: ask a follow-up absent from the initial prompt, see a new destination, open its relevant activity, reload and undo. Original landmark coordinates, camera, IDs, notes and scores survive. On failure, existing map stays usable.

## W4 • Learning and lightweight progression

A region groups concepts. A landmark opens one primary activity. Nearby objects or a small alternate-action menu can offer related practice. Never force the same lesson/cards/quiz sequence. Reuse supported activities only. A simulation needs genuine domain controls and outputs. Keep scenic art, monsters and character theatrics on the map.

Award 10 XP once per first completed activity ID. One objective at a time. Restore one visible detail, such as water flowing, lights returning or a bridge unfolding. Record mastery separately from XP. Preserve first-attempt scores and delayed review. A boss launches an ordinary assessment with fair retries. No store, grind, inventory dependency or locked study material.

## W5 • Infinity and Zero

WF-001 is the chassis. Infinity is its resident explorer. Zero is the civilization's containment field, distributed through the world. It can take control of WF-001 near damaged relays. Infinity wants every question opened, even dangerous ones. Zero remembers the last collapse and wants to make another impossible by sealing every unknown. Each has a credible motive and a blind spot. The player teaches Infinity to ask before opening a breach and gives Zero evidence that uncertainty can be managed.

| Stage | Trigger | What the player sees or does |
|---|---|---|
| Companion | Arrival | Infinity points out a shortcut and admits one thing it cannot explain. |
| Echo | First restored relay | The reflection turns before the robot does. A second voice says “Route sealed.” |
| Interference | A new branch crosses the field | The infinity display folds into a ring. The map briefly outlines a city trapped inside it. |
| Occupation | Player investigates the relay | Zero speaks through the same chassis and offers to seal an optional unstable portal. Infinity leaves a signal on the minimap. |
| Separation | Player reroutes the signal | Zero appears across the landscape. The player can stabilize, isolate or study the breach. Later scenery remembers the choice. |

Use existing six expressions, one ring motif, distinct posture, captions and motion cues. Store narrative state separately from humor and teaching mode. Script triggers, never random hostility. Keep explanatory help, grading, saved data and required routes reliable. Allow lore off, skip and replay. First release can use one short sequence with reversible choices.

## W6 • Scenarios, events and vertical exploration

Start with Restoration (repair a network) and Expedition (chart connections). Same topic graph, different objectives and visual responses. Later add a loop that resets scenery only, or a rebellion where sealing the field may be the wrong choice. Sky starts as atlas plus one portal. Underground starts as a small optional cave with one challenge. Expand only when the layer creates a distinct action.

| Event | Telegraph and consequence | Learning payoff |
|---|---|---|
| Meteor | Shadow crosses the surface, impact in a free cell, crater remains | Optional unexpected connection or recovered artifact |
| Thaw | Ice cracks after a restored relay powers up | Previously obscured archive opens for review |
| Eclipse | Shadows align and reveal Zero's outline | Compare two conflicting fictional records |
| Signal storm | Two distant towers synchronize | Connect two previously studied concepts |

Use calm, warning, event, aftermath and cooldown states. Start with the meteor. Trigger after meaningful exploration, never during study or immediately after an error. Permit dismiss, reduced motion and later replay. Persist event IDs to prevent duplicate rewards. No destructive changes, forced countdowns or background AI charges.

## W7 • Verify and hand off

Run repository checks including backend tests, web tests, typecheck and build. Exercise phone and desktop, keyboard and touch, old save migration, two fresh topics, identical seed replay, failed provider, discovery cancellation, stale revision, repeated completion, restore, reload and lore off. Check 20 deterministic seeds for reachable destinations, label collisions and legal river crossings. Keep visual proof of initial generation, expansion, return from study and a restored landmark. Report live vs simulated separately. Update project memory and roadmap with measured results and remaining gaps. No pushing, merging or deployments by default.

## Design references

- [GDC on character development and agency](https://www.gdcvault.com/play/1025156/How-to-Create-Great-Characters) informed the conflicting goals and consequential player choice.
- [Valve on dramatic pacing](https://cdn.cloudflare.steamstatic.com/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf) inspired calm periods between optional encounters.
- [Tiled layers](https://doc.mapeditor.org/en/latest/manual/layers/), [Red Blob grids](https://www.redblobgames.com/grids/parts/) and [Factorio terrain](https://www.factorio.com/blog/post/fff-390) inform the rendering and generation split.
- [Vite](https://vite.dev/guide/), [Expo web](https://docs.expo.dev/workflow/web/) and [PixiJS scene objects](https://pixijs.com/8.x/guides/components/scene-objects) provide implementation context. Technology choices here are project recommendations.


## W2 and W3 amendment • Thinking with Infinity

Keep a free-text prompt, at most three contextual suggestions and an expandable menu grouped by Change the view, Change the problem, Test an idea and Connect elsewhere. Use the same move on Create, Ask and branch activities. A chosen move directs both the worked example and the exercise. Natural language also works. Follow sections 03 and 04 of the original Astra playbook for reasoning, with scenery confined to the map.

- **Explain X like Y**. Map each role and causal relationship. Show an assumption, a worked prediction and where the analogy breaks. Test its limit.
- **Learn X through Y**. Use a familiar action to teach the target. Map roles, preserve inputs and objective, compare observable outputs, name an assumption and a limitation. Test transfer without familiar labels.
- **Reverse Learning**. Reveal a concrete result before its explanation. Ask which evidence distinguishes two possible histories. Acknowledge missing information.
- **What If**. State the actual baseline, then a clearly hypothetical alternative and its testable consequences. Distinguish possibilities from facts.
- **Change One Rule**. Hold all inputs fixed, change one assumption, compare predictions before and after and test the difference.
- **Extreme Scenarios**. Test a meaningful threshold, zero or impossible target. Compare a normal case. State the domain of validity.
- **Intentional Mistakes**. Show a clearly labeled misconception alongside its immediate correction and reason. Test recognition of a related error. Never endorse the misconception.
- **Work Backward**. Give the desired output and constraints. Ask which input could produce it. Check by replaying forward and account for non-unique answers.
- **Find the Pattern**. Compare three cases and ask for a prediction on an unseen fourth. Explain alternative patterns and evidence.
- **Challenge My Claim**. State the claim charitably. Test a possible counterexample and explain what evidence would change the conclusion.
- **Cross-Topic Connections**. Identify a structural relationship across fields. Show what transfers, what fails and ask a question applying it to the other field.

Where a comparison is weak, state why and teach directly. Keep assumptions distinct from evidence. A generated answer still needs factual review. Never label reviewed lessons as newly generated.

## Art, frontier and audio amendment

Use option 2 from the nine-direction study. Paint bright, textured land and water with legible architecture, upper-left daylight and paths a learner can follow at phone scale. Retain the weathering of option 1 and luminous blue details of 8. Use shared ground tiles, building silhouettes and environmental props. Compose regions from the saved seed and valid activities. Keep location art on the map and its route preview. Do not attach an illustrated backdrop to every activity.

Choose from Verdant Plains, Frozen Expanse, Shadowlands, Ancient District, Volcanic Rift, Forgotten Desert, Cosmic Void, Fungal Depths, Machine District, Sunken Kingdom, Arcane Highlands, Celestial Gardens, Primordial Wilds and Mirrorlands. Darkness and mystery should never make a label, a route or a control hard to see. Let the learner preview and override an appearance independently of the topic.

Leave a faded, unfinished gate at the edge of the chart. Infinity calls this frontier **The Unwritten**. Ask what might lie beyond. Open Expand with an editable question and the originating stop. Applying the preview grows the saved world. Cancel and undo remain ordinary actions.

Settings are available from the hub and world. Start quietly. Give music and effects separate switches and levels, remember them locally, soften music during study and pause it when hidden. Never require audio to follow the story or interpret feedback. The field guide holds the optional meteor, thaw, eclipse and signal storm. Offer unscored practice on a stop even before prerequisites for credit are complete.

## First visit and preferences

Make the first question useful even when generation is unavailable. Offer a skippable, replayable Infinity introduction and a preview of a real reviewed starter before saving. Let custom questions carry over into Create. When the provider is available, offer the custom path with its name and an explicit Generate action. Never submit on page load. Keep a usable local option when offline.

Give returning learners a shortcut to their worlds, direct resume and links from scores to the matching activities. Keep the name optional. Group settings into General, Infinity and Sound. Keep the choice of story and scenario local to the world. Let users enlarge lesson text, reduce motion, choose a list by default, adjust teaching style, toggle humor and control music and effects separately. Use short labels and always make the current choice visible.
