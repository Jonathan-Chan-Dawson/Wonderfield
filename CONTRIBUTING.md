# Working together

Start from current main. Use one branch per change and link its Trello card. Coordinate before moving paths or changing the world format. Preserve other contributors’ edits.

- Frontend owns pages, the map and interactions in web-frontend/src. Keep route setup in App.tsx. Put shared controls in common/ and activity behavior in activities/.
- Backend owns FastAPI, validation, access controls and migrations. AI owns provider behavior and prompt quality. Agree on sample inputs and responses together before connecting clients.
- Expo is a secondary reference. Keep its routes thin. Change its registry, both validators and reviewed fixtures together when changing its contract.
- Lead coordinates integration and the demo. Ask a teammate to try the main journey before merging.

Use the [README checks](README.md) for the areas touched. Include purpose, screenshots for UI, checks run, known limitations and schema or privacy implications in the PR. Flag deployment changes for both projects.

Comment on constraints that could surprise a teammate. Use Python docstrings for public behavior. Do not commit secrets, local environments, node_modules or builds. Treat model responses as untrusted data. Render only known components and never execute model output.
