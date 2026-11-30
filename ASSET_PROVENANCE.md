# Asset Provenance — Code ng Kadiliman

## Owner-confirmed provenance

The project owner confirms that all sprites and game artwork in this project
were generated using ChatGPT for the Code ng Kadiliman game project. The owner
also confirms that the extension icon was generated using ChatGPT.

For the listed generated images, the project records:

- **Origin:** ChatGPT-generated.
- **Intended project:** Code ng Kadiliman.
- **External asset source:** None identified by the project owner for these
  generated assets.
- **Provenance confirmation:** Confirmed by the project owner.

This record reflects the owner's confirmation; it is not an independent
verification of each image's generation history or contents.

## Scope and runtime status

The confirmation is recorded for the image files currently found in
`media/artwork/`, `media/sprites/`, and the extension icon at `media/icon.png`.
Runtime status below is based on the current Webview asset mapping, Phaser
scene loading, and package exclusions. "Unused" means not loaded by the current
extension game runtime; it does not mean the file was removed from the project.

### Extension icon

| File | Provenance | Current use |
|---|---|---|
| `media/icon.png` | ChatGPT-generated; owner-confirmed | Referenced as the extension icon in `package.json`. |

### Game artwork

| File | Provenance | Current use |
|---|---|---|
| `media/artwork/minion-fish.png` | ChatGPT-generated; owner-confirmed | Loaded as the fish animation sheet. |
| `media/artwork/minion-frog.png` | ChatGPT-generated; owner-confirmed | Loaded as the frog animation sheet. |
| `media/artwork/minion-octupus.png` | ChatGPT-generated; owner-confirmed | Loaded as the octopus animation sheet. |
| `media/artwork/Moonlit Tropical Lagoon Village.png` | ChatGPT-generated; owner-confirmed | Unused by the current runtime; the active backgrounds are the separate stage 1 village, swamp, and lake images. Excluded from the VSIX by `.vscodeignore`. |
| `media/artwork/projectile-enemy.png` | ChatGPT-generated; owner-confirmed | Loaded as the enemy projectile sheet. |
| `media/artwork/projectile-player.png` | ChatGPT-generated; owner-confirmed | Loaded as the player projectile sheet. |
| `media/artwork/stage1-foreground-grass.png` | ChatGPT-generated; owner-confirmed | Loaded as the foreground grass image. |
| `media/artwork/stage1-lake.png` | ChatGPT-generated; owner-confirmed | Loaded as the lake background. |
| `media/artwork/stage1-swamp.png` | ChatGPT-generated; owner-confirmed | Loaded as the swamp background. |
| `media/artwork/stage1-village.png` | ChatGPT-generated; owner-confirmed | Loaded as the village background. |
| `media/artwork/undin-angry.png` | ChatGPT-generated; owner-confirmed | Loaded for Undin's angry state. |
| `media/artwork/undin-normal.png` | ChatGPT-generated; owner-confirmed | Loaded for Undin's normal state. |
| `media/artwork/undin-ultimate-beam.png` | ChatGPT-generated; owner-confirmed | Loaded for Undin's Ultimate beam. |
| `media/artwork/undin-ultimate.png` | ChatGPT-generated; owner-confirmed | Loaded for Undin's Ultimate form. |

### Legacy sprite images

| File | Provenance | Current use |
|---|---|---|
| `media/sprites/bolt.png` | ChatGPT-generated; owner-confirmed | Unused by the current extension runtime; excluded from the VSIX. |
| `media/sprites/firefly.png` | ChatGPT-generated; owner-confirmed | Unused by the current extension runtime; excluded from the VSIX. |
| `media/sprites/fish.png` | ChatGPT-generated; owner-confirmed | Unused by the current extension runtime; excluded from the VSIX. |
| `media/sprites/frog.png` | ChatGPT-generated; owner-confirmed | Unused by the current extension runtime; excluded from the VSIX. |
| `media/sprites/spirit.png` | ChatGPT-generated; owner-confirmed | Unused by the current extension runtime; excluded from the VSIX. |
| `media/sprites/tagabantay.png` | ChatGPT-generated; owner-confirmed | Loaded as the required player sprite and fallback texture. |
| `media/sprites/undin.png` | ChatGPT-generated; owner-confirmed | Unused by the current extension runtime; excluded from the VSIX. |

`media/sprites/ARTWORK_SPEC.md` is documentation, not an image asset, and is
not covered by the image-provenance confirmation.

## Workflow and remaining verification limits

The owner confirms ChatGPT was used to generate the covered artwork and icon
for this project. The project does not record the individual prompts, model
versions, generation dates, intermediate edits, or a file-by-file generation
log. The confirmation is project-wide rather than independent evidence for
each asset, and this inventory does not claim that every image was
independently examined to verify its origin.

The owner's statement that no external asset source was identified for these
generated images records the owner's information; it is not a separate
third-party-source investigation. The confirmation applies to the images
listed above only. It does not establish provenance or ownership of source
code, generated audio, libraries, or other non-image content. The game
currently synthesizes sounds in code and has no separate sound files in the
media inventory.

## Licensing note

This document records provenance as confirmed by the project owner. It is not
a license grant, a legal opinion, or a guarantee that AI-generated assets are
copyright-free or free from all legal restrictions. The project's existing
`LICENSE` and `package.json` license metadata have not been changed by this
documentation.
