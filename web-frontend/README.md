# Wonderfield — Explore knowledge. Build your own learning world.

> **Professional redesign:** ivory / forest / lime / coral / amber / sage design system, XP + levels + streaks + daily goals + achievement badges, celebrations, redesigned map, and a mobile module list view.

An AI-style interactive learning app with a gamified learning loop (discover → explore → learn → complete → reward → unlock). Enter a topic, get a 2D knowledge map of connected modules, study each one with flashcards, quizzes, a matching game and a Pomodoro timer, edit everything, and watch your progress grow.

This is a **frontend-only MVP**. No API key or backend is needed: world generation is a local mock. Data is saved in your browser's LocalStorage.

**Stack:** React 18, TypeScript, Vite, Tailwind CSS 3, @xyflow/react (React Flow), Framer Motion, Lucide React, React Router (hash routing).

## 1. Install Node.js
1. Go to https://nodejs.org and download the **LTS** version (Node 18 or newer).
2. Run the installer with default options.
3. Check it worked: open a terminal (Command Prompt / PowerShell / Terminal) and run `node -v` and `npm -v`. Both should print version numbers.

## 2. Extract the project
Unzip `wonderfield.zip` (right-click → Extract All on Windows, double-click on macOS). Then open a terminal inside the extracted `wonderfield` folder:
```bash
cd path/to/wonderfield
```

## 3. Install dependencies
```bash
npm install
```

## 4. Run the development server
```bash
npm run dev
```
Open the address it prints (usually http://localhost:5173).

Other useful commands:
```bash
npm run typecheck   # TypeScript check only
```

## 5. Build the production version
```bash
npm run build       # type-checks, then outputs to dist/
npm run preview     # serves dist/ locally to try it
```
`dist/` is plain static files. Hash routing (`/#/world/...`) means it works on any static host with no server rewrites.

> Fonts load from Google Fonts. Offline, the app falls back to system fonts.

## 6. Where to connect a future AI backend
All "AI" calls go through one file: **`src/services/ai.ts`**. It defines an `AiService` interface:

| Method | Purpose |
|---|---|
| `generateWorld(prompt)` | Turn a prompt into a full `World` (modules, edges, positions) |
| `expandTopic(world, module)` | Return new modules + edges that branch from a module |
| `regenerateModule(module, instruction)` | Return a patch (description, objectives, terms) for one module |

Right now `ai` points at the mock in `src/services/generator.ts`. To use a real backend, write an object with the same three methods that calls your API with `fetch`, and export it as `ai`. Keep API keys on your server, never in the frontend. The UI does not need to change as long as you return the types in `src/types/index.ts`.

## 7. How the mock generation system works
* **Curricula** live in `src/data/topics.ts`. Four topics are hand-written (Python, Machine Learning, Psychology, How the Internet Works). Each has regions → lessons, and each lesson has a few `[term, definition]` pairs.
* `generateWorld` matches your prompt against each topic's keyword regex. No match? It builds a general outline (Foundations, Core Ideas, Going Deeper, Projects) named after your prompt, which you can then edit and expand.
* **Layout:** the central topic sits at the origin, regions are spaced around it on a circle, and lessons fan outward from their region. Coloured halos behind each group are drawn from the module positions.
* **Prerequisites** are the edges: a module is *locked* until everything pointing at it is complete, *current* when it is unlocked, and *completed* once you finish it.
* **Activities** are built from each module's terms (`src/services/activities.ts`): flashcards = term/definition, matching = terms vs. definitions, quiz = “which statement describes this term?” with distractors borrowed from other modules in the same world. Scoring 70%+ on a quiz completes the module.
* `expandTopic` and `regenerateModule` return templated content after a short delay so the UI behaves like a real request.

## Design system
Colours are Tailwind tokens in `tailwind.config.js`: `ivory` (backgrounds), `forest` (primary surfaces/nav), `lime` (active, progress, rewards), `coral` (interactive highlights), `amber` (rewards), `sage` (secondary), `charcoal` (text). Fonts: Fraunces (display) + Instrument Sans (body). Motion uses Framer Motion and respects `prefers-reduced-motion`. There is no purple anywhere; worlds saved by the first release are migrated to the new palette on load (`src/utils/storage.ts`).

## Gamification
XP, level, streak, daily goal and badges are **derived from each world's saved history** (`src/utils/stats.ts`), so there is no separate score to desync. Edit XP values in `ActivityModal.tsx` / `stats.ts`, and add badges to `ACHIEVEMENTS`. Celebrations and XP toasts live in `src/hooks/useRewards.tsx`.

## Project structure
```
src/
  components/  layout, dashboard, world, knowledge-map, modules, activities, common
  pages/       Dashboard, CreateWorld, World, Activity
  hooks/       useWorlds (state + LocalStorage), useCreateWorld
  services/    ai.ts (backend seam), generator.ts (mock), worldOps.ts, activities.ts
  data/        topics.ts (starter curricula)
  types/       shared TypeScript types
  utils/       storage, formatting, progress/status helpers
```
LocalStorage key: `wonderfield.worlds.v1` (clear it in browser dev tools to reset everything).
