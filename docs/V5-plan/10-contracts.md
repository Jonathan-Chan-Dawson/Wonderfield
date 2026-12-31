# 10 · Architecture and shared contracts

[Start](README.md) / Proposed responsibilities, not a new wire format. Prefer extending the current Plan, Chart, World and patch operations. Keep routes thin. Agree on one example and its failure cases before editing any shared type.

## Single source for each fact

| Concern | Minimum fields or invariant | Authority |
|---|---|---|
| Creation draft | draft ID, revision, question, explicit preferences, locally selected sources, pins, desired scope | Website. Keep raw files transient. |
| Proposal | draft revision, provenance, goal, ordered references, estimated time, capability gaps, readiness | AI adapter or reviewed catalog. Cannot write saves. |
| Accepted route | stable world and module IDs, content versions, original required IDs, dependencies and optional parent links | Existing world and expedition model |
| Location | saved seed and generator version, area, cell, footprint, family, variant, entry and paired return | World chart. Never derive an old location from a new title. |
| Activity state | module and version, step, committed guess, controlled inputs, previous and current run IDs, recall queue | Learning. Same instance across views. |
| Attempt | attempt ID, skill and case ID, source version, first response, time, support, outcome, reason and revision | Local learning record. Preserve original and retry separately. |
| Resume point | world, area, activity, step, selected run, view, focus target, scroll, camera, origin | Website and World supply their part. Save through one owner. |
| Change | request ID, expected revision, source and version, intent, previewed additions, placement, return and undo dependency | Existing patch path extended by Command Center |
| Result | verified event ID, task, evidence refs, award identity and mission condition | Learning checker. World and Progress render consequences. |
| Journal | kind, author, origin, optional destination, selected run and local content | Local storage. Separate personal notes, recorded facts, inference and fictional clue. |

**Example record across views.** World orbit-A has required IDs term, speed, check. Run circle-1 belongs to speed version 1. Request seed-7 at revision 4 proposes gravity-7, an optional child of speed referencing circle-1. After Plant the world is revision 5 with the same required IDs. A second click returns the existing result. A different stale request must re-preview. Return restores circle-1 even if another run was tried since. Never identify an attempt by array index.

## Boundaries and validation

**Current wire limits.** The inspected web request trims the prompt and rejects empty or over 600 characters. Keep a longer draft local and let the learner select an excerpt. The backend accepts quick or full paths. Standalone requests allow overview, flashcards or quiz, with separate rules for selected context and rework. A valid minimax expedition module does not imply a standalone minimax request. Current guide values are coach, direct, rival and clumsy. Do not send new style names or length labels to that endpoint.

1. Keep App.tsx and AppShell routing and layout small. Reuse pages, study, activities, map, world and services. Keep two deployment roots. No new database, game engine, agent service or package by default.
2. Local preview is free. For live work use approved context → FastAPI request → generation and provider → backend/contracts.py → services/expedition.ts → safe registry → preview. Keep visitor behavior separately tested. A checked response is still a proposal.
3. Current expedition types are overview, flashcards, quiz and minimax. Keep the first orbit model an app-owned reviewed activity bound by trusted catalog ID and version. Never select it by AI title or arbitrary asset path. If a new serialized type is needed, change Python and TypeScript validators, valid and invalid fixtures, registry, renderer, migration and tests together. Unsupported tools get an explicitly offered example.
4. Enforce unique IDs, bounded sizes, legal fields, distinct choices, answer indexes, bounded scores, valid edges and reachability from the entry. A recommended path can have backlinks. Validate prerequisite cycles separately. A usable return path may use the parent link rather than a reverse prerequisite.
5. Dry-run placement and progress updates on a copy. Recheck revision and latest storage before applying. On conflict, retain both drafts and ask for re-preview. Write the validated snapshot before publishing success. Preserve recoverable last-good data on quota or parse failure. Reject a partial cross-world gate. If storage lacks atomic multi-save, keep cross-world actions disabled until recovery is tested.
6. Old saves without these fields keep their current render path. Derive missing defaults from accepted content and legacy completion evidence, distinguish known additions, leave ambiguous records intact for review. Never silently rechart or back-pay XP. Reject unsupported future versions without overwriting. Test a copy twice for idempotence.

## Evidence and awards

| Question | Rule |
|---|---|
| What did I finish? | Count distinct completed original required IDs. A branch has its own count. Four of four stays complete. |
| How did I do first? | Store original wording and first score per assessment version. A changed key creates a fresh version. Retrying never rewrites the first. |
| What did I earn? | One award per world and stop, shared by both views. Lesson 10, practice/quiz 15, experiment 20. One event feeds Explorer and World counters once each, one notification, 100 per cosmetic level. No bonus for a skin, replay or edit. |
| What can I explain? | Discovered on exposure, Practiced on attempt, Understood on a fresh unaided decision with reason, Applied on transfer, Retained on delayed independent success. Store evidence flags. Retention does not require a transfer opportunity. |
| What qualifies as fresh? | Unseen equivalent case with no prior solution or revealing hint. Proposed delay for retention is at least one day. Self-reflection is recorded without automatic correctness. Only reviewed skill equivalence crosses worlds. |

**Rework.** Select sentence, card, example or activity. Compare original and proposed revision with scope and preserved records. Apply, Cancel and Undo operate on that scope only. Flagged errors remain visible with status until reviewed. The original attempt stays attached to the original version. Reject unsafe undo when later dependencies exist.
