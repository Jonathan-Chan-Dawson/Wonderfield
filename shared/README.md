# Editing the demo world

[python.json](python.json) supplies the five starting discoveries. The offline app imports it and FastAPI reads the same file. [bonus.json](bonus.json) supplies one additional overview when a learner expands the map.

## Example edit

To change the first flashcard, open python.json and find the module with key `words`. Edit the first front and back strings in config.cards. Run `npm test`, then generate a fresh world. Existing saved worlds keep their original content.

## Keep these relationships intact

- Give each module a unique lowercase key. Connection source and target values must reference different existing keys. The first module anchors the topic connection.
- The optional expansion links from `flow` to `loops`. Keep that key available or update expand in [model.ts](../src/worlds/model.ts).
- A quiz answer is the zero-based index into options. When reordering choices, update both the answer and explanation.
- Adding a starting node may require changing the initial layout in create and the module count on Home. Check for overlap after expansion.
- When the data shape changes, update [Pydantic](../backend/contracts.py), [Zod](../src/worlds/model.ts) and both test suites together. See [the API guide](../docs/AI_PIPELINE.md).
