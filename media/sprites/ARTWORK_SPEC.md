# Stage 1 artwork assets

The active Phaser artwork is loaded from transparent PNGs in `media/artwork/`.
`GamePanel.js` embeds these assets for the Webview and `BootScene.js` registers
their textures and animations.

| Asset | Dimensions | Phaser use |
|---|---:|---|
| `Moonlit Tropical Lagoon Village.png` | 2172 x 724 | Scrolling panorama image |
| `undin-normal.png` | 612 x 408 | Undin normal-state image |
| `undin-angry.png` | 612 x 408 | Undin angry-state image |
| `minion-fish.png` | 866 x 288 | 108 x 144 frames; 8-frame swim loop on row 0 |
| `minion-frog.png` | 866 x 288 | 108 x 144 frames; 8-frame movement loop on row 0 |
| `minion-octupus.png` | 866 x 288 | 108 x 144 frames; 8-frame movement loop on row 0 |
| `projectile-player.png` | 866 x 288 | 144 x 288 frames; 6-frame flight loop |
| `projectile-enemy.png` | 866 x 288 | 144 x 288 frames; 6-frame flight loop |
| `water impact and explosion effects.png` | 866 x 288 | 108 x 144 frames; impact row 0 and explosion row 1 |

The three minion sheets and effect sheet use 8 columns and 2 rows. Projectile
sheets use 6 columns and one populated row. PNG source transparency is
preserved. The fish art faces right in the sheet and is flipped in-game to face
left as it swims toward the player. Boss states and the background are single
images rather than animation atlases.

The boss sheets described below are future artwork guidance; they are not
currently present or loaded.

## Boss animation sheets

Use 256 x 320 pixel frames with 8 columns per row. Leave unused cells
transparent. Total normal sheet size is 2048 x 1600; total angry sheet size is
2048 x 1280. Normal and angry sheets should align to the current Undin
illustration's face and body proportions.

| Asset path | Row (0-based) | Frames used | Animation | Playback |
|---|---:|---:|---|---|
| `boss/undin-normal.png` | 0 | 0-5 | Idle / float | Loop |
| | 1 | 0-7 | Water attack | Play on attack |
| | 2 | 0-5 | Summon minions | Play on summon |
| | 3 | 0-3 | Hit reaction | Play on damage |
| | 4 | 0-3 | Defeat | Play once |
| `boss/undin-angry.png` | 0 | 0-5 | Corrupted idle | Loop |
| | 1 | 0-7 | Corrupted wave attack | Play on attack |
| | 2 | 0-5 | Angry summon | Play on summon |
| | 3 | 0-3 | Angry hit reaction | Play on damage |
| `boss/undin-transition.png` | 0 | 0-3 | Normal to angry facial transformation | Play once |

Undin should be a large full-body aquatic spirit: flowing hair, readable arms
and face, glowing eyes, layered water shapes, and restrained corruption details.
Keep the important silhouette and face within a 220 x 300 safe area per frame.
The game's collision radius is independent of sprite artwork dimensions.

## Future boss animation sheets

All effects are transparent PNG sheets; cells are arranged left to right.

| Asset path | Frame size | Frames | Purpose |
|---|---:|---:|---|
| `effects/water-orb.png` | 64 x 64 | 4 | Normal Undin water orb |
| `effects/corrupted-orb.png` | 64 x 64 | 4 | Angry Undin orb |
| `effects/water-bolt.png` | 128 x 64 | 4 | Horizontal water bolt |
| `effects/corrupted-wave.png` | 192 x 128 | 4 | Angry wave projectile |
| `effects/summon-vortex.png` | 128 x 128 | 6 | Normal/angry summon circle |
| `effects/undin-hit.png` | 128 x 128 | 4 | Boss impact flash |
| `effects/water-splash.png` | 128 x 128 | 4 | Hit, summon, and defeat splash |
| `boss/hud-normal.png` | 600 x 80 | 1 | Ornamental blue/gold boss bar frame |
| `boss/hud-angry.png` | 600 x 80 | 1 | Ornamental violet/corrupted boss bar frame |

## Optional hero animation sheet

| Asset path | Frame size | Layout |
|---|---:|---|
| `tagabantay-actions.png` | 160 x 120 | 4 x 4: idle, fire, hit, dash rows |
`tagabantay-actions.png` is loaded only when present. The older SVG illustrations
remain in `media/artwork/` as inactive source assets; active Phaser loading uses
the PNG assets listed above.
