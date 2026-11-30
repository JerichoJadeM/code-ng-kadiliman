# Code ng Kadiliman

Code ng Kadiliman is a Philippine mythology-inspired arcade shooter, also branded as **ALAMAT: NIGHTFALL**, that runs in a Visual Studio Code Webview. The game runtime and its assets are bundled locally; it does not load game code or assets from a CDN.

## Game features

- Play the Drowned Village stage and face Undin.
- Move, fire, dash, and use the Agimat Ultimate.
- Collect Anting-anting pickups during a run.
- Save the high score locally in VS Code.

## Gameplay instructions

Start a run from the game menu. Move around the play area, fire at enemies, collect Anting-anting pickups, and use the Agimat Ultimate when needed. The game includes a pause screen and a run summary.

## Controls

| Key | Action |
| --- | --- |
| WASD or Arrow keys | Move |
| Space | Fire |
| Shift | Dash |
| E | Use Agimat Ultimate (three uses per run) |
| P or Escape | Pause or resume |

## Installation

Install **Code ng Kadiliman** from the Visual Studio Code Marketplace when it is published. To install a locally built VSIX:

```powershell
code --install-extension .\code-ng-kadiliman-0.2.0.vsix
```

## How to launch

Open the Command Palette (`Ctrl+Shift+P`) and run **Code ng Kadiliman: Start Game**.

To run the extension from a source checkout, install the development dependencies, build the local game bundle, open the project in VS Code, and press **F5** to launch the Extension Development Host:

```powershell
npm install
npm run compile
code .
```

Node.js and npm are required for development and packaging, not for playing an installed extension.

## Screenshots

No gameplay screenshots are currently included in this project.

## Credits and license

The package metadata and the [LICENSE](./LICENSE) file declare the MIT License. The project owner's provenance confirmation, documented in [ASSET_PROVENANCE.md](./ASSET_PROVENANCE.md), states that the artwork and extension icon were generated using ChatGPT for Code ng Kadiliman. This provenance record is based on the owner's confirmation; it does not independently establish copyright ownership, licensing rights, or freedom from legal restrictions.

Third-party runtime dependency license texts and notices are documented in [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
