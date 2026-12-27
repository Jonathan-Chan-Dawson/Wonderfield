# Map style study

## V4 map inventory

| Owner and source | Runtime art | Placement and state |
| --- | --- | --- |
| 01, supplied original transparent lantern | `src/map/art/wonder-beacon.png` | One master, bottom center at the chosen point. A draft and a saved lantern share it. |
| 01, local vector artwork | `src/map/art/civilizations/Valley.tsx` | Stonebanks archive and Reed Cities landing. Two silhouettes. The changed landing is a state of the same object. |
| 02, illustrated guide observations | `src/world/living/art/` | Flood stone, mooring and shared rope. These are inspection sketches only. |
| 03, interface waymarks | `src/map/ui/Waymark.tsx` | The lakeside emblem replaces a generic house. Other symbols await suitable markers. |

For a new shore object, start from the saved channel in `map/generation/shore.ts`. Select a stable dry or shallow site using a named seed and reject footprints near roads and lesson doors. Reserve the same footprint before scenery scatter. Draw it under the terrain mask in `render/Landscape.tsx` and place any accessible target separately. Compare the same seed across zoom, reload and lore-off. Preserve old coordinates if art changes. The independent valley pilot and other cultural silhouettes are outside this inventory.

## Selected direction and production assets

The later nine-way comparison settled on option 2. The original four-way study below records the earlier exploration. [Map assets](../web-frontend/src/map/art/) contain four WebP atlases from the built-in image generator, packed for use in SVG. Sprite.tsx contains source rectangles, anchors, palette assignments and building variations. These are generated illustrations. Ground, water and props are combined at runtime. No third-party game files or pregenerated full islands.

The production briefs shared one elevated camera, soft gouache edges, bright readable shapes, aged masonry and bronze, upper-left light and discreet blue details. The following lists record the subjects and layout of each generation.

- Landmarks. Transparent three-by-three sheet with an observatory, library, tower, gate, relay, mill, glasshouse, lodge and keep.
- Wilds. Transparent three-by-three sheet with two green trees, frost fir, rocks, crystals, arch, peak, cliff and stone bridge.
- Relics. Transparent three-by-three sheet with luminous mushrooms, willow, floating fragment, volcanic outcrop, dune, wheel, coral, small guardian dragon and a pale unfinished arch.
- Terrain. Four square painted surface samples for grassy fields, frost, dusk and turquoise water. Mirror in world coordinates to continue across tile boundaries.

Preview only. The built-in imagegen tool produced one comparison board for choosing a direction. No background scene is loaded by Vite. Production artwork must remain separate reusable pieces, with paths, interaction targets, labels and layout owned by code.

## Prompt

Create a single gorgeous square 2x2 game environment art direction comparison board, edge-to-edge images divided by thin warm white gutters. It is for an original exploration game, Wonderfield, where the old city studied questions using ancient science. Four DISTINCT interpretations of exactly the same small playable map location, identical orthographic 45 degree elevated three-quarter view in all quadrants, no sky or horizon. Each quadrant contains ONE major landmark, a small asymmetric circular stone observatory archive with an open copper dome and a large tilted bronze orbital ring around a levitating cyan core, warmly lit arched doorway facing camera reached by worn steps, fallen ruined arch on right, a tiny glowing relay obelisk, three clustered conifers, a winding pale path over a short timber bridge crossing a turquoise stream, grassy banks with exposed rocks. The landmark takes 45% of each panel, strong silhouette, open foreground. Upper-left sunlight. Legible at phone size. Make a small discreet cream badge in the top left corner of each panel with the single black letter A, B, C, D respectively. No other typography, no characters or UI. A upper left: cinematic photorealistic ancient ruins, realistic weathered basalt masonry, oxidized verdigris copper, damp moss, glints in water, rich atmospheric late afternoon sun and shadows, intricate realistic PBR materials, believable wilderness. B upper right: luminous painterly adventure illustration, exquisitely art-directed stylized fantasy, expressive gouache brushwork, warm ivory sunlit masonry and vivid orange copper dome, rich teal shadows, grass with wildflowers and golden dappled light, expressive clean silhouette. C lower left: beautifully crafted miniature 3D physical tabletop diorama; chunky tactile chiseled limestone and burnished copper, rounded sculpted evergreen trees, handmade resin water, crisp ambient occlusion, toy-like volumes, soft sunny studio lighting, charming tiny flowers. D lower right: exceptionally detailed retro pixel art RPG landscape, visibly pixelated sharp stepped edges and hand-placed clusters, pine greens, jewel turquoise pools, glowing cyan technology in mystical twilight, golden windows. All four should be spectacular and different, the same composition in every panel so the user can compare.
