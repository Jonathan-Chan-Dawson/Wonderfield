# Adding activities

For a new lesson copy a module in shared/python.json, assign a unique lowercase key, change its title and config, and connect it using the key. Keep the optional bonus key reserved. Check placement in create() and expand(). The example in shared/bonus.json shows a complete single lesson.

For a new template such as matching

1. Agree on a minimal config such as `{"pairs":[{"left":"int","right":"integer"}]}`. Add bounded Pydantic models in backend/contracts.py and extend the discriminated union. Update the module-types route.
2. Mirror the schema in src/worlds/model.ts and add the type to activity. Decide how to represent matched pairs and completion in saved progress. Migrate old saves if the shape changes.
3. Create one file per renderer under src/modules, following [Flashcards](../src/modules/Flashcards.tsx). Import Props from ./types. Write a trusted React component receiving module, p and save. Narrow module.type before reading config. Persist a pair once and finish when every pair matches.
4. Register the renderer, icon, color, defaults, description, schema and completion rule in src/modules/registry.ts. Canvas and focus view use the same entry.
5. Add a shared fixture and tests for malformed pairs, restart, completion and reload. Verify on a small screen.

Overview completes manually. Decks require every card known. Quizzes grade locally by zero-based index and complete on Finish. Use quiz for both practice and assessment.

## Worked extension

Follow Minimax.tsx for a bounded simulation. Register its schema, metadata and renderer in registry.ts. The app owns scoring. Progress stores completion and keeps trial scores local. AddDeck.tsx demonstrates manual expansion. It validates a deck, then attaches it to the current module without rebuilding other activities.
