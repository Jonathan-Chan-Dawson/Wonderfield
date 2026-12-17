# Connecting BYTE

The demo uses two reviewed worlds. No model or API key is required.

1. Home collects a prompt and path. src/worlds/generate.ts previews local samples. With EXPO_PUBLIC_API_URL set, it sends only those two fields to POST /api/v1/worlds/generate.
2. backend/main.py validates the request. backend/generation.py defaults to demo. To try a provider in tests, pass `generate(request, structured_provider(complete))`. The callback accepts system instructions, a separate learner payload, and World.model_json_schema(). It returns a JSON string. See the fake provider test in backend/test_api.py.
3. Pydantic validates the response, including references and answer indices. Keep its mirror in src/worlds/model.ts synchronized. The browser assigns IDs, layout and progress. The renderer computes minimax scores and grades quizzes. Never execute model output.
4. Before enabling network inference, add server-only credentials, authentication, request limits, timeouts and a budget. Check learning objectives, graph reachability and requested module counts. Switch the demo labels and preview to reflect the actual provider. Never send private decks or the whole library by default.

## Future actions

For Expand, propose one validated activity and an existing source key. Preview it before calling expand. For Refine, preserve the module key, show proposed changes and confirm any progress reset if card order or answers change. Keep both operations separate from whole-world generation.
