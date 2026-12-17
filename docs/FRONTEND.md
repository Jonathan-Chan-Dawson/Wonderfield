# Frontend guide

Choose the smallest change that covers your task. For example, to adjust the color of every primary button, edit the iris token in [theme.ts](../src/ui/theme.ts). To change only the shape of those buttons, edit [controls.tsx](../src/ui/controls.tsx).

## Where each change belongs

| Change | File |
| --- | --- |
| Prompt and recent worlds | [Home](../src/app/index.tsx) |
| Shared header, spacing and recovery screen | [Page](../src/ui/Page.tsx) |
| In-app robot | [Byte](../src/ui/Byte.tsx) |
| Library cards, rename and delete | [WorldCard](../src/worlds/WorldCard.tsx) |
| Camera, gestures, nodes and minimap | [Canvas](../src/worlds/Canvas.tsx) |
| Lesson, card or question layouts | [Overview](../src/modules/Overview.tsx), [Flashcards](../src/modules/Flashcards.tsx), [Quiz](../src/modules/Quiz.tsx) |
| Activity labels, colors and renderer selection | [Registry](../src/modules/registry.ts) |

Keep screens in src/app. Expo Router uses the folder names to construct URLs. The world route selects a world by id. Its nested modules route selects an activity by mid. Keep reusable controls outside the routes so they never become pages.

Import shared controls from @/ui in screens. Inside src/ui, use direct sibling imports to avoid circular dependencies. Keep transient state such as a flipped card in the renderer. Save durable progress through the save callback. See [module instructions](MODULE_SYSTEM.md) for a new activity type.

## Artwork

Keep app-owned images directly under [assets](../assets). Use lowercase descriptive filenames. The three exports have different platform requirements.

| File | Use |
| --- | --- |
| icon.png | Opaque 1024 by 1024 launcher icon |
| byte.png | Transparent 1024 by 1024 Android foreground and splash artwork with safe padding |
| favicon.png | 64 by 64 browser tab icon |

[app.json](../app.json) maps the files to platforms. Keep its launch background in sync with the theme. When rebranding, also update the in-app BYTE component. Check native icons and splash on a build, since web preview only shows the favicon.

## Before review

Run the [project checks](../README.md#verify-a-change). Try a narrow screen and a laptop. Create a world, reposition a node, complete an activity, then reopen the world after a browser reload. Include screenshots and mention any untested platforms.
