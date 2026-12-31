# 03 · Agent 1 / World Engine

[Start](README.md) · [World Design §3](https://docs.google.com/document/d/1bXYmAZfIht28rmUuHUr7zh0OmRUXXjvTpUUYoGlSpXw/edit?tab=t.umeplvonzynq) · Reviewer **Website**

**Goal.** Someone can recognize home, identify their next experiment and explain where a new question grew. Make distant scenery and reachable places visually distinct.

## Geography and travel

| Scale | Visible | Interaction |
|---|---|---|
| Expanse | Regional silhouettes, actual gates, named destination and a home signal | Select a real address to preview a jump. Decorative islands have no interactive outline. |
| Travel | Relay, landmark silhouettes, branch roots, path and one pinned objective | Pan, zoom, use minimap, jump from List or Continue. Keep selected label clear of dock. |
| Inspection | One primary activity, clue and optional nearby details | Open the saved step. Minor examples remain inside the landmark. |

Start with the existing chart and camera. Preserve Expanse’s uniform transform through the far zoom transition. Use its inverse for pointer placement. At 1% zoom, disable precision planting until a destination or List anchor is chosen. Keep existing worlds' native camera scale on read. Give each area a remembered center and zoom. Recompute screen fit on resize without altering map coordinates.

**Overview** always means the learner’s next decision. The Relay is its physical home. First view shows the question, short answer and Continue. Later show the exact unfinished step first. Add a pin, reset layout and contextual panels for Cards, Mission, Mastery, Journal and Connections only once meaningful. Regional Overview filters this same information.

Default to a central archipelago. A journey orders stops, a tree groups prerequisites and a hub groups independent choices. Continent, solar system and floating realms can vary the grouping and backdrop. Preserve the same navigation and graph. Use Open, Guided or Expedition visibility. Only optional interior clues may hide. Always show the coast, named exits and Return.

## Placement order

1. Freeze existing IDs, cells, label space, bridge approaches and paths. Derive new choices from saved seed, family and stable site ID. Decoration uses a separate random stream.
2. Choose task and subject together. Honor explicit family overrides. Persist the chosen [variant](07-art.md). Select a footprint before a building sprite.
3. Prefer a nearby unused site with a clear return line. Reserve its doorway, label, path and interaction area. Reject overlap, disconnected land and blocked paths. Break ties by stable cell order.
4. For a remote region, reserve paired endpoints with destination, purpose and return focus. A portal stays in-world. A gate crosses saves with consent. [Growth](08-growth.md) owns confirmation.
5. Render paths beneath buildings. Put labels, focus and controls above scenery. Never reorder existing positions to make a preview fit. When fully occupied, save the question instead.

## One reusable consequence

Subscribe to checked local outcomes. A qualifying transfer resolves a mission ID once. That lights the bridge, updates Continue and records a Journal link. Reload derives the same state. An optional side quest never changes the original target. A meteor after a trajectory result can offer “Which path fits those observations?” Let the learner ignore it.

For longer routes, five Relay sockets can display Memory, Reason, Change, Connection and Creation. Each opens evidence. Start short worlds with a single objective. Keep Field Kit contextual, Journal chronological and Inventory a compact view of earned objects with origins. XP may light a window. People already have histories.

## Delivery boundary

Own map/generation, map/render and map/art except shared integration files named in [rounds](11-rounds.md). Supply a placement preview, fixed positions and presentation overrides. Learning supplies outcomes. AI suggests intent. Website owns controls and textual equivalents.

Prove a 20-stop crowded map, empty map, same seed reload, neighbor repaint, dead destination, repeated branch, zoom while docked and immediate Eclipse exit. Measure panning on the same phone and desktop before and after. Target ≤33 ms per moving frame at p95 on the test phone, no newly loaded detail art at overview. If missed, cull decorations and defer textures before reducing route clarity.
