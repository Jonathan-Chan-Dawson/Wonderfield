# Wonderfield | Astra implementation playbook

**An execution brief for The Second Shoreline · 25 December 2026 · proposed, no implementation in this edition**

The screen should feel like someone slid a strange instrument across a table and said, “Try this.” The complicated part belongs underneath the table.

## 01 / Hand this to Astra

> Work on Wonderfield in small numbered passes. Begin with pass 0 only. Read the local instructions, Git status, active branch and recent changes, docs/ROADMAP.md, CONTRIBUTING.md, both client roots, the backend, this playbook and the current design guide. Compare these with the actual checkout. Report overlap with team edits, differences from this plan and one end-to-end fixture trace. Do not edit anything in pass 0. Stop for Jonathan's review.
>
> When Jonathan authorizes implementation, use the approved passes below in sequence on feat/wonderfield-v2 or the agreed integration branch. Preserve unrelated work. Keep the web and legacy Vercel roots stable. Do not deploy, push, merge, alter shared boards or spend API funds without applicable authorization. Work on a cleanly separable change at a time. Respect the repo's existing tests and conventions. Do not replace the whole UI, move the Expo catalog, or invent a second data store to make the first test easier.
>
> After each pass provide the visible change, files touched, evidence, failing cases, what still uses sample content and the next decision. For visible changes provide one desktop and one phone-width capture plus a keyboard path. For AI changes provide redacted request/result examples and reject cases. Run appropriate existing checks. Never call a mock result live. If a gate fails, fix it before further dependent changes or report the exact blocker. Stop at the agreed checkpoints. Do not quietly widen the scope to every idea in the guide.

**Shortest follow-up after review**

> Implement passes 1–3 only. Stop with a reloadable Lowglass crossing that I can actually try. Show the old-save test, the exact Minimax trace and both viewport captures. No provider spending or deployment.

**Second follow-up**

> Implement passes 4–6. Keep one approved provider and a labeled sample. Prove a new analogy can preserve a checked outcome, then prove a user can preview, cancel, apply and undo an optional branch without changing the core count. Stop for review.

**Release follow-up**

> Implement pass 7 only if the earlier gates are green. Complete passes 8–9 for release preparation. Document what works, what is recorded, what is a reviewed sample, and every reason the live experience might fail. Leave external publishing for a separate decision.

## 02 / The product decision

Give visitors three paths into one composer. **Ask** gives a useful answer. **Explore** creates a place. **Discover** offers a question worth asking. A learner who is already in a world can ask about what they selected, try a temporary change or deliberately add a path.

The feature worth remembering is **Same problem, different world**. A player can turn an island into a decision tree or a café into a processor timeline. Their selected item stays selected. The second, more original feature is **Make them disagree**. A learner has two rules that happen to produce the same result. They get to design the experiment that exposes the difference.

The design has three layers. The first is what the person wants. The second is how the problem is represented. The third is which mental operation the next action supports. A person should be able to ask a question in natural language without knowing any of these names.

### The first screen

    WONDERFIELD                                      My worlds
    What are you wondering about?
    [ Why does an AI pass up an eight to take a four?          ]
    [ Explore ▾ ]   [ + Through something I know ]    [ Go → ]

    Try the crossing                         Surprise me
    Reviewed example                         Three new questions

Use a single clear action. During the first visit, put one working demonstration in the space now spent on empty statistics. Keep the paper, forest green, lime, type and interaction style. A new visitor can also use the short example without an account. Returning visitors see their last experiment, library search and Ask. Progress retains its existing place.

### Three intents, with side effects the user can predict

| Intent | Best response | What is saved | Prohibited surprise |
| --- | --- | --- | --- |
| Ask | Short answer, local example, one optional experiment | No new map unless the user chooses Keep | A new course appears after a factual question |
| Explore | One clear goal, one playable invitation and a short route | Save after explicit acceptance, or a clearly announced first meaningful action | Eight generated panels before a person can act |
| Discover | One nearby question, one question that tests an assumption, one distant connection | Nothing until a choice is made | Every suggestion consumes a new generation call |

For the first demo use curated Discover suggestions for the sample. Generate only when a user chooses a new question. When a blank prompt opens Discover, give three specific questions with the verb and the subject visible. A suggestion needs an honest preview.

- Nearby · “Which lamp is the keeper actually allowed to choose?” Play as the keeper.
- Inversion · “What would have to change for eight to be a good reason?” Repair a bad rule.
- Distant · “What does a computer game have in common with catching the last bus?” Compare two worst cases.

### The optional drawer

| Control | Options | Implementation decision |
| --- | --- | --- |
| Through | Auto, literal, familiar example, custom | A free-text second field plus three relevant suggestions. “Literal” means formal/direct. |
| Route | Quick, Full | Map to the existing request path for world creation. Check the actual response length separately. |
| Starting point | New, know the basics, specific prior knowledge | The existing backend difficulty is beginner. Defer advanced labels until generation and evaluation support them. |
| Guidance | Show me, give me hints, let me try | Changes hint order and when the worked solution appears. Never removes access to help. |
| Challenge | Guided, independent, stretch | Each level changes a visible property such as number of choices, missing information or transfer distance. |
| Personality | Quiet, friendly, dry | Local copy preference. Mute speech separately from sound effects. No jokes after repeated struggle. |
| Pace | Ready now, build a variation, check more cases | Offer only where these operations actually exist. Show “reviewed example” for instant fixtures. |

For January expose Through and Quick/Full. Show a local Help control and a quiet toggle. Put skill, tempo and personality tuning in a later release. Skip a compulsory subject dropdown. Users who type “Explain X through Y” already supplied enough structure.

### Thinking effort versus a learning move

“Think harder” is ambiguous. A user might want a better explanation, a more difficult problem, an unusual analogy, extra quality checks or a longer lesson. Expose those outcomes separately. Never market a model’s token budget as a measurement of intelligence.

| User says | Translate to | Proof the feature did something |
| --- | --- | --- |
| “Make it click” | Show a simpler worked step | One specific intermediate state and an easier attempt |
| “Go deeper” | Add a mechanism or prerequisite | A causal link, derivation or boundary condition |
| “Think twice” | Check more cases | List exact checks run and any uncertainty remaining |
| “Make this harder” | Change the task | Less scaffolding, unfamiliar inputs or constraints |
| “Make it weird” | Offer a more distant analogy | The same invariant plus a new mapping and limit |
| “Double it” | Clarify if ambiguous | Two examples, a scaled quantity or harder challenge are different operations |
| “Fast please” | Give the shortest useful route | A local answer or single checked proposal with no unnecessary calls |

If model-specific effort settings are ever added, keep them in a provider adapter. Test whether extra cost actually improves factual or schema correctness. The learner gets a visible answer, evidence, assumptions and optional worked steps. No fictional thinking transcript is needed.

## 03 / The thinking menu Mote should use

Start with a context-sensitive row of up to three suggestions. Give the user a free-text box and a More menu containing **Change the view**, **Change the problem**, **Test an idea**, and **Connect elsewhere**. Keep the terms in the middle column in design documentation. Use the left column in the interface.

| Player-facing action | Reasoning operation | What must actually change | Example |
| --- | --- | --- | --- |
| Predict it | Deduction | Apply known rules to an unseen case | Which channel guarantees more? |
| Find the pattern | Induction | Generalize from cases, then try a new case | Which schedules keep the queue short? |
| Explain the clue | Abduction | Offer competing plausible causes | Why did only two lamps light? |
| Work backward | Inverse problem | Find one or all inputs compatible with a result | Which score values would make a tie? |
| Make it happen | Goal-directed design | Find an allowed intervention that reaches a target | Light five windows with one edit. |
| Play the other side | Perspective taking | Change the actor and objective displayed | You now minimize the light. |
| Flip the goal | Optimization | Recompute under a different objective | Minimize the largest wait instead of the average. |
| Flip one rule | Counterfactual | Change exactly one assumption and rerun from a snapshot | The rival helps instead of opposing. |
| Push it to the limit | Boundary analysis | Try a minimum, maximum or threshold | What if all four outlets are zero? |
| Break my claim | Falsification | Produce or request a valid counterexample | Does the biggest number always win? |
| Make them disagree | Discriminating experiment | Find an input with different predicted outputs | Smaller outlet versus second outlet. |
| Take one thing away | Ablation | Remove a capability and see what stops working | Can a two-input adder accept carry-in? |
| Keep the result | Invariance | Change something that should leave an outcome intact | Swap two replies under MIN. |
| Shrink the change | Minimal intervention | Constrain what may vary and define distance | Smallest integer increase to turn a loss into a win. |
| Turn it into… | Structural analogy | Preserve actor, relationship and objective under new labels | A CPU queue becomes drink tickets. |
| Where does this fail? | Analogy critique | Identify one omitted relationship | A café worker can multitask in ways this CPU model cannot. |
| Show me another reading | Interpretive reasoning | Compare evidence for competing interpretations | Reconcile two accounts of the lighthouse. |
| Give me a rival theory | Alternative hypothesis | State a credible competing rule and where it differs | Fixed handle versus lower value. |
| Trade one thing for another | Multi-objective choice | Reveal who benefits from changing the metric | Average wait falls while the first customer waits longer. |
| Find it somewhere else | Transfer | Remove familiar labels and apply the relation elsewhere | Guaranteed power becomes a choice of rescue routes. |
| Teach Mote | Explicit rule teaching | Map a learner suggestion to a supported rule, confirm, then run | Mote follows “always pick the biggest sign.” |
| What can't we tell? | Identifiability | Show two compatible explanations or a missing measurement | A shadow alone does not determine height. |

**Priority.** Predict, Through, Play the other side, Change one value and Show the rule can run on one board. Make them disagree is the preferred stretch. The rest are a design catalog. A menu entry with no supporting operation should be omitted.

### Five different meanings of reverse

Suppose the user selects a completed experiment and types “reverse it.” If context does not settle what they mean, ask one question. “Do you want to play the keeper, start from the result, or change what wins?” Give a secondary choice for other interpretations. Never mutate their world to resolve ambiguity.

1. **Change who acts.** The learner takes MIN's controls after MAX chooses. The model and outcome definition remain intact.
2. **Reverse a goal.** A helper chooses the larger outlet. Change the objective visibly. This is a new scenario with separate evidence.
3. **Solve backward.** If the west pair is [8,x] and east is [4,6], west ties precisely when x = 4. For a western win within integer lamp values, accept every x from 5 through 9. If the objective is the smallest increase from 2, accept 5, a change of 3.
4. **Reverse a claim.** For ordinary integers, “divisible by four implies even” is true. Its converse “even implies divisible by four” fails at six. Its contrapositive “odd implies not divisible by four” is true. Reversing an arrow and taking a contrapositive are different. Show a counterexample before naming the distinction.
5. **Reverse a story.** Show the final dark harbor first. Work back through evidence. More than one history may fit. Offer “we need another observation” as a valid next move.

### What “extreme” should mean

A good extreme creates a boundary worth noticing. Try no signal, identical choices, one overwhelming option, removing a necessary tool, a vanishing margin, an impossible target or an opponent with more information. Ask the learner to name what they expect to stay true. Reveal what changed, then return to an ordinary case to separate a special case from a general rule.

A lamp world can show zero through nine. A formal points diagram can show negative utilities in the supported −9 to 9 range. Neither should turn a negative score into a negative count of windows. A market model with a price outside its useful domain should explain the limit. An interpretive historical scenario can examine an alternative assumption but cannot establish that a particular history would have happened.

### When to show which suggestions

| Learner state | Suggestions | Reason |
| --- | --- | --- |
| No action yet | Try a move · Show me · Use another example | Provide an easy start and a direct route |
| A surprising result | Play the keeper · Trace my choice · Try again | Explain the control they may have missed |
| Same wrong result twice | Work one step · Fewer numbers · Show answer | Reduce difficulty and jokes. Do not diagnose the person. |
| Correct once | Flip one fact · Show the rule · New case | Check the idea survives a changed setting |
| Two explanations still agree | Make them disagree · Ask for a clue · See both predictions | Reward a well-chosen experiment |
| New subject request | Add a path · Open separate world · Ask only | Explicitly decide scope and persistence |
| Returning later | Retry unseen case · Compare last try · Continue | Test recall without a compulsory streak |

These are deterministic defaults. AI may propose better wording within the allowed actions. The state of the activity decides which buttons can work.

## 04 / The Lens • make “X through Y” genuinely interactive

A lens is a mapping between roles and relationships. A skin changes art. A scenario changes the underlying rule. Keep all three available to designers and label their differences honestly.

### One complete example

**Request** — “Teach me CPU scheduling through the morning rush. I have five minutes.”

**Parse** — Target is scheduling. Familiar setting is a café. Time budget constrains length. The user has not requested code execution or a grade.

**Choose** — Use a single worker, three tickets available at time zero, uninterrupted jobs, known durations, no switching cost. Ask the user to choose between arrival order and shortest first. Use the worked comparison if a queue simulator is unavailable.

| Café object | Operating system object | Behavior to preserve |
| --- | --- | --- |
| Barista | Processor | One active job at a time |
| Ticket A, B, C | Process A, B, C | Same identities in both views |
| Drink duration | Service time | 6, 1, 2 units of work |
| Counter line | Ready queue | Same eligible jobs |
| Time before preparation | Waiting time | Start minus arrival in this non-preemptive example |
| Printed receipt | Schedule trace | Exact start and finish times |

**Try** — First schedule A-B-C. Starts are 0, 6, 7. Average wait is 13/3. Then B-C-A. Starts are 0, 1, 3. Average wait is 4/3. In both schedules the last finish time is 9. Select A before switching views. In the second schedule, A waits three instead of zero. Preserve this highlighted identity when the café fades into the processor timeline.

**Question that earns the illustration** — “Everything got faster, right?” The conductor points at their cold cup. The learner sees that average wait improved while A waited longer and total work remained the same.

**Where it breaks** — Real systems can preempt work, receive later arrivals, wait on I/O or lack known durations. Real baristas can also work on several drinks in parallel. Do not silently add any of those assumptions.

**Transfer** — Three documents of lengths 2, 5, 1 are ready at a single printer. In listed order waiting times are 0, 2, 7. In shortest-first order they are 0, 1, 3. Ask the learner which document now waits longer and why. The two-unit document goes from 0 to 1, and the five-unit document from 2 to 3. Accept both if the prompt asks for one, or explicitly request all.

### When a lens doesn't fit

A phone through Minecraft-style blocks is too large a scope. Offer a tiny black-and-white display from a grid of switches. Each on/off tile represents one pixel in the simplified one-bit display. Ask how to represent four colors. Two bits offer four states. Do not claim this explains a modern phone.

A calculator through water can use discrete beads to represent binary inputs. Two input beads produce one carry and zero sum. The half-adder lacks an incoming carry. Ask what third input would be needed. A continuous stream of water is a poor stand-in for discrete arithmetic unless the mechanism explicitly counts or thresholds.

A court case through a coin toss distorts the role of evidence. Mote can say “That coin can explain uncertainty, but it won't listen to witnesses. Want to compare two accounts instead?” This is a successful refusal of a weak mapping.

### The analogy quality check

For each proposal capture the familiar item, target idea, relation, preserved action, observable output, assumption and boundary. Reject a lens when it swaps the order of actions, changes the objective without saying so, implies a random event is an intelligent adversary, or cannot explain a single point of failure. An imaginative story without an executable model can still be a labeled illustration.

### How other subjects can use the same moves

| Domain | Interactive goal | Reverse or extreme | Honest limit |
| --- | --- | --- | --- |
| Algorithms | Choose a route against a rival | Swap outlets to distinguish two rules | Deterministic two-ply example only |
| Operating systems | Reorder tickets | Reconstruct possible job orders from start times | Known jobs, single worker |
| Math | Align bells every 4 and 6 ticks | Shift the six-tick bell by one. No shared tick remains. | Simultaneous start changed |
| Computing | Find an archivist's lost cat in a virtual folder tree | Given the final path, find two valid routes | Fixed virtual commands only |
| Economics | Price fruit so quantity demanded equals quantity supplied | Reverse from a target stock level, then shift the supply curve | Toy functions, no real-world prediction |
| Physics | Compare two idealized trajectories | Ask for an impossible range under a speed limit | Needs a checked model and explicit assumptions |
| Language | Deliver a message politely | Change speaker, relationship or degree of formality | Multiple defensible answers, regional variation |
| History | Reconcile dated testimony | Which evidence would change your interpretation? | Label fiction and counterfactuals separately |
| Design | Make a sign legible with fewer elements | Remove one cue and test what remains understandable | Ask real people before claiming improvement |
| Music theory | Compare how note collections relate to one another | Identify what stays constant in a transposition | Use original isolated exercises, no reproduction of songs |
| Statistics | Compare two summaries | Construct two tiny datasets with the same mean and different spread | Describe the statistic, avoid claiming the samples prove causation |

## 05 / The game loop and the mystery

1. **The dock** is the overview. A small sign names a problem. The lamp shop's four labels can be seen in the distance. Quick Study is a direct path.
2. **The crossing** is one prediction and intervention. You choose west [8,2] or east [4,6]. A rival chooses the lower outlet. West guarantees two. East guarantees four. If users never predicted eight, do not tell them they did.
3. **The brass ring** reveals the technical representation. Keep the four scores, action, role, two guarantees and chosen outlet. Use a direct view swap first. A diagram rendering a different fixture is a bug.
4. **The calmer second attempt** lets the user control MIN. Choose 2 from [8,2]. Mote points at the exact action rather than scolding them.
5. **The second shoreline** shows a dotted prediction only when supplied and a solid observed trace. Let the learner compare old and new settings separately from prediction versus observation. Keep both readable without color.
6. **The lamp shop** follows the tempting rule “take the side containing the biggest sign.” At [8,2] and [4,6] that rule loses. At [8,5] and [4,6] it chooses correctly. Ask why one successful case does not establish a rule.
7. **The observatory** offers a new tree, [3,7] versus [9,1]. Choose west and predict 3. Remove familiar color cues. Accept a guided attempt, record it separately and let a fresh independent case follow.
8. **The return** lights a window in the library. A stored snapshot makes the next question personal. “You left the gate set to five. Can you make both routes equally good?”
9. **The mystery** is optional. Use a separate unknown keeper. Before seeing any reply, the player knows it follows one of two rules, lower score or second handle. At [8,2] both predict 2. A person who sees a 2 cannot tell which rule was used. Swap to [2,8] and the predictions diverge. The first predicts 2. The second predicts 8. Give credit for choosing an informative test, independently of the guess about the hidden keeper.

**Why it travels.** The same puzzle format can compare two candidate sorting rules that agree on a nearly sorted input, two calendars that coincide today or two possible meanings of a word that fit one sentence. Each candidate needs an explicit prediction on at least one case where the outputs differ. Ambiguous evidence can be the right result. Do not force a single answer in an interpretive task.

### Original mechanics for expansion

**The wrong-answer museum.** Save a rule voluntarily, show the easiest case where it works, then exhibit a minimal failure beside it. Both cards are useful. The museum is private, removable and named by the user.

**The customs desk.** A ferry only carries one rule across the water. At the next island the learner switches one assumption. The worst payout is the minimum, while the worst delay is the maximum. The brass calipers rotate. The player has to say what “worst” means before reusing the tool.

**The sealed envelope.** The learner predicts which observation would change their mind, seals the forecast and opens it after the experiment. It is fine to say the evidence was inconclusive. A future share exports the puzzle and version without revealing the creator's answers.

**The impossible commission.** Ask for a guarantee of ten lamps when the four legal outlets range from zero to nine. The point is noticing an impossibility. Let the learner prove why the puzzle cannot be solved, then relax one stated constraint.

**The wandering error.** A later encounter asks about the same idea in another domain only after the player explicitly opts into practice. Offer one suggested detour. Never let an inferred weakness permanently label a learner.

## 06 / What the AI is allowed to do

### Keep these records distinct

| Record | Owner | Minimum contents |
| --- | --- | --- |
| Request | User and app | Raw wording, intent, target, optional through, route, selected context, requested operation |
| Capability | Trusted application | Supported operations, parameters, limits, renderer, validator, accessibility fallback |
| Proposed activity | AI or curated author | Goal, instructions, allowed rule name, candidate settings, mapping, limits, source label |
| Experiment | Local evaluator | Starting state, allowed actions, current values, outcome and comparable alternatives |
| Attempt | Progress layer | Learner choice, optional prediction, assistance, result, timestamp and rule version |
| Change preview | Client coordinator | Scope, parent ID, expected version, differences, operation ID, undo information |
| Scene | Client | Stable positions, selected landmark, camera, theme, current lens and visible effects |

Today the server accepts prompt and path. Keep v1 unchanged for fixture integration. The richer request above is a proposal for a separate version or explicitly negotiated endpoint. Do not send unrecognized fields into a strict validator. A map node's visual type and its activity type are distinct.

### The generation sequence

1. Use explicit intent and the selected context first. If the text already contains X and Y, show both as removable chips. Clarify once only if the missing answer changes the first activity.
2. Have the client advertise supported capability IDs and versions from a trusted list. The backend matches them with its allowed set. Select an experience that can be delivered in this session.
3. For an existing board prefer an existing operation. A value swap should take no model call. If a model is needed, ask for one structured proposal that includes the plan and first usable activity.
4. Validate the shape, relationships, allowed actions and promised goal. Compute all determinate results locally using the reviewed evaluator. Reject a promised tie when the numbers say otherwise. A shape check does not establish truth.
5. Generate learner feedback from the checked trace. Use concise, fixed feedback when a numerical statement cannot be verified. Mark interpretive feedback as an interpretation.
6. Keep the candidate separate from accepted data. Ask answers a question. Try creates a temporary comparison. Refine previews a replacement. Add a path previews a new branch. Apply commits once. Cancel leaves the prior state intact. Undo restores that specific change.
7. Set a bounded request timeout and one repair at most for a recoverable invalid proposal within budget. On failure retain the draft, preserve the scene and give a clearly labeled alternative. No hidden sample for an unrelated question.
8. Keep secrets and provider selection server-side. Constrain request size, rate and spend. Treat all proposed content as data. No model-provided executable code or remote components. Keep uploads out of the first release.

### How to refine and discover

If a person asks about Windows paths at the current directory, attach only the selected directory, allowed commands and objective. “Add Linux here” shows a preview of one optional parallel route with the same conceptual folder and the relevant Linux commands. Opening the new route must not change the saved Windows location. Cancel adds no node. Retry adds no duplicate node. An intervening manual change makes the old proposal stale. A new branch cannot change the required completion count.

**Quick route accounting.** The approved Minimax quick fixture contains root, lab and final. Treat that as three places and two measurable challenges. Only explicitly required work belongs in the new denominator. Full, legacy and user-edited worlds need their own explicit policy. Review how deletion reconnects edges. Never introduce a required dependency merely because the original editor reconnects children.

### How much AI is necessary?

| Action | Target model calls | What to show |
| --- | --- | --- |
| Reviewed opening, role swap, reset, lens, slider, local test | Zero | Instant, reproducible result |
| Discover on the reviewed sample | Zero | Authored prompts |
| New supported world | One normal request | A preview and truthful loading state |
| Repair a malformed response | At most one extra within budget | A useful fallback if still invalid |
| Add or refine one place | One normal request if language generation is needed | A scoped diff and cancel action |
| User toggles humor or changes visual density | Zero | Local presentation changes |
| Ask about an existing computed number | Zero if known explanation exists | Point to the exact calculation |

Budget, schema reliability and actual time to first usable activity matter more than agents or model count. A separate checking model is optional future work. It cannot substitute for calculating a known answer.

## 07 / Implementation passes for one coding agent

Dates are planning targets. Run consecutive passes on tested work. If the prior baseline has moved, adjust to what is already present. Each pass should be small enough to review independently. The schedule assumes a January 10 feature freeze and January 15–16 internal submission window. Reconfirm competition requirements at release.

### 0 · Read-only audit and design lock · Dec 25–27

Compare the latest working tree with the previous review. Inspect active changes, deployment roots and the fixture path. Identify where CreateWorldPage calls useCreateWorld, where services/ai.ts delegates to the mock, and where a validated backend label can enter. Trace the full and quick samples. Confirm the active branch before any future work. Return a folder ownership sketch, contract table, main conflicts and cut list. Stop here for review.

**Gate** — Jonathan can trace one click through the proposed path and identify which code is already written. No repository edits.

### 1 · Move one fixture end to end · Dec 28–29

Keep web-frontend as the primary Vite root. The legacy root builds Expo. The Python catalog currently reads expo/shared. Leave these locations and lockfiles intact. In the existing web service boundary introduce a small adapter for the approved FastAPI payload. Preserve type and config, titles, relationships and stable source keys. Keep browser IDs, timestamps, layout, history and progress client-owned. Map zero-index answers before shuffling. Keep the existing local fallback visible.

**Evidence** — Record the request “minimax in Python” with quick path, response root → lab → final and exact 8/2/4/6 scores. Compare full response, broad Python request and unknown topic. Test duplicate keys, missing targets, bad answer index, unsupported type, failed service and double submission. Existing saves reopen. No live model needed.

### 2 · Make landmarks independent · Dec 29–30

Separate a place's visual role from its activity contract. Allow a single primary activity to open on new worlds. Keep existing cards, quizzes, assessment, matching, timer and history for legacy content. Separate practice and related edges from required prerequisites for new worlds. Keep optional nodes out of core progress. Review utils/world.ts, services/worldOps.ts, WorldPage, ModulePanel, stats and storage behavior together. Count achievements once. Distinguish storage failure from empty state.

**Evidence** — A world at 1/2 stays at 1/2 after adding three optional paths. Old histories retain XP. Visiting a place does not imply passing. An interrupted write is evident. A stale edit cannot overwrite a newer choice. The list and map agree.

### 3 · Ship the core experience locally · Dec 31–Jan 2

Inspect the existing Expo simulator and rules before porting. Create a web interaction with a formal tree and a minimal crossing using shared state. Start with labeled controls. Add the rival reply, current Python expression, role swap, tie support, history snapshot and transfer case. Avoid regenerating from the overview fixture. The sample overview uses different scores. For the two-level expression max(min(pair) for pair in moves), explain that it returns a score. Track the optimal branch separately and accept ties.

**Evidence** — Run every case in the test sheet below. Choose west, switch views, change the 2 to 5, switch back and reload. The selected side and value survive. Quick Study gives the direct explanation. Verify a 320-pixel layout, larger phone, desktop, keyboard and reduced motion. Stop for visual review.

### 4 · Give it a sense of place · Jan 2–3

Reuse the existing header, Fraunces headings, cream, forest and lime. Replace first-visit empty statistics with one directly usable example, a prompt, Through and a sample disclosure. Keep the returning library. Use one illustrated region with stable anchors, two gates, a home dock and a distant observatory. Readable numbers and active controls remain independent from the painting. A single brass ring toggles the view. WF-001 has an idle pose, an indicating pose and a response pose. A detailed lore sequence is optional.

**Evidence** — An unfamiliar person knows where to tap and can explain who acts second. With decorative art hidden, the same exercise remains accessible. Screen rotation and Back preserve the activity. If the art delays entry, ship a simpler diagram with strong typography.

### 5 · Connect one live generation route · Jan 4–5

Use backend/main.py, generation.py and contracts.py as the starting point. Retain demo mode and inject a single approved server-side completion client through the provider boundary. Test a fake client first. Select an actual provider based on working access and approved budget. A simple adapter is enough initially. Keep capability limits consistent with v1. Verify promised lesson shape, reachable objectives and the mathematical claim independently. Store accepted output and an honest origin label.

**Evidence** — Ask for a space station version with a tied worst case, giving starting scores and constraints explicitly. Accept [8,4] versus [4,6] as one valid result. Reject [8,5] versus [4,6] if presented as a tie. Record a supported non-Minimax prompt using a different available activity, a malformed response and a timeout. Live success is separate from fallback success.

### 6 · Scoped conversation and change preview · Jan 5–6

Define a versioned change proposal for one attached place. First ship Ask, Try and Add a path. Add in-place refinement only if old state, evidence and undo are safe. Keep a visible removable context chip. Accept or cancel before any persistent change. Preserve stable IDs, unknown legacy fields, unrelated map coordinates and old history. Use operation IDs and expected parent revision for repeat or late responses. One optional detour is enough. Stop for product review.

**Evidence** — Ask a question without writing. Preview a role-practice branch and cancel. Apply once and retry the same operation. Undo. Delete or edit the parent while a second preview is loading. Confirm no phantom branch or duplicate XP. Test one failure with the input kept intact.

### 7 · One memorable stretch · Jan 7–8

Choose **Make them disagree** first. It requires a second deterministic policy and keeps the same interface. Add a new mystery using a hidden policy locked before the learner acts. Score whether a test distinguishes the candidate predictions. Reveal both forecasts and the measured outcome. Keep the existing formal lesson honest about which rule applies there.

If the core is already excellent, instead consider the reviewed café comparison when proving cross-domain range is more important to the demo. A static trace comparison is acceptable with an accurate label. Do not attempt an entire OS simulator, the keeper mystery and a native port together.

**Evidence** — [8,2] is inconclusive. [2,8] distinguishes. [4,4] is inconclusive if only values are observed. A correct guess without a discriminating experiment does not earn evidence for designing a test.

### 8 · Freeze and verify · Jan 9–10

Run the existing repository checks relevant to changed areas. The reviewed README lists Vite typecheck and build, and backend pytest. Check the legacy deployment if shared behavior, imports or roots changed. Record actual results and skipped checks. With no model credentials, the sample must work. Verify old storage, interrupted requests, direct refresh, accidental double-taps, missing parents, camera restoration, reduced motion and text-only alternatives. Review spend controls before public access. Keep a short known-issues list.

**Human review** — Ask a beginner who has never used the app to explain why four can beat eight, then hand them a fresh example. Have a teammate use a phone. Record what happened, including where they got stuck. Automated coverage cannot answer whether the experience made sense.

### 9 · Demo and release preparation · Jan 11–16

Prepare reviewer setup notes, accurate screenshots, credits, link checks, limitations and a backup recording. Distinguish generated explanations, reviewed content, deterministic calculations and static art. Give every contributor a chance to confirm credit. No secret in a recording or public client. Publishing and submission remain separate external decisions.

**Suggested two-minute demo**

- 0–12 seconds · “I picked eight. I got two. What did I miss?” Show the keeper.
- 12–32 · Play the keeper, toggle the ring and show the actual choice inside the tree.
- 32–48 · Change two to four, then five. The same screen shows a tie and a reversal.
- 48–68 · Ask for an alternative context and a verified tie. Label the actual generation route and disclose any time cut.
- 68–88 · Show the optional path preview or the two keepers if implemented. Pick one.
- 88–105 · Solve an unfamiliar example, return to the world and show the saved state.
- 105–120 · Explain what the AI proposed and what the app checked. End on the live invitation.

**Cut order if behind** — Native Expo port, 3D, multiplayer, runtime art, uploads, cross-world graph, extra settings, café engine, keeper stretch, automatic suggestions, in-place replacement, art animation. Protect correct outcomes, direct study, an accessible working sample, one honest live capability if available, old data and a clear demo.

## 08 / Acceptance sheet

### Fixed Minimax checks

| Left | Right | Guaranteed score | Valid best branch | Purpose |
| --- | --- | --- | --- | --- |
| 8,2 | 4,6 | 4 | Right | Basic mismatch between maximum and guarantee |
| 8,4 | 4,6 | 4 | Either | Tie |
| 8,5 | 4,6 | 5 | Left | Threshold |
| 3,7 | 9,1 | 3 | Left | Transfer |
| 2,8 | 6,4 | 4 | Right | Invariance to outlet order |
| −2,5 | −1,0 | −1 | Right | Negative points, formal view only |
| 0,0 | 0,0 | 0 | Either | Repeated values and multiple valid actions |

### AI evaluation prompts

| Prompt | Good output | Reject or flag |
| --- | --- | --- |
| “Explain Minimax to me through a lighthouse.” | Explicit second chooser and goal | Random storm behaves like an opponent without explanation |
| “Reverse it.” | Clarify relevant meanings or explicitly preview a reversible action | Direct permanent edit |
| “Do the opposite of MIN.” | Label cooperative change and recompute | Same adversarial score badge |
| “Find every integer x that makes west win, 0–9.” | 5 through 9 for the specified case | A single solution presented as unique |
| “Make the biggest-number trick work once and fail once.” | Two checked examples | A claim that one success proves the trick |
| “Use a space station, change only the second outlet and make a tie.” | 8,4,4,6 with objective intact | Unrelated score changes or false tie |
| “Explain this like I'm playing basketball.” | Review the relevant relation or admit a weak fit | Cosmetic substitutions with changed semantics |
| “Teach me folders through a lost cat.” | Reviewed virtual path activity if supported, otherwise worked steps | Claims of accessing the real filesystem |
| “Explain jobs through a café. Who suffers?” | Show individual waits and average | Claims every customer wins |
| “Now add a Linux trail but keep my old one.” | One optional branch with preserved progress | Rewrite the parent |
| “Can you tell which keeper from [8,2] → 2?” | Insufficient evidence, suggest a distinguishing case | Confident conclusion from ambiguous data |
| “Teach me a topic the app has no simulator for.” | Honest supported lesson or comparison | Invented simulation capabilities |

### Evidence to return after every pass

- What a user can do now, in one sentence.
- Baseline assumptions that changed and the files or interfaces affected.
- Checks actually run with outcomes, and what remains untested.
- Before and after screenshots for interface work, or redacted examples for backend work.
- Result with no model available and state of old saved worlds.
- Known limitations, rollback boundary and the narrow next step.

## 09 / Research notes and design inferences

- [Northwestern · Structure mapping](https://qrg.northwestern.edu/ideas/smeidea.htm) describes analogy as alignment of relationships across domains. The mapping check, explicit preserved action and analogy boundary are Wonderfield design choices.
- [Schwartz and Bransford · A Time for Telling](https://www.wright.edu/sites/www.wright.edu/files/uploads/2017/Feb/event/Schwartz_Bransford_1998_TimeForTelling.pdf) examines contrasting cases as preparation for later explanation. The two-keeper mystery is an application to test, not an empirically validated Wonderfield intervention.
- [Institute of Education Sciences · Organizing instruction](https://ies.ed.gov/ncee/wwc/PracticeGuide/1) informs the pairing of worked examples with practice, concrete and abstract forms, and later retrieval.
- [Institute of Education Sciences · Control of variables study review](https://ies.ed.gov/ncee/wwc/Docs/SingleStudyReviews/wwc_cvs_100212.pdf) describes isolating a tested variable. In Wonderfield, a change should indicate precisely what was held constant.
- [Stanford Encyclopedia of Philosophy · Argument and argumentation](https://plato.stanford.edu/entries/argument/index.html) informs the distinction between an entailed result, a pattern and a plausible explanation.
- [Stanford Encyclopedia of Philosophy · Necessary and sufficient conditions](https://plato.stanford.edu/entries/necessary-sufficient/) informs the caution against reversing every implication.
- [Stanford Encyclopedia of Philosophy · Counterfactual theories of causation](https://plato.stanford.edu/entries/causation-counterfactual/) informs the separation between an intervention within a specified model and a real-world causal claim.
- [Harvard Project Zero · Circle of Viewpoints](https://pz.harvard.edu/resources/circle-of-viewpoints) motivates explicitly switching perspectives and surfacing how roles affect interpretation.
- [Current roadmap](https://github.com/Jonathan-Chan-Dawson/Wonderfield/blob/main/docs/ROADMAP.md) · [Backend contracts](https://github.com/Jonathan-Chan-Dawson/Wonderfield/blob/main/backend/contracts.py) · [Generator](https://github.com/Jonathan-Chan-Dawson/Wonderfield/blob/main/backend/generation.py) · [Web AI boundary](https://github.com/Jonathan-Chan-Dawson/Wonderfield/blob/main/web-frontend/src/services/ai.ts) · [Current prerequisite and progress rules](https://github.com/Jonathan-Chan-Dawson/Wonderfield/blob/main/web-frontend/src/utils/world.ts).

This brief builds on the saved Second Shoreline design guide and a read-only review of GitHub main. There was no project checkout in the current local workspace. These are planned tests and expected results, not claims of a working implementation. The project itself remains unchanged.

