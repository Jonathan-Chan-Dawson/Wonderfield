# Wonderverse V4 · Education playbook

**Owner 04 · Education**  |  **Starting point** `075e6c4`  |  **Scope** Vite activities and Python educational generation

A learner should leave a landmark able to do something they could not do when they arrived. Ask for an observable action, give a useful response to the learner's attempt, then offer a different example that tests the same idea. A learner can also ask a quick question and leave without starting a course.

This is the delivery plan for the education portion of [V4](Wonderverse-V4.md). Keep [Wonderverse W2–W4](Wonderverse-Playbook.md) and the [original Astra playbook, sections 03–04](Jonathan-Wonderfield-Plan/Wonderfield-Astra-Implementation-Playbook.md) for the thinking moves. The [story playbook](Beyond-the-Unwritten-Playbook.md) contains spoilers. Keep its hidden facts out of teaching prompts and accessibility text. This four-person ownership update supersedes the older three-person division for study work. The E passes below describe proposed work unless a baseline or a check is explicitly identified.

## 1. Who owns each decision

| Lead | Responsible for | Interface with Education |
| --- | --- | --- |
| 01 · Wonderverse | Geography, procedural terrain, routes, camera, map effects, world schema and saves, V4 integration | Owns `StudyPage.tsx`, `Sheet.tsx`, `studyWorld.ts`, `types.ts`, routes and world patches. Supplies current module, optional resolved plan and module list. Handles accepted completion, score, review, focus and return to the same position. |
| 02 · Living Universe | Character voices, lore, mysteries, environment, investigations, reversible events, Discovery and thinking menu UI | Owns `world/living/`, Discovery, Reasoning, FieldGuide, story, events and `common/Thinking.tsx`. Sends a selected move or natural-language question only after an explicit choice. Fiction can motivate an exercise. It never supplies a factual answer key. |
| 03 · Experience | Website, navigation, onboarding, library, Create, profile, settings, sound, shared controls and accessibility | Uses the exported Study component for a reviewed sample. Owns site presentation and preference controls. Receives accessible labels, reduced-motion needs and supported choices from 04. Owns no internal activity layouts. |
| 04 · Education | Pedagogy, learner-facing activity UI, assessment, feedback, local investigations and educational AI in FastAPI | Owns `study/Study.tsx`, `StudyTools.tsx`, `Instrument.tsx`, `folio.css`, scoped lesson styles, `activities/`, educational generation and related tests. Preserve existing consumers and classic sessions. |

One writer per file at a time. For changes to shared `backend/contracts.py`, `backend/generation.py`, `backend/wonderverse/prompts.py` or `web-frontend/src/services/expedition.ts`, publish the smallest example request, accepted reply, rejected reply and compatibility plan. Coordinate the editing window with 01. Typically 04 changes activity validation and educational generation in both languages together, while 01 handles plan geometry, top-level fields, providers and persistence. Preserve the old contract until both consumers can read the new one. Never start an independent second provider stack.

Each lead works in their own checkout. Ports by owner are 01 5173/8000, 02 5174/8001, 03 5175/8002 and 04 5176/8003. Use a separate test profile and loopback configuration. 04 works on `feat/wonderverse-education`. Confirm the checkout and branch before editing. Worktree files do not synchronize automatically. At a milestone publish the commit, affected paths, interface or sample, checks, screenshots, remaining risk and requested action. Read the relevant peer handoff first. Use chat messages only where authorized. 01 coordinates integration and shared project memory. Keep local commits reviewable. No automatic push, merge or deployment.

## 2. What a learner experiences

A **world** holds related regions. A **region** asks a useful question. A **landmark** opens one primary activity with an explicit verb and purpose. A **thinking move** changes the task the learner performs. A **tool** supports a step inside that task. A simulation can live inside a lesson without becoming a new network format.

- **Ask** gives a short answer or example with no automatic change to a world.
- **Explore** starts with one achievable goal and the first useful action. Offer a list equivalent to the map.
- **Discover** offers a nearby question, a challenge to an assumption and a distant connection. Let the learner edit a draft. Expand or Modify requires a preview and deliberate acceptance through 01's existing patch path.
- **Study** opens in the same location with a clear exit, accessible progress and one main action. Keep landscapes and dramatic interruptions on the map. Give examples, optional hints, reference material and notes when useful. Preserve the learner's question on error.
- **Return** offers a fresh case or later review. A story event, journal entry, elapsed time or animation cannot establish mastery.

**Worked example.** A learner asks to learn routing through water channels. First, let them divert 30% of an inlet of 8 L/s. They can observe 5.6 L/s at the wheel and 2.4 L/s at the reeds. Ask what carries across to a network junction. A route chooses a way forward, but an individual packet ordinarily follows one outgoing path. It does not become two fractional packets at this junction. Remove the water metaphor and ask which next hop a packet would use given a small, explicit forwarding table. Accept a correct explanation independently of wheel restoration. If there is no valid model for the comparison, explain directly.

## 3. Module inventory and selection

**Baseline at the handoff.** The generated-world payload supports exactly four activity types. Classic editor tools and optional lesson controls do not expand that list. Keep the existing discriminated union, local session functions and study switch until a concrete addition needs more structure.

| Family | Existing capability | Next actions and evidence |
| --- | --- | --- |
| Understand | `overview` with short sections, examples, private recall and comparison | Let the learner explain an idea from memory, inspect a worked example and identify a missing step. A self-check stays ungraded. |
| Remember | `flashcards` with reveal, remembered and practice-again queue | Add optional short-answer recall, matching, fill-in-the-blank and delayed review where useful. A missed card returns once per pending round. Preserve a way to stop. |
| Practice | `quiz` with first pass, explanations and missed-item review | Add discriminating distractors, sequence ordering, error repair, worked calculation and a changed case. Keep the initial score visible separately from retries. |
| Decide | `minimax` with prediction, working backward, changing a rule and local scoring | Keep for applicable two-move decisions. Compute branch minima, permit ties and explain the counter-move. Never use a game tree as generic filler. |
| Reference | Local lookup over supplied lesson headings and card fronts, with body, example when available and source module | Fit a dictionary into the current context. Explain missing terms. Offer an editable Ask draft. A lookup does not mutate progress. |
| Investigate | Authored circular orbit, fixed Python trace, two readings of historical evidence or literature. 02 owns the separate watermill | Choose a suitable investigation from validated subject evidence. Add controlled comparisons, predict-and-reveal experiments, data plots and boundary tests. Show units, assumptions and the model's limits. |
| Create | Proposed assignment and workshop | Supply a deliverable, two or three observable criteria, an editable draft, optional example, revision and self-review. Examples include a design, explanation, annotated argument or short program trace. Respect privacy and never invent a grade. |
| Reason | Existing eleven prompt moves, with partial interactive coverage | Turn each move into a learner action, response and transfer example. Include compare-and-contrast, counterexample and cross-topic work. |
| Review and transfer | Existing completion, first-score and later review hooks | Offer a different example requiring the same idea with fewer hints. Distinguish assisted, independent and self-reported attempts. Keep one-time XP separate. |
| Classic compatibility | Classic flashcards, quiz, matching, assessment, final mastery, focus timer and completion history | Preserve these flows and old saves. A focus timer is optional productivity support. Do not award mastery for waiting. |

For a new topic, choose the smallest interaction that fits the objective. A fact can use recall. A procedure can use ordering. A relationship can use a prediction. An interpretation needs evidence and an alternative reading. A creative goal needs an artifact and criteria. When a specialized tool cannot support the goal, provide a useful supported task with an honest label. No random substitution. Never imply every generator can produce every module.

## 4. Apply the eleven thinking moves

Use the existing keys in `common/Thinking.tsx` and `backend/wonderverse/prompts.py`. Preserve natural language, a small number of useful suggestions and an expandable menu. Selecting a suggestion only prepares the prompt. Never spend provider quota on menu selection. A move should change the example and the learner's next action.

| Key | Move | Learner action and feedback |
| --- | --- | --- |
| `like` | Explain X like Y | Match two roles, predict an outcome, then identify where the analogy breaks. Correct a false correspondence. |
| `through` | Learn X through Y | Perform the familiar action, map it to X, and repeat a changed example in X without the familiar labels. Assess X. |
| `whatif` | What If | Record the baseline, vary one hypothetical assumption and compare the predicted and modeled outcomes. |
| `reverse` | Reverse Learning | Show a result first. Distinguish two explanations by selecting useful evidence. Admit when the result is insufficient. |
| `mistake` | Intentional Mistakes | Clearly mark the misconception, correct it with a reason, then let the learner repair a related example. |
| `backward` | Work Backward | Choose an input for a stated target and constraints. Replay forward and accept other valid solutions. |
| `pattern` | Find the Pattern | Compare several cases, predict an unseen case and test an exception. Discuss equally plausible patterns. |
| `claim` | Challenge My Claim | Restate the strongest version, choose potential disconfirming evidence and reconsider the conclusion. |
| `rule` | Change One Rule | Hold inputs constant and replace one rule. Compare what stayed the same and what changed. |
| `extreme` | Extreme Scenarios | Try a boundary or impossible target. Explain limits before returning to an everyday case. |
| `connect` | Cross-Topic Connections | Explain a shared structure and a mismatch, then solve a new problem in the second domain. Offer a deliberate link preview. |

## 5. Implementation passes

Run E0–E9 in order within Education. Make each pass independently demonstrable. Keep progressing on independent items if another owner is still preparing an interface. The current world work can run in parallel. Start now and bring results to B6 for cross-system review.

| Pass | Build and prove | Evidence to hand off |
| --- | --- | --- |
| **E0 · Baseline** | Read the four existing activity paths from request to feedback. Inspect 02's `23256c7` incorporated as `075e6c4`. Run baseline checks and report inherited failures. | Working vs proposed inventory, unchanged host signature, sample caller and known limitations. |
| **E1 · First learning loop** | Refine one reviewed example from prompt to worked explanation, learner decision, feedback, retry, fresh case and return. Prove a humanities example as well as a quantitative one. Keep the first useful action easy to find. | Phone and desktop captures, successful sample without saving, resumed study retaining progress. Share public props with 01 and 03. |
| **E2 · Existing activities** | Improve the distinct controls for reading, recall queues, first-pass quizzes and editable Minimax. Preserve legacy matching, focus, assessment and mastery. Separate hints from independent success. | Tests for repeat clicks, ties, missed cards, wrong answers, revisiting and once-only completion. |
| **E3 · Subject tools** | Strengthen glossary, orbit, trace and evidence exercises. Replace broad keyword matches where they fire on unrelated headings. Prefer validated eligibility and explicit model inputs. Build a reusable comparison before adding more tools. | Known outputs and counterexamples. A writing assignment must not open a Python trace. A planet lesson must explain units and assumptions. |
| **E4 · Thinking moves** | Connect all eleven actions to examples and follow-ups. Test natural language and selected IDs. Keep Ask, Explore and Discover effects distinct. Reflect 02's move vocabulary and editable drafts. | One fixture per move plus a misleading analogy, a weak claim, ambiguous evidence and a cross-topic transfer. |
| **E5 · Educational generation** | Improve FastAPI planning for unfamiliar subjects, topic fidelity, distractors, feedback and prerequisite order. Request only supported activities. Pair Python and TypeScript validation, fixtures and failure tests. | Reviewed, simulated and live outcomes reported separately. Rejection of invalid data leaves the working path unchanged. No silent fallback. |
| **E6 · Making and assessment** | Build one private assignment with a rubric, optional exemplar, draft and revision. Reuse an interactive model for a second deliverable. Distinguish calculation, self-assessment and human review. | One science design and one interpretive argument. Show preservation or clearly disclosed temporary state. No invented grades or private text in requests. |
| **E7 · Review and transfer** | Use first attempt and review history to suggest a fresh task. Link an optional follow-up into 02's Discovery draft. 01 owns storage and patch acceptance. | Reopen, retry and undo without score inflation, duplicate XP, forgotten notes or accidental new branches. A new case works with lore disabled. |
| **E8 · Breadth and resilience** | Run the matrix below. Check unsupported subjects, empty or stale records, slow provider, interruption, validation failure, keyboard, zoom and mobile. | Matrix of actual results, blockers, content provenance and accessible alternatives. Fix regressions before claiming coverage. |
| **E9 · Integration and review** | Supply small local commits, affected contracts and evidence to 01. Test 03's sample, 01's lesson host and 02's discovery return on an integrated build when available. | Before/after screenshots, commands and results, remaining gaps, privacy implications and a short project-memory entry for 01. No automatic release. |

## 6. Engineering boundaries

- Keep `web-frontend/src/study/` for study views and scoped presentation, `src/activities/` for reusable mechanics, `src/services/` for validated data, and `backend/wonderverse/` for educational prompting. Keep tests near the existing suites. Extract code when a second real caller or a distinct behavior warrants it. Avoid per-topic folders and a new general plugin framework.
- Preserve `Study(module, done, onDone, record?, plan?, modules?)` as React props. The optional list broadens lookup. A single lesson still works when it is absent. Opening, closing, asking, previewing or retrying must not duplicate rewards. External navigation, progress persistence and camera restoration stay with the host.
- Keep the V1 quick/full path, four payload types and reviewed fixtures compatible. Larger plans, different levels and new wire types require explicit capability support. Include a valid and invalid cross-language fixture, a safe path for old clients, and behavior for unsupported inputs. Existing discovery expansion accepts a narrower set than full creation.
- Treat provider output as untrusted data. Use bounded plain text, supported types, unique stable keys, valid edges, valid option indices, distinct answers and explanations. Reject unsupported markup and invalid dependencies. Never execute generated code or formulas. Simulations use known local functions. Recompute checkable answers locally. Mark uncertain, hypothetical and fictional material accurately. Do not fabricate sources or claim validation proves factual truth.
- Keep reviewed examples, live provider output, simulated test data and unavailable states distinguishable. Remote generation requires an explicit learner action and applicable authorization. Preserve drafts and let the learner retry after timeout, quota, unsupported content or validation failure. No automatic retry that spends credits. Never send journals, notes, answer histories or private work by default.
- Maintain readable line lengths, large controls, visible keyboard focus, labels for screen readers, reduced motion, high contrast and a textual description for graphs. Keep a way back without losing the learner's place. Use native controls and alternatives to dragging or timed actions.

## 7. Proof matrix

| Probe | What must be observable |
| --- | --- |
| Mathematics and astronomy | Transfer a ratio to different inputs. A circular orbit at 2 AU takes about 2.83 Earth years under the stated simplified model. |
| Python and Minimax | Predict before stepping through a fixed trace. For branches [8,2] and [4,6] prefer the second under a minimizing reply. Changing 2 to 4 yields a tie. |
| History and literature | Compare two dated accounts or narrator perspectives. Cite the relevant wording, permit uncertainty and distinguish invented examples from sources. |
| Language and vocabulary | Recall a term in context, revisit a missed card and use it in a different sentence. Accept valid variants where appropriate. |
| Creative work and design | Produce an artifact, apply criteria, revise, compare and explain the change. No single-answer grading of open interpretation. |
| Unrelated or awkward topic | Test an unseen prompt, a poor analogy and a look-alike term. No unrelated widget, invented source or forced themed example. |
| Returning learner | Test a legacy save, fresh profile, explicit save from preview, first score, later review, undo and stale duplicate requests. |
| Access and failure | Check 320 and 390 CSS pixels, desktop, 200% text, keyboard, mute, reduced motion, lore off, provider offline and no network. Distinguish emulation from a physical device. |

Use the commands in [README](../README.md) and follow [CONTRIBUTING](../CONTRIBUTING.md). Run `python -m pytest backend` from the repository root with a trusted environment. In `web-frontend/` run `node --test tests/*.mjs`, `npm run typecheck` and `npm run build`. Use the available scoped lint configuration and report omissions honestly. Check `git diff --check` and the staged file list. Record what was actually exercised. A screenshot alone does not establish learning, correctness or persistence.
