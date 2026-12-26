# Wonderfield V2 roadmap

See [project memory](PROJECT_MEMORY.md) for continuation and [demo and screenshots](V2-DEMO.md) for a walkthrough. This sequence supersedes the original schedule below. Keep the first unscripted prediction as the demo’s opening.

| Pass | Implemented | Remaining work |
| --- | --- | --- |
| 0 and 0.5 · Review | Recovered both design briefs and preserved the team checkout. Adopted an illustrated environment, a mechanical Lens and an atlas. | Compare against the original reference sheets with the team. |
| 1 · First island | Lowglass, two gates, water current, beacon, observatory, desktop and portrait art. | Add distinct gate machinery motion if it helps explain the reply. |
| 2 · API and progress | Validated quick and full catalog, four typed activities, preview and save, history, origin labels, legacy storage protection. | Real network and multi-device testing. No cloud sync yet. |
| 3 · Minimax | Choice, keeper, tie, reversal, Lens, Python score, role swap, unfamiliar sled and test design. | Capture the learner’s expected number before revealing the answer in an optional prediction mode. |
| 4 · Worlds | Illustrated library entries, returning saves, settings, WF-001 nickname, hide companion, reduce motion, reviewed example routes. | Extend the art direction to the legacy map editor. Add world title, description, accessibility and reward preferences where useful. |
| 5 · AI | Server-only completion interface and validation with fake clients. The default API serves reviewed examples. | Choose a funded provider, guard access and costs, evaluate unfamiliar subjects and test live. This pass is partial. |
| 6 · Context | Local gate questions, preview and cancel, opt-in tide lab, undo and independent practice. | Attach and remove arbitrary places, preview targeted refinements and implement revision-aware operations for asynchronous editing. |
| 7 · Creative mechanics | Competing rules, explicit Glitch, seeded practice islands, three analogy contexts and Midnight Counter with a CPU timeline. | More hand-built kits and deeper procedural layouts. Measure transfer before adding modes. |
| 8 · Quality | Automated checks and Chromium walkthroughs across screen sizes. | Physical touch, assistive technology, hosted origins, first-time learner study and teammate review. |
| 9 · Review | Launch notes, screenshots, demo sequence, limitations and fallback. | Confirm competition rules and credits, record a backup and authorize release separately. |

## Design priorities after the demo

1. Keep the second shoreline visible. Contrast what a learner expected with what actually happened. An old brass gauge, a missing berth and a map drawn in the future tense can reveal Infinity’s past without a mandatory cutscene.
2. Keep WF-001 stable across firmware revisions and nickname changes. Let players tune tone separately from challenge rules. Explore Student, Rival, Skeptic, Oracle, Blackout and a clearly marked adversarial mode only where they change real decisions. Give every deliberately misleading challenge an exit and a factual correction.
3. Build reproducible regions from versioned seeds, authored landmark sockets, route constraints and scenery kits. Offer map scale, visual density, light, movement, landmark and monolith options after the map remains legible at phone width. Optional paths must never inflate the required count.
4. Keep Ask read-only. Support Explore, Discover, Refine, Expand and “Explain X through Y” through checked configurations. Prioritize counterexamples, boundary changes, inversion, role swap, transfer, causal comparisons and explaining where an analogy fails. Test one unfamiliar topic before claiming broad generation.
5. Preserve guest study, focus tools, direct explanations, undo and personal goals. Avoid making every encounter a quiz. Track successful transfer before building more statistics.

---

## Earlier plan for Wonderfield · next phases for Astra and the team

[Planning doc](https://docs.google.com/document/d/1bXYmAZfIht28rmUuHUr7zh0OmRUXXjvTpUUYoGlSpXw/edit) · [Build board](https://trello.com/b/gNZqgKb1/wonderfield-project-planning-creation) · [Testing board](https://trello.com/b/fhv2itEe/wonderfield-testing-submission)

**Demo goal** — A beginner asks how minimax chooses a move in Python, predicts the opponent’s reply, changes a score, explains the result and resumes the world later.

The current Vite app has a React Flow map, editing, activities, assessments, mastery and local progress. Its generator is a mock. FastAPI serves the Expo sample format. The interactive minimax renderer still lives in Expo. Treat all phases below as proposed work.

## Phase 1 · Agree on one example by Dec 23

- Frontend and backend pair on one Python fixture. Keep the current web map and library. Trace creation from pages/CreateWorldPage through hooks/useCreateWorld to services/ai.
- Map backend key to stable module ID and connections to edges. Retain typed activity config, objectives and explanations. Convert zero-based answer indexes before shuffling. Keep positions, timestamps, XP and progress client-owned.
- Add contract tests for missing targets, duplicate keys, unknown types and invalid answers. Start with the existing Python provider tests. Finish when a reviewed response opens on the web map without modifying older saves.

## Phase 2 · Complete one learning path by Dec 30

- Offer a prompt, optional experience and goal, then a short editable path preview. Keep one clear start action.
- Click or tap any node to open its own activity. Separate drag from click. Back restores the camera and selection. Keep the small-screen list.
- Port the minimax rules and tests from Expo into a trusted web activity. Let the learner change leaf values and see why the best move changes. Verify ties, quiz retries, challenge completion and XP on replay.
- Finish when a learner can complete the sample without a key, close the page and resume.

## Phase 3 · Connect BYTE by Jan 6

Borrow Habit Police’s staged input, validation and retry pattern. A focused prompt can generate immediately. For a vague request ask one skippable question. Use one server-side model client through structured_provider in backend/generation.py. A LangChain adapter is optional. Keep system instructions, learner input and schema separate.

1. Send only prompt and path to POST /api/v1/worlds/generate initially. Version both sides before adding preferences. Validate with Pydantic, then check again at the web boundary. Return safe errors and offer a clearly labeled sample on timeout or quota failure.
2. Add one selected-module refinement with a preview and Apply or Cancel. Send the selected content and learning goal only. Preserve unrelated IDs, coordinates and progress. Reassess only changed questions. Use an operation ID to avoid duplicate branches or rewards on retry.
3. Suggest a single follow-up branch after a missed concept. Require acceptance before changing the map. Never run generated code. Keep credentials off clients and enforce rate and spending limits server-side.

Example BYTE copy

- “What would you like to build with Python?” · Skip
- “Start with a game tree or jump into the code?”
- “The opponent can force a 3 here. Want to try a different move?”
- “I can add a short practice round. Preview it?”
- “I couldn’t build that path. Try again or open the Python sample.”

## Phase 4 · Polish and freeze by Jan 10

Test keyboard and touch, loading, empty states, offline recovery, invalid responses and reopening a world. Protect existing local saves. If cloud sync is necessary, introduce Supabase Auth and owner-scoped PostgreSQL worlds, modules, edges and attempts. Use migrations, same-world foreign keys and two-user isolation tests before enabling sync. Keep guest mode.

## Phase 5 · Demo and submit Jan 10–16

Run the complete journey on both desktop and a phone. Test one unfamiliar subject to demonstrate real generation. Record the minimax demo and fallback, check both production links, document AI use and credits, and prepare the Devpost submission a day early. Defer sharing, Discovery Fusion and extra games until the main path passes.

**First Astra task** — Implement Phase 1 only on a feature branch. Show the fixture and adapter tests, a working web screenshot and remaining gaps. Preserve both Vercel roots, the web visual design and existing browser data.
