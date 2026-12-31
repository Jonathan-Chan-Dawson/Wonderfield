# 01 · What exists and what changed

[Start](README.md) / Snapshot of 31 December 2026. Evidence comes from local source, the shared document, preview images, prior check results and four independent read-only specialist reports. The folder is in the planning checkout. Source paths below refer to the separate Controls and Expanse worktrees.

## Resolve the baselines first

| Evidence | Consequence |
|---|---|
| C:/dev/Wonderfield is a dirty V2 checkout with later work. The workspace has numerous separate experimental trees. | Only new planning material lives here. Never sweep unrelated changes into V5. |
| In C:/workspace the common ancestor is 6e2e67e, also at Wonderfield-hex-echo. The named v4-review tree points at 4504939. Wonderfield-v2 holds a different V4 line. | Use exact commit IDs. Compare [V4 PR 5](https://github.com/Jonathan-Chan-Dawson/Wonderfield/pull/5) and current main before proposing a PR base. Record any required V4 dependencies. |
| Wonderfield-v5-controls at 4675a26 includes three commits after a9081a1 for header/sidebar choice, collapse and themes. | Use as candidate integration starting point after confirming the refs again. |
| Wonderfield-v5-expanse at e2f99ce plus nine modified files and untracked OuterIslands.tsx and art/expanse. | Ask its owner to identify a complete snapshot. A commit-only comparison misses the outer islands, art and tests. Never reset, stash or overwrite the author's tree. |
| Travel.tsx and tests/browser/rift.mjs overlap. TrailMap, Relief, SecondSignal, zoom, expanse and rift checks also change locally. | Reconcile camera transforms, click location, responsive dock, receiver stacking and assertions by hand. A passing text merge proves little. |
| Earlier separate runs reported 114/114 frontend tests per branch and no type diagnostics then. | Those results predate current Controls. No combined build, current live provider, production preview or human learning outcome verified in this review. |

Keep Vite under web-frontend and FastAPI under backend. Preserve the separate legacy root deployment and Expo. Treat the island, hex, valley, Pixi, beacon and old study branches as references. Compare a specific behavior before borrowing it. No bulk branch imports.

## Evidence by product area

| Area | Reuse from source | Missing proof or redesign |
|---|---|---|
| §1 | AppShell, navigationLayout.css, usePreferences, DashboardPage, CreateWorldPage, WorldBrief, StudyDock, DiscoveryJournal | Persistent shared draft, editable plan, honest generation status, true quiet view and precise resume. GeneratingOverlay contains a 600 ms timer. Verify where it is mounted before replacing it. |
| §2 | study/StudyTools.tsx, StudyLibrary, studySessions, RuleLab, BlueGlass, studyWorld, Matching and Challenge patterns | Radius clock only. A Space catalog match does not supply a speed investigation. Add lexical near misses, transfer evidence and consistent first scores. |
| §3 | map/generation/chart.ts, atlas.ts, roads, frontier cells, camera per area, settlement, patch.ts and volcanicPatch.ts | Distant silhouettes are scenery. Give destinations actual addresses. Replace volcanic-only placement assumptions, stabilize coordinates, reconcile two camera models, redesign landmark set. |
| §4 | backend/contracts.py, generation.py, wonderverse/prompts.py, beacon_suggestions.py, services/expedition.ts, DiscoveryFollowup and Journal | Validate reachable routes and bounded proposed changes. Separate tutor memory from provider permission. Distinguish hosted visitor key flow from server-funded AI. |
| Evidence | Existing first scores, review dates and flat 10 XP | One reward ledger, immutable required route and separate concept evidence. Preserve legacy achievements. |

## Reading the revised source

- [Introduction](https://docs.google.com/document/d/1bXYmAZfIht28rmUuHUr7zh0OmRUXXjvTpUUYoGlSpXw/edit?tab=t.0) gives the question-first goal. [Development Strategy](https://docs.google.com/document/d/1bXYmAZfIht28rmUuHUr7zh0OmRUXXjvTpUUYoGlSpXw/edit?tab=t.on1mhzzd9y4f) sets the seven proofs, orbit walkthrough and calendar. [Collaboration](https://docs.google.com/document/d/1bXYmAZfIht28rmUuHUr7zh0OmRUXXjvTpUUYoGlSpXw/edit?tab=t.3d00jw17j09z) sets V6 review duties. Sections 1–4 are linked in the corresponding agent briefs.
- [Official Lore](https://docs.google.com/document/d/1bXYmAZfIht28rmUuHUr7zh0OmRUXXjvTpUUYoGlSpXw/edit?tab=t.w05o26x63wge) governs character motivations and reveals. [Idea Vault](https://docs.google.com/document/d/1bXYmAZfIht28rmUuHUr7zh0OmRUXXjvTpUUYoGlSpXw/edit?tab=t.qi0q1v9820xq) contributes Word Ecosystem and first-guess comparisons. Keep its ninth Law and alternate geography speculative. [Old Lore](https://docs.google.com/document/d/1bXYmAZfIht28rmUuHUr7zh0OmRUXXjvTpUUYoGlSpXw/edit?tab=t.o156djin8lvk) offers useful art footprint checks. Retire the conflicting 4:17 clock and edge fog.
- The screenshots mix builds. Preserve the existing cream reading panels, focused prompt, anchored Beacon and compact Journal. Borrow the concept drawings' legible island edges, two-way comparison and luminous seed. Reduce ornate frames, repeated navigation and decorative distractions during study. The V4 receiver and expanded-map previews illustrate two scales, not a verified combined UI.
- The external Wonderfield-V5-Coordination/START.md and empty handoff forms still describe the mill-first audit. All four agents returned their updated reviews **in chat**. That folder was left intact. These conclusions supersede its demo scope for this proposal.
