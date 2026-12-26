# Wonderfield V2 roadmap

Follow [project memory](PROJECT_MEMORY.md). See [screenshots and walkthrough](V2-DEMO.md). Keep each pass independently reviewable.

## Foundation 1 · implemented

Return to the Vite dashboard. A question or topic opens a learning path. A reusable road connects single-activity tiles. Keep lessons, cards, quizzes, saves and legacy editing. Offer opt-in localhost providers and bounded teaching preferences. Preserve Expo.

## Foundation 2 · next

Test real Kiro output on unrelated subjects with permission to spend credits. Measure whether learners can tell the difference between starter material and generated answers. Make new map edits operate on one selected stop. Review on physical phones.

## Later decisions

Test a branch in the road only where it offers a meaningful choice. Consider alternate tile art and optional milestone characters after learners can navigate confidently. Add hosted authentication and shared quotas before enabling any paid public endpoint. Leave lore, custom scenery and chat out of the critical path.

## Original team planning reference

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
