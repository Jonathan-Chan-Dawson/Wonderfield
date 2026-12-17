# Data flow

Expo Router owns history. The existing mobile project shares a React Native canvas across platforms. React Flow is a possible web adapter if the team accepts maintaining two renderers. PanResponder moves the camera or a node in world coordinates. Fit uses node bounds. Only the final drag is saved.

The client in src/worlds/generate.ts selects a local sample or the HTTP endpoint. The provider emits module keys and directed relationships. A generated instance gets a new world ID. The pair (world ID, key) identifies an activity and its progress. The central topic is a visual anchor. The small local record keeps title, objective, timestamps, prompt, graph, positions, camera and attempts together. Shared world timestamps cover edits in this demo. Module descriptions come from the registry. Independent module IDs, objectives, and timestamps can be added at database import.

Screens own transient selection and form fields. The provider in src/worlds/store.tsx owns the library, newest interaction first. It validates the versioned browser snapshot before loading or saving. Invalid snapshots remain untouched. Storage is limited to 200 worlds or browser quota. No concurrent tab merging. On native, use a device storage adapter before promising persistence.

GET /health reports demo status. GET /api/v1/module-types lists supported templates. POST /api/v1/worlds/generate accepts a prompt and returns the shared world shape. No endpoint writes user data.
