# 07 · Art direction / Read the island at a glance

[Start](README.md) · World draws, Website checks legibility, Command Center approves the style sample.

![Left painted gouache, middle faceted illustration, right pixel mosaic](art/styles.png)

| Direction | Strength | Risk |
|---|---|---|
| A · Painted gouache | Warm, atmospheric, intimate tree village | Texture can swallow small roads and makes variant seams harder to match. |
| **B · Faceted illustration** | Clean, repeatable silhouettes. The heart, roof and path still read small. | Flat islands feel interchangeable unless each has a distinctive profile and local rule. |
| C · Pixel mosaic | Characterful strong identity at fixed zoom | Continuous zoom and type scaling can shimmer. Requires stricter asset sizes. |

**Recommend B throughout.** Test its quiet side in a real reading view. The [planting concept](art/plant.png) shows spacing and scale. Treat labels as live UI. In production anchor the Relay name directly to its base, keep the bridge dark until restored and draw only justified destinations. Do not ship a flattened screenshot as the map.

## What is a biome?

A **biome** is the visual and environmental language of a place. A **variant** changes light, materials and a few props within that language. The **landmark** tells you what you can do. A **module** is the actual work. Difficulty and help remain independent. A math lesson can live in a market or a logic temple without changing the answer.

Verdant Plains is the starting ground, Cosmic Void separates destinations and Riftlands is a reversible fracture treatment. These three support the eight subject families below. For V5 make one playable treatment per family, plus a second variant in one family to prove reuse. The other names guide swaps, not 24 bespoke maps.

| Family and variants, first in bold | Distinctive silhouette | A clue the learner can change |
|---|---|---|
| Lexicon · **Violet Archives**, Whispering Forest, Library of Mirrors | Spiral library with pages orbiting black stone | Restore the sentence and the correct word lights a path. |
| Infinite Plane · **Balance Isles**, Prism Valley, White Field | Equation temple on twin suspended shelves | Balanced expressions align a crossing. |
| Living Wilds · **Primordial Wilds**, Fungal Depths, Cellular Sea | Tree town built around a pulsing root | Trace resource flow and watch a branch recover. |
| Elemental Frontier · **Shattered Moon**, Frozen Expanse, Mirrorlands | Observatory inside a broken crescent | Compare an orbit trail with the first run. |
| Machine District · **Broken Engine**, Clockwork City, Neon Foundry | Split gear towers around a decision core | The opponent's forced route lights through both gears. |
| Ancient Realms · **Witness Isles**, Forgotten Desert, Sunken Kingdom | Facing monuments and buried streets | Matching records reveal one shared origin. |
| Grand Republic · **Merchant Islands**, Assembly, Workshop Quarter | Stacked port terraces and hanging cargo | A missing shipment changes offers at one stall. |
| Dreamlands · **Living Canvas**, Resonant Isles, Arcane Highlands | A stair folded through a studio window | Changing the crop moves the focal point. |

**Variant proof.** Reuse the Lexicon's footprint and entrance. Violet Archives uses amethyst, paper and a spiral stair. Library of Mirrors uses pale silver, two upright glass slabs and a reflected sentence. Retain the book icon and the same hit area. No reroll after reload.

## Monument kit

- **Relay.** Three giant telescope arms surround a floating glass heart in brass rings. Give it the largest silhouette, a human-scale door and one warm lamp. A single ring turns toward the most recent branch. Keep Observatory as a selectable skin.
- **Topic settlement.** Two small homes and one functional building around a shared clearing. A campfire hosts a worked story, a treehouse hosts cards, twin mirrors compare evidence. Show only one primary entrance. Minor activities live inside.
- **Instruments.** Workshop builds, laboratory tests, archive compares, rune garden recalls. Portal shows a paired destination. An incomplete standing-stone circle hosts trials. During Eclipse the missing stone rises upside down, casting a shadow toward the light.
- **Clarity.** Keep activity icon and verb across families. A glass seed has two leaves. A planted question leaves one small leaf at its origin. Dotted proposals become solid paths. Label statuses. Do not make every prop glow.

## Production test before multiplying assets

Use an elevated three-quarter orthographic camera, top-left light, three large value steps, matte stone, warm brass edges, mint glass and blue-violet shadow. Suggested colors are void #101538, ink #123C34, paper #FFF9E9, brass #E3AD50 and mint #83F5C5. Use dark ink on light controls. Validate contrast after compositing. Keep natural, cyan, violet, amber, crimson and eclipse themes independent of state.

Build a single island kit with a coast, two slope pieces, path, bridge, portal pair, seven function markers and family silhouettes. Each asset records source, rights, dimensions, ground anchor, door, footprint, interaction bounds, label anchor, zoom threshold and bytes. Render the Relay and one satellite in normal, preview, completed and fractured states. Check in grayscale, at 32/64/128 px silhouettes, two map seeds, bright and dark palettes, phone and desktop. Ask a newcomer to point to home, next action and exit. If they miss, simplify before adding scenery. Replace dated structures through a visual mapping keyed by role while preserving old IDs and footprints.
