# V5 local preview and handoff

[Home](http://127.0.0.1:5185/) · [Create](http://127.0.0.1:5185/#/create) · [Plan preview](art/create-preview.png) · [World](art/poetry-world.png) · [Phone](art/phone.png) · [Terrain and growth](art/terrain-check.png)

This is a local integration build on `feat/v5-foundation` in `V5.local`. Keep the same browser, address and port for saves. The second preview on port 5276 has separate storage. If needed, restart Vite from `web-frontend` with `npm run dev -- --host 127.0.0.1 --port 5185 --strictPort`. No key is needed for the walkthrough. No publish or merge has been performed.

## Try one complete journey

1. In Create, ask **How do line breaks affect poetry?** Select **Standard → Customize world → Branching tree → Preview plan**. Check the topic outline and map before **Save and explore**. For a short route, leave the default size alone.
2. Select Overview and choose **Plant a Wonderseed**. Confirm the spot if prompted. Replace the suggestion with **Compare the pauses in an elegy and a spoken monologue.** Choose **Preview exercise → Keep here**. The self-guided exercise asks you to compare your own evidence. Reload. Look for the new discovery and the sprout at home. **Field Kit → Missions** counts one plant automatically.
3. Open the original lesson and choose **Quick Study → Refine activity**. Edit the worked example, preview it, save, then undo before leaving. Finish the lesson. Reopen the map and check the same landmark for completion. A second attempt must preserve the first score.
4. With story enabled and unfinished stops, select **Field Kit → Zero in this world → Chaos → Eclipse the map**. Reload. Complete distinct original activities to restore daylight, or select **Off** to clear the effect immediately. The separate Eclipse trial can be left at any time.
5. From Home choose **The brain → Save and explore**. Reload **Human Psychology**. Expect a [memory-related Wonderseed](art/psychology.png). The fresh starter must have no fishing dock, watermill, cottage or lake-bed controls. Keep older village saves readable. The public control is **Wonderseed**. Internal Beacon identifiers and `/#/beacon` remain for compatibility.

## Coverage against the planning document

| Section | Working locally | Partial or missing |
| --- | --- | --- |
| 1 · Website | Home and Create share a draft. Preview a route, customize shape, branches, terrain, progression and story, save and reopen. Paste vocabulary or import plain text. | General attachment ingestion and sharing remain open. Provider-backed custom creation needs a configured service and consent. |
| 2 · Learning | Learn, Practice and Experiment reuse saved activities in Study and on the map. Review cards, take a quiz with delayed feedback, change a graph or orbit, and trace a bounded loop. Refine supported fields with preview and one-step undo. | Undo is session-local. Full activity regeneration, resuming every unfinished interaction, independent mastery evidence for all formats and region-specific mastery missions remain open. |
| 3 · World | Eight academic families and fourteen terrain choices. Archipelago, Journey, Central hub and Branching tree use topic groups. Plant beside an activity or from Overview. Optional scattered seeds, missions, fragments and restoration reuse saved progress. | Shared architecture and accents cover the families. Some silhouettes repeat. Additional shapes, deeper regional variations and longer guardian stories remain open. Branches are bounded by available material, up to five topic groups, 20 activities and 60 links. |
| 4 · Infinity and Zero | Local coaching, contextual suggestions, companion preferences, optional challenge, per-world intensity and reversible eclipse. Story off suppresses Zero. | Live response quality, adaptive memory across sessions and expanded encounters need further work or verification. |

## Evidence and boundaries

- The local catalog supplies prepared activities. For an unfamiliar question, use the explicitly labeled offline exercise, edit an outline or request generation with a configured provider. The exercise supplies a method and leaves factual research to the learner. Previewing a prepared route requires no provider call. Generated content can only configure supported templates.
- Vocabulary import uses a heading such as `# Travel` followed by 2–12 lines like `gare = station | Je cherche la gare.` per group. Include up to five groups. Keep examples with the term that they illustrate.
- Missions count distinct original completions, completed quizzes and kept Wonderseeds. Finishing a quiz does not certify mastery. The Five Fragments appears on routes with at least five original activities. Rewards derive from the saved IDs. Reloading or retrying cannot add a second reward.
- [Foundation tests](../../web-frontend/tests/v5-foundation.mjs) exercise all eight families on quick and full routes, old positions, first scores, duplicate saves and two unfamiliar prompts about oral testimony and urban noise, bats and zoning. [Terrain contact sheet](art/terrain-check.png) uses a controlled camera and seed, with a planting comparison at the end.
- Run `node --test --test-concurrency=4 tests/*.mjs src/map/generation/*.test.mjs` and `npm run build` in `web-frontend`. Build includes TypeScript. Run `python -m pytest backend` at the project root. Local results were 156 frontend and 183 backend tests passing. Starlette reports one TestClient deprecation warning. Web has no lint script. A focused ESLint run covered changed TypeScript files.
- With Playwright and Chromium available, set `WONDERFIELD_TEST_URL` to the origin without a trailing slash. Run `node tests/browser/topics.mjs` for poetry, editing, Zero and psychology, and `node tests/browser/seed.mjs` for 1366 and 390 pixel layouts. These tests block external calls. Browser viewport checks leave physical phone testing, full accessibility review and live provider checks open. See [release checks](12-release.md).

## Proposed shared document edits for review

1. **Website** — Show the difference between a prepared lesson, a learner-led exercise and a live request before generation.
2. **Learning** — Use Learn, Practice and Experiment as the visible choices. Describe a test as independent Practice with feedback afterward. Record finishing, passing and independent mastery separately.
3. **World** — Distinguish the central Overview from each topic's smaller landmarks. Use Wonderseed for a new linked question and Refine for changing the current activity. State that original positions and first scores survive growth.
4. **Infinity and Zero** — Separate teaching preferences from the world’s Off, Subtle, Standard and Chaos setting. Document immediate restoration and the quiet Study path.

The shared document and Section 5 are unchanged.
