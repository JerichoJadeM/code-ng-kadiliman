# Ownership and Asset Record — Code ng Kadiliman

## Owner's rights statement

Jericho Jade Madolid identifies himself as the owner and rights holder of the
Code ng Kadiliman project, including its original source code, game artwork,
extension icon, documentation, and marketplace screenshots, except for
third-party materials identified separately. This statement records the
project owner's claim and is not an independent verification of ownership or
of rights in every individual asset.

The project owner's permission for covered project materials is limited to
personal, non-commercial use under the [LICENSE](./LICENSE). Modification,
redistribution, and commercial use require prior written permission.

## Scope and runtime status

The following inventory covers image files in `media/artwork/`,
`media/sprites/`, and the extension icon at `media/icon.png`. Runtime status is
based on the current Webview asset mapping, Phaser scene loading, and package
exclusions. "Unused" means not loaded by the current extension game runtime;
it does not mean the file was removed from the project.

### Extension icon

| File | Current use |
|---|---|
| `media/icon.png` | Referenced as the extension icon in `package.json`. |

### Game artwork

| File | Current use |
|---|---|
| `media/artwork/minion-fish.png` | Loaded as the fish animation sheet. |
| `media/artwork/minion-frog.png` | Loaded as the frog animation sheet. |
| `media/artwork/minion-octupus.png` | Loaded as the octopus animation sheet. |
| `media/artwork/Moonlit Tropical Lagoon Village.png` | Unused by the current runtime; the active backgrounds are the separate stage 1 village, swamp, and lake images. Excluded from the VSIX by `.vscodeignore`. |
| `media/artwork/projectile-enemy.png` | Loaded as the enemy projectile sheet. |
| `media/artwork/projectile-player.png` | Loaded as the player projectile sheet. |
| `media/artwork/stage1-foreground-grass.png` | Loaded as the foreground grass image. |
| `media/artwork/stage1-lake.png` | Loaded as the lake background. |
| `media/artwork/stage1-swamp.png` | Loaded as the swamp background. |
| `media/artwork/stage1-village.png` | Loaded as the village background. |
| `media/artwork/undin-angry.png` | Loaded for Undin's angry state. |
| `media/artwork/undin-normal.png` | Loaded for Undin's normal state. |
| `media/artwork/undin-ultimate-beam.png` | Loaded for Undin's Ultimate beam. |
| `media/artwork/undin-ultimate.png` | Loaded for Undin's Ultimate form. |

### Legacy sprite images

| File | Current use |
|---|---|
| `media/sprites/bolt.png` | Unused by the current extension runtime; excluded from the VSIX. |
| `media/sprites/firefly.png` | Unused by the current extension runtime; excluded from the VSIX. |
| `media/sprites/fish.png` | Unused by the current extension runtime; excluded from the VSIX. |
| `media/sprites/frog.png` | Unused by the current extension runtime; excluded from the VSIX. |
| `media/sprites/spirit.png` | Unused by the current extension runtime; excluded from the VSIX. |
| `media/sprites/tagabantay.png` | Loaded as the required player sprite and fallback texture. |
| `media/sprites/undin.png` | Unused by the current extension runtime; excluded from the VSIX. |

`media/sprites/ARTWORK_SPEC.md` is documentation, not an image asset, and is
not covered by the image inventory above.

## Limitations

This record reflects the project owner's statement and does not establish
exclusive rights to third-party materials, libraries, or traditional
mythological figures and stories. Third-party software and materials remain
subject to their respective licenses and terms. This document is not a legal
opinion.
