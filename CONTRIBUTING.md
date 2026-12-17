# Working together

Start from a fresh branch for one small change. Use the README commands. Preserve other contributors’ work and avoid unrelated refactors.

- Lead coordinates contracts, reviews integration and owns the demo walkthrough.
- Frontend owns routes, controls, responsive layout, canvas and activity interaction.
- Backend owns endpoints, storage design, authorization and migration review.
- AI owns provider behavior, prompts, content quality and validation with backend.

Agree on contract changes before coding. Update both validators, shared samples and tests together. Explain invariants in comments. Include purpose, screenshots for UI, checks run, limitations and security or schema implications in each pull request. Ask a teammate to review the main journey before merging.

See [frontend ownership](docs/FRONTEND.md), [content editing](shared/README.md) and [API contracts](docs/AI_PIPELINE.md) before changing shared files.
