# Wonderverse V4 · The Living World

**Beyond the Unwritten · Design and implementation playbook**
**Status** V4 work continues on `feat/wonderfield-v4` after the local V3 checkpoint. Check [project memory](PROJECT_MEMORY.md) for tested milestones. The work below includes proposals. The [W0–W7 build log](Wonderverse-log.md) records the playable baseline. Retain the [Wonderverse playbook](Wonderverse-Playbook.md), the [chosen art direction](Wonderverse-art-study.md) and [Astra sections 03–04](Jonathan-Wonderfield-Plan/Wonderfield-Astra-Implementation-Playbook.md) wherever this update leaves behavior unchanged.

**Current priority · study first.** Open a definition or a deck directly from Home, with no world or story progress required. A learner should be able to find an idea, recall it, check it, try again and ask an editable question. Verify the smallest useful activity at phone and desktop widths before extending it. Keep the subject and its evidence central. No army, lore, roleplay, repair objectives, game state, or character dialogue in teaching, prompts, grading, or study progression. Keep the optional backstory in the world. Use the [Education guide](Wonderverse-Education.md) for the instructional sequence. Where earlier plans conflict, this rule takes precedence.

**The first image to get right is the middle panel.** A learner should be able to point to the roof of the observatory above a fishing dock, follow the river out over a cliff, pull back until the entire island fits in their hand, and return to the exact dock. The first time they see the black below the waterfall, they should recognize the village they just left.

**The first map proof is one working settlement.** Give it a real shoreline, a reason for each building to stand where it does and something enjoyable to do with the lesson window closed. The first website preview should use that same place. Keep the current Vite, React, TypeScript and FastAPI roots. Retain Expo as a secondary client. Reconsider native delivery when device-specific work justifies it. A rewrite today would consume the time needed for the terrain, accessibility and save work.

[Baseline](#1-current-build) · [First playable village](#2-the-first-playable-village) · [Terrain](#3-geography-and-art) · [Camera](#4-one-world-at-three-scales) · [Website](#5-the-observatory-and-the-website) · [Create and Discover](#6-creating-and-growing-worlds) · [Learning](#7-learning-worth-returning-to) · [Story](#8-the-broken-circle) · [Handoff](#9-three-agent-handoff) · [Passes](#10-sequence-and-proof) · [Research](#11-design-evidence)

## Current implementation boundary

Start with a question or study a term without opening a world. Discover offers an answer, hint or activity. Sending selected context is a deliberate choice. Never attach drafts, notes, scores, location or story state automatically. The Field Kit carries the Wonder Beacon. The learner can put it anywhere, move it while keeping the question, try an activity and keep the exact preview. Use the saved module ID for every return. Preserve older stop-based entries.

Separate prepared activities from geographic extent. A reviewed or explicitly requested path provides the starting material. Small uses Quick. Standard, Large and Massive use Full and offer 1, 4 and 36 chart addresses respectively. Use Places for direct travel. Keep at most one detailed remote chart active. Existing IDs, the home chart and earlier saves stay authoritative. A remote stop stores an area and local point. Optional linked recall uses one additional activity slot. V1 has 20 slots total. Future growth beyond this needs a versioned regional manifest, per-area validation on both sides, storage migration and quota tests before raising any limits.

## 1. Current build

**Local V4 status.** Open `#/study` directly, or use Home’s Definitions and Flashcards links. Practice and lookup stay independent of a map. An editable follow-up is a separate action. The current 01 host passes learning context and optional review callbacks. Keep the activity-only endpoint separate from Discovery, which requires a starting lesson for a map change.

**Approved 2D map interface** supersedes the earlier navigation comparison for the main world. Keep the live chart, camera and painted pieces. World details hold progress. Journal, Satchel and Settings float at the upper right. Places contains the list, minimap and camera options including zoom on phones. Infinity opens the optional guide. The lower dock switches between exploring, placing and asking. On phones a selected stop replaces the lower controls and gives its real type, title, number and saved status. Closing the details restores the earlier view.

**Placement.** Start with the top-right Satchel or the Place button. Both use the same stop picker and must offer only sites with an available frontier gate and valid ground. Place here on a selected stop is the shortcut. Show the brass instrument at the chosen clearing, including when locating a saved discovery. Keep terrain shading local. Reserve room for the base before distributing trees. Scale the object with the terrain and the label with the display. A preview is temporary until the learner explicitly keeps the activity. Store no duplicate Beacon or Journal data.

**Environmental detail.** Ordinary settlement clocks keep time. The optional lake reflection is derived from the settlement seed and existing bell observation. Respect the story toggle, clip the glints to the current shoreline and leave paths, anchors, accessible names and study untouched. Never require a lake or a story step to create a world or learn.

**Wonder Beacon** starts at [the local preview](http://127.0.0.1:5173/#/beacon) or My worlds. Use the brass instrument or the matching List action to suggest one addition from the selected lesson. Opening checks provider availability only. Preview with Live AI requests a single activity with focus intent expand, current topic and anchor, activity type, request ID and revision. Verify the provider header, plan, count, activity type and actual landing. Let the learner try it before Keep here. Cancel keeps the chart untouched and retains the draft. Persist only a validated change against the current revision. Test reload, undo and an unrelated second subject. Close views keep stars behind the shadow until the learner pulls back. Preserve legible routes, snow on high ground and a reachable way back to the first lesson.

See [project memory](PROJECT_MEMORY.md) for the four owners, separate branch status, scope and test evidence. The large-scale engine designs below are targets. Only the explicitly tested pieces are playable.

### Journal and return

Derive entries from the question on the saved module and its corresponding validated activity. Preserve the source of the base world. Label the new activity as AI generated. Reopening it and locating it on the map are local operations. A saved view can retain the current anchor as well as the pan and zoom. Keep older viewport records readable. Leave ordinary map returns in place. Keep and Show on map are explicit reasons to center a discovery.

The first live proof and corrected device replays are recorded in [project memory](PROJECT_MEMORY.md). The local study and website comparisons remain independent. Use the existing request format on 01. Leave provider effort controls hidden. The [current model page](https://xkiro.com/models/qwen/qwen3.7-max:free) describes off and on, but Wonderfield does not expose an effort choice through its request schema.

### Playable layout review

Use the dev server for [A · Trail](http://127.0.0.1:5173/#/map-review) and [B · Atlas](http://127.0.0.1:5173/#/map-review?view=atlas). They share one reviewed Space seed and the same activity player. The switch is for comparison only. No provider or world save is involved. Compare finding flashcards, revealing an answer, returning to the same stretch of river, finding the lake and returning to the selected stop. Compare the plain title with the restrained star and engraving. Avoid permanent layout settings and additional asset production until the comparison is reviewed.

- [Hornbæk, Bederson and Plaisant](https://www.cs.umd.edu/~bederson/images/pubs_pdfs/p362-hornbaek.pdf) found that most participants preferred an overview. Task accuracy was similar across the two conditions and one map was faster without it. Test a direct close view and a selectable overview on the same geography.
- [Janzen’s virtual route experiments](https://pubmed.ncbi.nlm.nih.gov/16627352/) found faster recognition for objects at decision points. Use a distinctive bridge at a crossing and a clear lakeside destination. Avoid repeating the same attention-grabbing marker everywhere.
- [Esri’s multiscale guidance](https://doc.esri.com/en/arcgis-pro/latest/help/mapping/map-authoring/author-a-multiscaled-map.html) supports grouping detail by scale. Retain the shore and routes at island scale and read full activity titles in the dock when labels would compete.
- [ETH Zürich on relief shading](https://ikgrelief.ethz.ch/design/light-direction/) describes adjusting illumination to clarify relief. Compare ridges and banks together. Preserve a coherent light source and avoid a uniform outline along the entire river.

### Historical audit before the V3 checkpoint

Audit target `feat/wonderfield-v3` in the **working tree** at `4923d91`. At audit time many V3 features were uncommitted, including entire directories. The local baseline commit recorded in section 9 now includes them. A checkout at 4923d91 alone will miss those additions. The default neighboring V2 checkout is a different tree. Local origin is a bundle. The GitHub V3 branch resolved to [58fda2c](https://github.com/Jonathan-Chan-Dawson/Wonderfield/commit/58fda2c817618e27c89701d03e177adeafbdf5f5) during this audit. That object was absent from local history. The local entrance component, CSS and test match the GitHub versions after normalizing whitespace at file ends and line endings. The two added mount lines are present in the locally developed StudyPage, whose full contents differ. Preserve the local integration and ask the entrance owner to reconcile changes by file before any future integration. No second entrance.

| Area | Working locally | Missing or limited |
| --- | --- | --- |
| [Home](../web-frontend/src/pages/DashboardPage.tsx) and [guide](../web-frontend/src/common/ByteGuide.tsx) | Question, optional three-step tour, reviewed sample, resume, daily goal, library search/sort/actions, progress, local name and guide settings | Home carries the whole library. Library redirects home. The robot opens help. No distinct profile menu, clickable landscape, guided sample activity on Home or global conversation |
| [Create](../web-frontend/src/pages/CreateWorldPage.tsx) | Reviewed starters, opt-in live generation, classic editable outline, three or five stops, thinking menu, title and objective preview | Actual study chart built at open. No preview of that saved geography, branch budgeting or file ingestion |
| [Provider](../backend/generation.py) and [client checks](../web-frontend/src/services/expedition.ts) | FastAPI delivers validated data. Earlier local xKiro runs created real stained glass and tide paths, answered a question and expanded both. Timeouts and invalid replies also occurred | This pass made no live requests. AI drafts can contain questionable precision or weak analogies. Schema validation cannot certify factual accuracy. No hosted AI guarantee |
| [Discovery](../web-frontend/src/world/Discovery.tsx) and [changes](../web-frontend/src/world/patch.ts) | Three local suggestion formulas and a region question. Explicit Ask is temporary. Expand proposes one AI lesson, deck or quiz. Modify previews local title, introduction or biome changes. Revision guard, request IDs and one undo | Connection suggestion defaults to music or architecture. Limited anchor context. No persistent knowledge graph across worlds or multi-activity branch acceptance |
| [Chart](../web-frontend/src/map/generation/chart.ts), [art](../web-frontend/src/map/art/Sprite.tsx), [landscape](../web-frontend/src/map/render/Landscape.tsx) | Seeded hidden axial cells, stored owners, roads, bridge spans, optional straight channel, frontier reservation. Four WebP sheets, 27 silhouettes, four grounds, 14 climate recipes | Shallow coast over an enormous water plane. Little terrain relief. No drainage basin, working lake, settlement placement system, underside or persistent exploration shadow |
| [Camera](../web-frontend/src/map/TrailMap.tsx) and [arrival](../web-frontend/src/map/render/WorldArrival.tsx) | React Flow, saved views, simplified distant signs, fit, minimap dots, list alternative, biome-aware weather entrance in the map pane | Camera can leave the island. No continuous local–world–universe view. A viewport-wide cloud cover has yet to be verified |
| [Study](../web-frontend/src/study/Study.tsx) and [story](../web-frontend/src/world/story.ts) | Paced lesson/recall, cards, first-pass quiz and retries, specific minimax lab. Legacy activities remain separate. Five optional story stages, four scripted encounters, cave recall, sky travel, guardian quiz, opt-in music and five cues | No general glossary, rich assignment, free fishing, autonomous ecology, inter-world network or full Void reveal. Going past Echo currently requires an added discovery |
| [Saves](../web-frontend/src/utils/storage.ts) and [world hook](../web-frontend/src/hooks/useWorlds.tsx) | Local browser library, recovery checks, progress and existing chart data | Whole-library writes. Limits of 20 activities and 60 edges in current contracts. No tested large-world migration or sync |

[Current desktop](preview/wonderverse/desktop-expanded.webp) · [Current phone](preview/wonderverse/phone-expanded-tides.webp) · [Study](preview/wonderverse/phone-lesson.webp). These are prior V3 captures. The painted roofs, warm route, readable titles and direct resume are valuable. In the desktop example a roof nearly spans a valley, the river looks like a road and repeated plaques cover terrain. In the supplied site captures the form, metrics and large unused areas have more weight than the learner’s question. Fix the hierarchy and composition before adding more content.

## 2. The first playable village

**Working title · Stillwater Reach.** This describes a reusable type of place. No fixed map, subject, coordinates or special-case save. A history learner may arrive beside an archive, a poetry learner at a listening station. The dock stays a dock.

### One visit, from the ground up

1. **Arrive.** Beyond the mist a waterwheel kicks once and stops. Across a lake a brass dome catches the last light. A rail line vanishes into trees. The first stop, dock and footbridge are legible at phone width. A newcomer can open a real activity immediately.
2. **Wander.** Tap the dock. Choose reeds, open water or the inlet, then **Cast**. Ripples and a text cue identify a bite. **Reel in** at leisure or **Leave the line**. Release a fish, see an illustrated observation, or simply sit. Weather, cover and current change which fish visit. No timed input, streak, loot requirement or wrong choice. Missing a fish costs nothing.
3. **Change the place.** Inspect the mill. A jammed sluice diverts a narrow side channel. Clear the jam or leave it wild. Flow returns to the wheel, reeds move differently, a mechanical caretaker resumes its short trip, a light appears at the research station. The unaltered bank attracts a heron instead. Both choices leave the station reachable, can be reversed and persist on reload.
4. **Notice something strange.** A wake crosses still water along a perfect arc. From the bridge, three submerged teeth line up with breaks in a disused railway. The station has two tide gauges. One responds to the sluice and the other moves a moment before it. A log entry records the observation without declaring its cause. A low-vision inspection gives the same clue.
5. **Learn when ready.** The dome offers a named activity with a book, deck or experiment icon, duration and source. A completed activity restores one instrument. A separate local action can power the telescope for people who only want to explore. A study sheet has no scenery or interruption.
6. **Look up.** Follow the river to its lip. **Look beyond the falls** briefly quiets the wheel. Clouds part, the camera pulls out, the dome holds its position and the lake shrinks to a glint. A colossal ring repeats the pitch of the three submerged teeth. A signal arrives from an apparently dark segment. **Back to the dock** is always one action away.

**First milestone ends after step 4 plus one real study round trip and a static whole-island view.** Prove the landmark positions and three-scale projection early. Save the polished reveal and multi-world navigation for B4. Give testers a direct scale switch even before the cinematic exists.

### Settlement placement contract

| Part | Hard requirement | Variation and readable consequence |
| --- | --- | --- |
| Lake and feeder | Connected water polygon, one resolved outlet or explicit closed basin. A feeder crosses a height break. The proof settlement requires an outlet | Sheltered cove, open shoal and steep bank get distinct water color, vegetation and fish behavior |
| Dock | Walkable bank, free approach and a short normal into sufficiently deep water | Timber, stone or reclaimed rail. Moorings face water. Reserve open water in front of the cast |
| Wheel and sluice | Active flow beside a bank, a usable drop and space for the bypass | Gear, trough and foam align to flow. Save the switch and derive the water, audio and caretaker from it |
| Houses and bridge | Cluster of 3–6 suitable dry footprints along a route above the floodline, entrances facing a path. Cross at a narrow stable span | Empty, repaired or overgrown roofs. Bridge edges meet both banks. Never scatter houses into the lake |
| Dome and station | Visible high shelf, clear sightline from dock, lower station near water, both reachable | Fallen lens, copper arm or tilted aerial. Landmarks occupy small footprints. Restore lights and machinery separately |
| Ruin, wildlife and trace | Ring segment below shallow water, rail ending on safe ground, appropriate wildlife habitat | Submerged arc can be seen through ripples. Animals move between authored habitat points. A signal has visible and text equivalents |

Score candidate lake shores for slope, flood risk, flow, path cost, sightlines, usable area and distance from other villages. Sort ties by stable seed and location. Reserve the whole site and route entries before placing details. Search a bounded set of alternative orientations and banks. If none fit, choose a compatible smaller site or omit it. A lava field gets a cooling station or no village. A proof fixture may request a lake-friendly climate. No production prompt may force a lake or override a saved footprint.

**Proof matrix.** Generate at least three visually different valid lakes, two unrelated subject plans, one dry negative case and a constrained expansion beside a saved village. Test that the same seed and version reproduce all permanent placements, new seeds change shorelines and streets, and walking away, reopening, restoring and undoing a branch preserve the correct local state. Require a continuous route from arrival to each learning stop, dock, mill and lookout. A quiet five-minute visit must be possible with zero questions, provider calls or XP prompts.

## 3. Geography and art

### Choose a painting that can be explored

| Candidate | What survives in the design | What to avoid |
| --- | --- | --- |
| Illustrated road atlas | Legibility of existing routes, accessible list, small-screen clarity | Uniform spacing, huge roofs and signs that flatten distance |
| Drifting archipelago | Dramatic negative space, broken arcs, distant moving lights | Revealing the whole secret at arrival or making every activity its own floating tile |
| **Continuous raised continent** | **Chosen.** The reference’s middle frame controls mass, elevation, climate, river and silhouette. The left supplies materials and actions. The right supplies scale and silence | Three separate backgrounds, three independent layouts or a single hand-authored showcase |

**Art brief.** Keep the option 2 painted silhouettes with worn materials from 1 and luminous accents from 8. Light from upper left. Warm light traces paths and buildings. Blue is for depth, cold water and biological light. Amber grasses mark dry high ground. A limited number of precise highlights lead the eye from wheel to dome to breach. Place moss along damp joints, rust beneath fasteners and a narrow contact shadow below every foundation. Distance reduces local contrast and detail. Vary tree height in groves, leave clearings in shadow and keep tall crowns out of the primary sightline. Make the foreground cliff face visible with strata, undercuts, broken girders and downward teeth. Leave much of the exterior genuinely empty.

Start with three depth bands and one fixed oblique view. For the first art review, aim for a dome around 4–7% of the fitted island width, houses around 1–3%, and at most one full activity sign at island scale. These are composition targets. Keep selectable regions independent of roof size. If silhouettes merge, open a named location with its actions or zoom in before selecting a tiny object. Inspect a monochrome thumbnail. The high peaks, inlet, settlement, dome and ravine should remain distinct.

### Generation order

1. **Separate content from place.** Validate objectives, concept relationships, prerequisites, activity types and aesthetic preferences. The model can suggest an environment. Seeded code chooses terrain, coordinates, entrances and routes. Use separate stable random streams for relief, water, settlement, vegetation and wildlife keyed by version, seed, region and feature. Editing a title or adding a bird cannot move a river.
2. **Shape a landmass before decorating it.** Retain axial cells as hidden neighbors and stable plot addresses. Generate a continuous field across them using broad ridge lines, lower foothills, saddles and flatter benches. Apply low-frequency coastline warping, vary terrace widths, smooth contours across borders. Use a denser rendering mesh where needed. Hide cell borders and avoid six straight coast segments. Existing V3 chart projections remain supported.
3. **Resolve water.** Mark external void by flood fill from outside. Interior depressions are potential lakes. Select spill points, fill unintended pits to spill level and order equal-height cells deterministically toward their outlets. Accumulate upstream area along a directed acyclic drainage graph. Widen trunks downstream, flatten lake surfaces, carve shallow channels and round wet banks. Pin the outlet before carving and recheck flow afterward. A significant drop gets a lip, sheet, plunge pool and mist. Only external drops fade into space. Never draw basalt undersides around an inland pond.
4. **Place climate.** Start temperature from region bias plus elevation. Combine wind exposure, rain shadow and proximity to lake or river for moisture. Blend neighboring plant and material families over transition bands. Use predictable local exceptions, such as geothermal heat, to support unusual regions without a checkerboard. Begin with erosion-inspired cuts, talus and silt. Defer time-stepped fluid simulation.
5. **Reserve settlement and destinations.** Match typed activities to compatible footprints near plausible paths. Give the village enough dry frontage. Reserve a second route out, a look-out and a frontier gate. Find trails with low cost on gentle slopes and high cost near hazards. Cross rivers only at verified spans. Use hairpins, ramps or a short tunnel where needed. Validate all routes before scattering props. A road can be walked freely even when a prerequisite still defers grading.
6. **Render in depth order.** From back to front draw distant mist and rock, side faces, banks, ground, water and submerged relics, route inlays, contact shadows, vegetation and structures sorted by ground contact, near mist and selection. Use occlusion masks for bridges, canopies and tunnels. Fade an occluder on focus. Decorative layers ignore input. Reuse the same visible feature data for hit targets, list, minimap and thumbnails.
7. **Extend at an explicit seam.** Freeze accepted plots, roads, coastline, activity IDs, outlet heights, flow direction and portal endpoints. Keep edge samples and approach points for future joins. Inside the island, extend into reserved compatible space. At an exhausted edge add a headland beyond an uncommitted boundary or a satellite reached by a restored span. Protect any visited cliff and waterfall. Preview uses the exact patch that acceptance commits. If no safe join exists, offer another gate or separate world before spending a request.

### Reusable kit and climate identity

Build families with common anchors, occlusion masks, material ranges and damaged/restored variants. A wall kit needs upper lip, face, corner, underside and joins. A water kit needs shallows, current, bank, foam, plunge and fall. A settlement kit needs foundation, roof, door, wheel, station parts, dock, bridges and rail. Forest clumps, tree crowns and ground cover use different detail levels. Store source dimensions, contact points, dry footprint, hit shape, sorting base, shadow and permitted orientation once. Mirror only light-neutral pieces. Do not mirror a cast shadow or directional flow. Keep original sheets available for old charts and reuse matching pieces on new ones.

| Existing climate | Landform, material and motion to prove | Discoverable trace |
| --- | --- | --- |
| Verdant Plains | Terraces, reed coves, broadleaf copses, pale stone | Mill restarts a caretaker route |
| Frozen Expanse | Snow cornices over dark granite, frozen cataract, wind streaks | One inexplicably warm vent |
| Shadowlands | Tall basalt ribs, cobalt canopies in a sunken ravine, close fog | A second set of lights repeats a path backwards |
| Ancient District | Overgrown stepped courtyards, aqueduct arches and sunken stairs | Two station timetables disagree |
| Volcanic Rift | Breached caldera, cooled shelves and branching lava with dark crust | A pulse below a heat shield |
| Forgotten Desert | Wind-cut mesas, leeward dunes, sun-bleached copper | Glass under sand preserves old route marks |
| Cosmic Void | A local crater with star-glass, unusual reflections and levitating grit | A compass points into the floor |
| Fungal Depths | Sinkholes, overlapping shelves and mycelial glow | Tiny lamps brighten in sequence |
| Machine District | Ravines bridged by rails, moss on gantries, slow counterweights | A cargo lift still returns empty |
| Sunken Kingdom | Flooded terraces, roofs breaking water, mangroves | Bell ropes disappear below the lake |
| Arcane Highlands | Limestone needles, suspended lenses, violet haze | A shadow marks the wrong hour |
| Celestial Gardens | Hanging orchards, stepped pools, high cloud belts | Irrigation flows toward a missing bed |
| Primordial Wilds | Buttress roots, fern valleys, animal trails and mist | Giant tracks stop at a small gate |
| Mirrorlands | Reflective salt flats, split spires and still pools | A window is lit only in reflection |

Prototype the lake valley, snow range, amber highland and blue Shadowlands together first. Later vary elevation, materials, tree silhouettes and weather across all fourteen. Use **Hollow Sea** for a drained basin in Sunken Kingdom, **Fracture** for a failed crossing, **Silent City** for a network junction, **Pale Observatory** for a damaged instrument and **Astral Gardens** for an advanced garden site. Test the **Inverted Expanse** as a reflection puzzle before considering gravity changes. The **Great Ring** belongs at universe scale. Each site earns its place with an action or clue. Defer extra biome enums until needed.

## 4. One world at three scales

Keep one address for every object. Persist a stable universe placement per world, its fixed scale and orientation, a local ground coordinate including height and an optional subcell offset. Project that coordinate with the same transform for all views. In conceptual order, local ground → elevated island projection → world placement → camera → screen. Center camera math on the current anchor to preserve precision far from the origin. Use the inverse ground hit test or a depth-ordered feature index for selection. Avoid a second layout for the far view. Adding a second island must never refit the first into a new position.

| Scale | What becomes readable | Primary actions |
| --- | --- | --- |
| **Local** | Individual plants, fish, broken gears, doors, wildlife, one selected activity | Observe, cast, repair, learn, go to bridge |
| **World** | Entire suspended mass, valleys, layered cliffs, routes, falls, settlements and several climates. Keep the lake, brass dome and one landmark per region | Choose a district, focus next activity, inspect a gate, find the edge |
| **Universe** | Actual saved worlds, the broken containment rings, witnessed anomalies, connections and The Unwritten. Tiny worlds retain geographic silhouette | Return to an anchor, compare subjects, preview a passage, open My worlds |

Regional and continental views are intermediate detail levels of the world view. As a starting heuristic, use projected island width divided by usable viewport width. Above roughly 1.8 show local interactions, around 0.45–1.8 prioritize geography, below 0.45 simplify to island silhouettes. Tune against height, density and phone tests. Add a small dead band before switching back to avoid flicker. Crossfade shared shapes, preserve focus on the selected feature and assign one interactive target during transitions. Prove the same dock projects within two CSS pixels on a return to the same viewport. Keyboard focus follows the destination.

**Boundaries.** Replace infinite ocean with real lakes, atmospheric cloud beneath the cliffs and black depth beyond. For each axis constrain the camera center to the navigable bounds plus a small breathing margin, inset by half the usable screen span divided by zoom. If that interval inverts, center that axis. Also reject a pan into an empty corner of an irregular island. Recompute after resize, sheet open, restore, minimap jump, fit and expansion. Fit to reachable terrain and destinations, excluding decorative off-screen art. A deliberate zoom or **Wider view** changes scale. Dragging into blank space never changes mode.

**Shadow.** Separate discovered, seen and unexplored terrain from incomplete lessons. Store explored cells or patches, reveal near a visit or an explicit list jump and apply the same mask on map, minimap and preview. Offer **Soft mist**, **Deep shadow** and **Off**. Unknown terrain can hint at a silhouette. A ready activity always remains reachable from List. The Unwritten means potential new content. The local Cosmic Void climate is a place on the ground. The Void is outside that ground.

**Map controls.** Desktop has a compact top strip with Back, world and current region, Map/List, Continue and settings. Use a bottom-left terrain minimap with viewport outline and current marker, bottom-right zoom, fit and return controls, and one labeled Infinity control opening Discover. Place a scale breadcrumb at top left inside the map. Avoid duplicating frontier actions. Phone uses a single title row, a reachable bottom action row, a collapsible minimap and one bottom sheet at a time. Respect safe areas. Keep labels horizontal and screen-sized. Provide tap-to-center, pinch, wheel or buttons, arrow pan, plus/minus, fit, Escape and a complete named location list with equivalent actions including fishing. Never capture input while typing. Browser zoom remains available.

**One world is enough.** First show one island, a broken arc and one optional signal. Stars have no world hit targets. With several saves, each island opens its saved anchor. With many saves, cluster only for display and retain search and the ordinary library. A link includes two stable endpoint IDs, the common relation, its boundary, source and explicit consent. Opening a possible connection previews it. Accepting it writes a separate link record. Removing it leaves both worlds intact. A missing endpoint disables travel and offers cleanup. No automatic pairing by title similarity.

## 5. The Observatory and the website

**The website has two jobs.** On a first visit make the promise tangible. On a return make the most useful next action obvious. The observatory is the same brass dome visible above the dock. Use a close view of its lit terrace and the valley at twilight. A reflection in the lake is missing a section. The viewer can sense a much larger setting without seeing the underside or a cosmic map.

### Three Home concepts

| Direction | Strength | Decision |
| --- | --- | --- |
| Sunlit sample valley | The supplied split layout is clear and inviting. A real destination sits beside the question | Keep the layout. The bright stock-adventure mood gives away too little of Wonderfield’s identity |
| Black planetarium | A dark astronomical instrument feels distinctive. It puts saved connections in reach | Reserve the full celestial view for returning learners who have seen the edge |
| **The last lit dome** | A deep green-black foreground, blue mist through empty houses and one tapering golden route focus the eye on a working observatory | **Use this for first visit.** Carry its light and silhouette across Create, preview and map entry |

**First visit is the onboarding screen.** Header, question, one sample landmark and a short optional introduction. No survey, registration, zeroed dashboard or mandatory tour. Lead with “What do you wonder?” followed by “Ask a question. Explore the answer one place at a time.” The visible field label is **Ask Infinity**. **Plan my world** opens Create with the text intact. It makes no provider request. **Visit the observatory · Reviewed sample** opens the existing space starter’s first interactive learning step, unsaved and reversible. After trying it, offer **Keep exploring** with an explicit save or **Back to my question**. Mark sample progress separately until accepted. Show two contextual example questions below. Mark examples that need live generation.

**Infinity is a character with an action.** Its face, a small infinity emblem and the word **Infinity** open a short dialogue separate from the text field. “I found a light in the old observatory. We can follow it, or start with your question.” Offer **Try the sample**, **Help me ask**, **How this works** and **Skip**. These responses are scripted. Keep draft text, return focus after dismissal, make the tour replayable, and never suggest a live chat is connected until the user chooses an available live action. In a world, show the selected stop or site as context and offer the relevant local action first. The top-right profile uses initials or a personal icon, never Infinity’s face.

**Returning Observatory.** Lead with actual world title, most recent recognizable area, one specific next action such as **Resume · The Planets**, and **Enter world** restoring the saved view. Resume goes to the activity. If complete, offer one useful review or explore, with no phantom next stop. Show a restrained strip with recent worlds and a new question. A restored mill turns on the corresponding preview, a closed one stays quiet. Advanced instruments can reveal a signal or a link only after discovery. Personal context stays local.

**My worlds.** Make the current library route a real page with a folded-map icon. Preserve search, sort, rename where supported, actions, progress, recovery and explicit delete confirmation. Preview an actual crop generated from the saved version, terrain, restoration flags and exploration mask. Cache by world, geometry revision, state and theme. Lazy-load visible thumbnails. A legacy trail gets a faithful route thumbnail. Never run an interactive map per card. A card separates **Enter** from **Resume**, identifies Reviewed, AI or Mixed and names its most recent place. Keep a list option. Empty library offers a reviewed visit and **Create world**.

**Progress and profile.** Replace four equally dominant zero cards with one useful next step and a brief guide to what will appear. Later show what the learner can recall, a specific revisit, first-pass history and restored places. Put the week chart and optional XP goal below. Label all numbers in text. Profile opens local name, appearance, progress, saved data and Settings. Say “Saved in this browser” and keep reset or delete separate from everyday actions.

### Responsive shell

| | Wide desktop | Narrow desktop and tablet | Phone |
| --- | --- | --- | --- |
| Navigation | 64–72 px top bar. Home, My worlds, Progress, prominent Create world action, settings and profile. Optional labeled left rail at ≥1200 px if requested | Top bar until content no longer fits. Collapse secondary actions to a labeled menu | Compact header, bottom Home, Worlds, Create, Progress. Inside a map use the map controls instead |
| Home | Full-width scene, 40–45% quiet text zone, real landmark right. Max readable text width about 34 rem | Keep field and dome intact. Stack at content collision | Dedicated portrait framing. Title, field and action before scrolling, dome target below or beside. No desktop crop that loses the dome |
| Create | Question and controls left, persistent geography preview right | Stack the preview after the essentials, before Advanced | One column with reachable submit and visible cost explanation above it. Respect soft keyboard and safe area |
| Study | One reading column around 60–72 characters wide, persistent progress and return action | Allow natural scrolling, preserve the current step | Full-height sheet, readable body, no map motion behind it, keyboard never covers feedback |

Keep forest and ivory typography, oxidized copper edges and a citrus action accent. Try 48–72 px display serif on desktop, 34–44 px on phones. Use the existing sans for actions and 16–18 px body with generous line height. Prefer labeled icons, text links and clear selected states. Reserve chips for short status. Give text a stable opaque or shaded background across artwork changes. Avoid wall-to-wall panels.

**Two selectable appearances.** **Infinity · Dusk** uses a deep pine valley, drifting blue mist and amber lamps. **Zero · Eclipse** uses near-black indigo, oxidized silver, thin cyan outlines and a pale interrupted arc. Show a live sample in Appearance. Before meeting Zero call the second theme **Eclipse** to protect the story. Both keep readable study surfaces and identical controls. A theme never changes answers, affiliation, fog, story choices or availability.

**Settings grouped by intent.** Profile and appearance includes name, theme and navigation. Exploration includes Map/List default, labels, fog, minimap and story/replay. Infinity includes teaching style, humor and what is sent on a live request. Accessibility includes larger text, reduced motion, static atmosphere, contrast and text cues. Sound preserves independent music and effect toggles and gains, off initially. A screen-specific shortcut opens the relevant section. Show defaults and a section reset. Keep settings out of the critical first path.

## 6. Creating and growing worlds

**Show a question and a possible journey.** Replace “Path length” with a plain outcome. Until larger worlds are real, use **Short start · 3 activities** and **Longer start · 5 activities**. Hide unsupported options. Once staged generation and saves pass, present **World size** as planned scope, with a small branched route diagram. Leave difficulty, starting biome, preferred activity, thinking move and time per session under **Advanced**. Size changes scope independently of difficulty. Defer attachments until extraction, privacy, source attribution, limits and removal have owners.

| Proposed size | Branches × activities | Planned total | Ready after first successful live preview | Remaining planned |
| --- | --- | ---: | ---: | ---: |
| Small | 3 × 4 | 12 | 3 | 9 |
| Medium | 4 × 5 | 20 | 5 | 15 |
| Large | 6 × 6 | 36 | 5 | 31 |
| Extra large | 8 × 6 | 48 | 5 | 43 |

Totals count distinct activities. The introduction belongs to the first branch. Shared prerequisites are counted once. A branch is a learning question, not a line of buildings. Only offer as much scope as makes sense for the topic. A single term can open a definition without creating a world. Offer a smaller plan when extra branches would repeat material.

**Before submission.** Keep the source visible. Reviewed uses the actual available catalog count and no AI call. Arbitrary subjects use explicit **Generate with AI**, showing availability and potential cost. Classic editable outline remains accessible. An illustrative terrain silhouette before generation must say “Layout example”. Distinguish it from the actual provisional world. Show a concise prompt example and which parts of the question leave the device. The preview button for a reviewed starter cannot silently switch to a provider.

**After submission.** Show only real states such as requesting, checking content and preparing terrain. Keep a cancel action with an honest note that provider usage may already count. Preserve the draft on error. Offer deliberate retry or an explicitly selected reviewed alternative. A valid preview shows a proposed name, original question, outcome, starting region, first activities, branching outline, sources and one navigable crop of the exact proposed chart. Mark planned routes with hollow lines. Example copy for a medium plan is “5 activities ready · 15 planned. You choose when to generate more.” **Enter world** saves the preview once, using the same seed, coordinates and placements. A canceled preview cannot alter the library.

### What Discover actually does

| Action | Today | V4 rule |
| --- | --- | --- |
| Look closer, Test an assumption, Connect elsewhere | Local wording around the selected title. The region question may come from a provider plan, a reviewed objective or the learner’s prior question | Rank two suggestions using available activity state, a local clue and real candidate worlds. Make the rest available in Thinking. Tapping wording only fills the field |
| Ask | Explicit provider answer for this question. Does not add an activity | Include the selected concept and a bounded relevant excerpt with consent. Offer a separate expansion preview. Never silently promote an answer to curriculum |
| Expand | Explicit live focused request for one addition, then preview, accept and undo | Choose one stop, one small branch or a separate world. Show the connection reason, source, destination and count before saving. Reserve a gate and capacity before calling the provider |
| Modify | Local rename, introduction change or terrain recolor | Show a before/after and scope, preserve locations, and clearly distinguish editing from regenerating |
| Observe, fish and repair | Proposed for V4 | Local settlement actions. No AI request, grade or automatic branch. A clue can offer an optional study question later |

Label reviewed catalog, AI-generated, edited, mixed and simulated QA states accurately at activity level. Keep any fallback user-selected and named. A saved result from a previous AI call is still AI-generated. Do not bill for pan, arrival, previews of saved data, hints from local templates, story, world events or undo.

### The actual scale change

- The current [Python contracts](../backend/contracts.py), [plan](../backend/wonderverse/plan.py), [generation](../backend/generation.py), [web parser](../web-frontend/src/services/expedition.ts), [patch](../web-frontend/src/world/patch.ts) and [frontier](../web-frontend/src/map/generation/chart.ts) share limits. Creation currently expects exactly three or five. A single journey cannot represent an XL outline by changing a dropdown. The local server also limits concurrent requests, attempts per minute and attempts per process. Never work around those limits.
- Introduce a versioned outline containing branch IDs, goals, prerequisites, relation reasons, planned capacity and optional gate IDs. Materialized activities retain the existing validated concept/activity/landmark identity. Planned slots are separate from real ready, completed and skipped entries. No fake progress denominator. A fogged physical place is independent of an unwritten lesson.
- Keep requests bounded. Separate the opening batch from later explicit branch requests. Validate every batch, references across batches, cycle checks and capacity together. Group ready activities by branch for storage and rendering. Preserve the V1 reader. Increase aggregate limits only after paired Python/TypeScript fixtures, storage migration, sensible quotas and 12/20/36/48 tests. Keep per-request limits bounded. Never split automatically into dozens of requests.
- Validate against world ID, anchor, base revision and unique request ID before preview and again on accept. Apply the exact geographic and educational patch atomically. Detect repeated titles/questions and suggest revisiting related material. A double click, stale tab, network failure, invalid payload or late result must leave saved geometry intact. Keep undo scoped. If a new branch acquired notes or progress, explain what would be lost and retain recoverable data before removal.

## 7. Learning worth returning to

Always name the activity and show the learner what they will do. Pair a location with a purpose, using book/lesson, stacked cards/recall, lens/investigation, notebook/assignment, open dictionary/definition and pennant/challenge. An empty house is allowed to be just a house. A guardian is an optional story wrapper for applying an idea on a new example. A failed attempt offers an explanation and another approach. No punishment, lost energy, timed pressure or mandatory battle.

Retain the four working study interactions and legacy modules. Add a lookup that searches terms in the current validated material and displays definition, example and source. Unknown words can open an explicit Ask draft. A new assignment should have a product to create, a short rubric, an editable attempt, an example revealed on request and private self-review. Never claim a human has graded it. A locally computed workshop should expose the model, units, bounds and what it leaves out.

| Thinking move | Interaction the learner can perform |
| --- | --- |
| Explain X like Y | Match roles, predict an outcome and name a mismatch |
| Learn X through Y | Act in the familiar model, see the equivalent step in X and transfer without the metaphor |
| What If | Predict before changing one assumption, then compare |
| Reverse Learning | Clarify swapped roles, changed goal or result-first reasoning |
| Intentional Mistakes | Clearly label a flawed example, let the learner locate and repair it, show the corrected version |
| Work Backward | Reconstruct a sequence from a surviving trace |
| Find the Pattern | Inspect several cases, predict an unseen one and check an exception |
| Challenge My Claim | State what evidence would count against it and compare an alternative |
| Change One Rule | Alter one supported control with everything else held fixed |
| Extreme Scenarios | Test a stated boundary and explain where the model ceases to apply |
| Cross-Topic Connections | Explain one shared structure and one mismatch, then optionally preview a passage |

Keep two relevant suggestions, the expandable menu and natural language. On an analogy record the familiar role, target, preserved action and result, assumption and breaking point. Example for water and routing: a junction divides paths. Water can divide continuously while one discrete packet does not become half a packet on each path under ordinary forwarding. Ask the learner to trace a packet after the water is removed. Discard a misleading analogy or label a story-only illustration. Use typed widgets and local evaluation for controlled models. Provider output cannot define a formula, execute code or change a score.

## 8. The broken circle

**Writer and engineering notes.** Do not expose later states through locked labels, accessibility names, filenames in public menus or thumbnails. The companion narrative playbook owns final beats and conditions. Preserve the existing Companion, Echo, Interference, Occupation and Separation saves.

- Before the collapse, discoveries could open physical territory. WF-001 is a chassis. Infinity seeks possibility. Zero is a distributed intelligence charged with keeping passages safe. The two can appear to be alter egos when they speak through the same body. Let a reflection move first.
- The catastrophe separated a network into isolated worlds. An empty village can be evidence of a successful evacuation. Keep the hypothesis of other survivors open. A kettle is cold, an instrument still writes and a second tide gauge answers early. No human quest giver is needed. A recorded voice or reply can arrive long before a visible person.
- Give Zero a defensible fear. Opening a damaged return route may carry the very failure it was built to contain. Zero can close a fictional optional conduit. The harm of keeping it shut is that a settlement may still be waiting. Let the player test a signal, keep a passage shielded or reopen it, inspect consequences and revise the choice. “I have heard this signal before.” “Then listen to the part that changed.” Keep the possibility that Infinity requested the seal as an unresolved late clue.
- Legends start with physical evidence. A bronze-backed lake creature could be a maintenance device. A dragon’s tracks may lead to a warm air duct. The tale of the last train differs at two stations. Let observation, imagination and evidence coexist. Mark fiction and never use it as a factual citation.
- Infinity uses an open warm loop and an eager, occasionally mistaken suggestion. Zero uses a closed cool ring and a short precise warning. A suspected Negative leaves a narrow absence where a connection should have been. Keep the cause uncertain. A missing fictional road has a separate ID from every real curriculum edge. No story event hides answers, changes grades, deletes saves, prevents questions or requires paid generation.
- Dormant, responsive and revealed geometry share attachment points. A bearing under the lake, a road conduit and a planted arch become legible together. At a later encounter the Pilgrim’s walking supports articulate below the island and the Warden aligns protective rings. Viewed from the bridge, a moving shadow and a paired light signal the change. Pulled back, ranks of hollow sentinels face outward. A choice reroutes the signal. Returning to the bridge shows the same consequence. Save only the choice and phase. Derive poses from stable pivots and a deterministic phase. Reduced motion shows still poses. Future engine families require a distinct interaction before production.
- Sound begins in silence by default. Preserve the existing independent channels. A quiet mill and wash can recede as the camera pulls out. Fade to a short gap at the edge. An optional bell has a matching visible pulse and text. No duplicated audio contexts or autoplay. Narration can be replayed, skipped or switched off. No penalty for silence.

## 9. Four implementation leads

The four leads share V3 at 7f2aa13. Education builds from 075e6c4 with the initial study work included. Use one writer per file, isolated worktrees and local commits. Before each milestone read the authorized peer’s latest relevant update. Send path, compatible signature, test evidence, remaining risk and commit only when something changes. No direct edits to another tree. No automatic push, merge, deploy or remote writes.

| Owner | Files in web-frontend/src unless stated | Boundary |
| --- | --- | --- |
| 01 World Engine · 5173/8000 | map/, pages/WorldPage.tsx, App.tsx routes, types.ts, world/interaction.ts and patch.ts, study/StudyPage.tsx host, study/Sheet.tsx and studyWorld.ts, save handling, world and plan validation, integration | Projection, generation, rendering, world state and final QA. Owns this playbook |
| 02 Living World · 5174/8001 | world/living/, Discovery, FieldGuide, story, events, thinking menu and investigations, dedicated tests | Behavior, Infinity, Zero and narrative. No direct writes to geography, camera, audio mixer or storage |
| 03 Experience | AppShell, dashboard, Home, Create, library, progress, website styles, onboarding, global settings/preferences and audio | Consumes a read-only preview, preserves local audio preferences and cue API. Coordinates navigation changes with 01 |
| [04 Education](Wonderverse-Education.md) · 5176/8003 | study/Study.tsx and scoped study UI, activity registry, teaching prompts, Python generation, assessment and feedback | Maintains activity validation in backend/contracts.py and src/services/expedition.ts with fixtures. Coordinate schema edits with 01 before changing shared files. |

### Approved boundaries

- Shared local V3 base **7f2aa13a1f6dd26ba8464cb91bf66d45cb37518a** captures the audit above. The [interaction types](../web-frontend/src/world/interaction.ts) are in **e4e66b6** and optional draft in **ac22fb6**. Experience art is **95a2e4d**. These hashes are local. Maintain the difference between a working checkout, shared baseline and GitHub.
- 01 supplies a stable site ID, settlement ID, kind, neutral label, deterministic seed, lore preference, validated state and change/close callbacks. 02 supplies a default VillagePanel body and parseVillageState. The host keys the sheet by site ID, validates the active settlement and save version, owns focus restoration and exposes actions from map and list. Missing state defaults to idle. Observations are deduplicated bounded IDs. Workshop settings are local drafts. Only wheel state changes water and machinery. An explicit onDiscover action opens an editable, bounded question. Never pass private notes or journal.
- 02 derives scene from local state and story preference. 01 paints the allowed result at matching scales. The scene is cosmetic to study. For A1, Study can receive the current resolved plan on charted worlds. For A4, Discovery can receive an optional initialQuestion. Both must work without these props. Audio uses the single cue API for open, signal and completion with visible equivalents.
- 03 uses the default WorldPreview from map/render/WorldPreview with a read-only world prop. The proposed world and saved world share a chart. A legacy map keeps its trail. Lazy mount only near the viewport. Ask 01 for a route update. Use the catalog and provider health before advertising generation.
- Proposed expansion catalog targets 120 distinct reusable features, staged across landforms, water, wildlife, settlements, machinery, transport, signals, celestial structures and anomalies. Give each a silhouette or behavior, terrain conditions, exclusions, rarity, detail threshold and spoiler state. A new color, rotated copy or name alone never counts. A typical island should show only a small compatible subset. Publish tested coverage separately from design targets.

### A front the learner can shape

This optional map investigation follows direct study. Compare two routes before refining regional effects and individual units. An earned encounter opens the same editable corridor on the map and in the accessible formation desk. Place, move or remove up to six beacons between the home island (26,58) and the far shore (77,35). Save integer percentages in the settlement frame. Split the total between guards, wings and the remaining relays, and direct protection toward homes or the passage. Compare two plans on one seed. There is no winning arrangement, timer or required upgrade. Undo should restore a prior order independently of learning and expansion history. Paint the Warden out of coordinated sections built by many guardians with asymmetric moving gaps. Never substitute a rigid ring. A physical story location must be distinguishable from an actual second saved world.

### Returning to the crossing

Keep an actor’s identity, orders and appearance separate. The same settlement bridge has one guardian on watch. Four obsidian plates hang clear of the ground around a cyan opening. In flight they unfold into the Veil with paired filaments. On patrol the wings fold into a Mourner’s long hooded mantle. The compact Null is smaller than a doorway. The same chipped gold edge and opening identify the unit. Use the existing village scene and settlement ID for the first encounter. Keep late states out of early descriptions, navigation, thumbnails and markup. Disabling lore conceals them and retains prior choices.

The cold edge of a second sun rises behind the ridge. The Pilgrim carries the existing terrain on jointed supports. Pulling back reveals the Warden as concentric interlocking ranks with a continuous aperture through which a passage can be opened. Reuse sector geometry for distant units. A decision at the observatory or submerged ring changes the route home. Show its consequence at the dock. Preserve all educational progress during replay. Offer instantaneous travel, a motion bypass, and the location list at every scale.

### Save and rendering decisions

Keep existing V3 coordinates, chart and request IDs. Older worlds without a settlement stay valid. New sites have stable addresses independent of titles. Persist only trusted, bounded state keyed by world and settlement. Keep ambient animation time and hover transient. A reversible story choice and structural undo are independent. Scope camera preferences by world and viewport. Future engine placements compose with local coordinates instead of rewriting them.

Before increasing aggregate capacity, benchmark whole-library writes. Move large worlds to per-world IndexedDB transactions with a revisioned index. Parse and copy old records, round-trip check charts, activity IDs, source, history, notes, template choices, undo and evidence, then switch the active reader. Retain the original backup, protect against stale tabs, failed writes, interrupted upgrades and corrupt records. Never silently replace a newer save with the older backup. Avoid persisting art blobs when a projection can be regenerated.

Keep React Flow for the camera, SVG for scenery and HTML for focused actions. Benchmark 3/5/20 activities and future 48, plus 1/10/50 saved worlds. Compare cold load, input lag, long frames, decoded image memory and active DOM count. Cull off-screen detail and cache distant contours first. If measured paint costs still miss the budget, move static textured layers to Canvas behind the same transform and accessible overlays. Evaluate WebGL only if batching and effects justify the cost and fallback. No renderer rewrite by assumption.

## 10. Sequence and proof

| Pass | Deliverable in dependency order | Acceptance gate |
| --- | --- | --- |
| B0 | Read, inspect, protect V3 and agree contracts | Isolated trees, evidence of local vs remote history, unchanged Expo, paired baseline checks |
| B1 | First village placement, visual kit, bounded view and quiet interactions. Website can progress separately | Three varied lakes, negative dry case, restore, cast, study and return. Capture desktop and phone at both scales |
| B2 | Terrain connections, readable biomes, camera, entrance, actual previews and larger feature library | Multiple unrelated topics preserve distinct coastlines. No visible seams, covered action or broken crossing. Compare all climates |
| B3 | Expansion, exploration history, fog, persistence and larger staged plans | Existing geography unchanged after accept, reload and undo. No accidental provider request, corruption or locked learning. Gate Large and XL on migration |
| B4 | Atlas, first optional edge reveal, two engine poses and deliberate links | Dock → island → Void → choice → same dock. Confirm old camera, saved state and reduced-motion path. Check fresh saves for spoilers |
| B5 | Mystery, restoration, creatures and reversible consequences | Both paths leave visible evidence. No lore changes grades. Test with story off and without a provider |
| B6 | Discovery relevance, learning moves, workshop and revisit | Correct novel transfer task, analogy boundary and wrong-answer recovery. Compare reviewed and generated samples separately |
| B7 | Cross-system polish, audio, accessibility, performance and proof | Complete the review matrix, record limitations, update memory and local handoff. No automated release |

**Review matrix.** Use a clean profile, a legacy save and a returning learner. Capture Home and guide, Create, error, review, library and confirmations, progress, profile and settings, map, list, minimap, fog, every site, each activity, results, Discover tabs, branch preview, undo, event and return. Pair desktop 1366×820 with 390×844 touch. Also inspect 320 CSS px, landscape, keyboard, 200% text, screen reader names, reduced motion, silence and constrained devices. Keep late story captures in a clearly separate spoiler section. Index captures outside the production bundle. Real phone tests and simulated viewports are different.

**Engineering checks.** Run the README Python and Node suites, web typecheck, scoped lint, production build and diff checks. Add deterministic property tests for reachability, duplicate IDs, wrong revision, placement and flow. Test unrelated topics including humanities, legacy data, provider failure, cancellation, hidden calls and cross-tab conflicts. Name the source of every demo. Earlier live acceptance is evidence for that version only.

## 11. Design evidence

These are sources for the design decisions. The village, numerical budgets, story beats and visual treatments are Wonderfield proposals.

| Evidence | Application and check |
| --- | --- |
| [Nielsen Norman Group on homepage hierarchy](https://www.nngroup.com/articles/homepage-design-principles/) and [Apple on optional onboarding](https://developer.apple.com/design/human-interface-guidelines/onboarding) emphasize purpose, action and learning through use | A first visitor can describe the product, start a question or try a real sample, and skip the tour without seeing it again |
| [Chrome Music Lab](https://musiclab.chromeexperiments.com/About) offers hands-on browser experiments. [Duolingo’s home redesign](https://blog.duolingo.com/new-duolingo-home-screen-design/) makes a next step explicit | One functional first interaction, one specific Resume target, optional wandering. Test a first-time and returning journey separately |
| [Android adaptive navigation guidance](https://developer.android.com/develop/ui/compose/layouts/adaptive/build-adaptive-navigation) changes navigation with available space | Borrow the adaptive principle. Test a short top bar on wide web, an optional rail and reachable compact navigation with no loss of current state |
| [Mobius Digital on intentional wandering](https://www.mobiusdigitalgames.com/news/the-intentionality-of-wandering) and [Adam Robinson-Yu on landmarks](https://www.gamedeveloper.com/business/road-to-the-igf-adam-robinson-yu-s-i-a-short-hike-i-) describe giving players enough evidence to choose a detour | At a fork, the tower, water sound or broken track gives a reason to choose. Test with labels and sound off |
| [Amit Patel on terrain](https://theory.stanford.edu/~amitp/game-programming/polygon-map-generation/) and [drainage alternatives](https://www.redblobgames.com/x/1723-procedural-river-growing/) relate coastlines, elevation, water and moisture | Make water and shelves constrain placement. A cove can host the mill. A dry mesa gets a different site |
| [NASA Eyes](https://science.nasa.gov/eyes/) presents multiple scales of real destinations. [MapLibre camera expressions](https://maplibre.org/maplibre-style-spec/expressions/#camera-expressions) change layer appearance with zoom | One geometric anchor, different detail at each scale. Return to the same bridge after a camera round trip |
| [React Flow viewport](https://reactflow.dev/api-reference/react-flow) and [MiniMap](https://reactflow.dev/api-reference/components/minimap) expose bounds and interactions. [MDN Canvas guidance](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas) discusses layers with different update rates | Profile current rendering first. Exercise fit, drag, keys, minimap and resize against shared limits |
| [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) supports transactional storage of structured objects | Test migration with insufficient quota and conflicting tabs before expanding capacity |
| [Institute of Education Sciences practice guide](https://ies.ed.gov/ncee/wwc/PracticeGuide/1) recommends retrieval and explanatory questioning | Offer recall, explanation and later application without forcing a test on every landmark |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and [drag alternatives](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) | Target AA. Normal text contrast at least 4.5 to 1, large text and meaningful nontext indicators at least 3 to 1. Aim for 44 CSS px hit regions with visible focus and a single-pointer alternative. Give automatic movement a pause or static option |
| [Core Web Vitals](https://web.dev/articles/vitals) evaluates real use at the 75th percentile by device group | Target LCP ≤2.5 seconds, INP ≤200 ms and CLS ≤0.1. Report local lab observations separately. Aim for steady 60 fps desktop and a 30 fps floor on the test phone during pan |
