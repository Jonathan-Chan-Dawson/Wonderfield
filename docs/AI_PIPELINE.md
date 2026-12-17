# BYTE

BYTE is a playful guide. The robot, prompt shortcuts and one local expansion are scripted. No model runs. An unset API URL selects the bundled fixture. HTTP mode sends only the prompt to the configured server, which reads that same fixture.

Pydantic in backend/contracts.py is authoritative. Inspect World.model_json_schema() or FastAPI OpenAPI for the portable schema. Keep the Zod mirror and request lengths in src/worlds/model.ts synchronized in the same pull request. Both test suites consume shared/python.json. Check graph references separately because JSON Schema cannot express those checks directly.

A future provider in backend/generation.py should receive minimal context, request structured data from a server-side model, parse and validate, allow one bounded repair, and report failures. Treat attachments as untrusted content. Keep Generate, Expand, Refine and Explain behind explicit application permissions. Never execute model text or give it database credentials. Algorithms should be pure bounded functions returning traces for the UI.
