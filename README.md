# Code ng Kadiliman Game

A Philippine mythology-inspired arcade shooter game that runs inside Visual Studio Code. Also branded as **ALAMAT: NIGHTFALL**, the game runs in a Visual Studio Code Webview. The game runtime and its assets are bundled locally; it does not load game code or assets from a CDN.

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
code --install-extension .\code-ng-kadiliman-0.3.1.vsix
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

### Title screen

![Title screen — Enter the Drowned Village](./marketplace-screenshots/01-title-screen.png)

Enter the Drowned Village.

### Gameplay

![Gameplay — Battle corrupted creatures in the Drowned Village](./marketplace-screenshots/02-gameplay.png)

Battle corrupted creatures in the Drowned Village.

### Boss encounter

![Boss encounter — Face Undin, guardian of the Drowned Village](./marketplace-screenshots/03-undin-boss.png)

Face Undin, guardian of the Drowned Village.

### Run summary

![Run summary — Survive the run, earn your score, and try again](./marketplace-screenshots/04-run-summary.png)

Survive the run, earn your score, and try again.

## Credits and license

Code ng Kadiliman project materials are identified by **Jericho Jade Madolid** as his property. The project is available for personal, non-commercial use only; modification, redistribution, and commercial use require prior written permission. See [LICENSE](./LICENSE) for terms and [ASSET_PROVENANCE.md](./ASSET_PROVENANCE.md) for the owner's rights statement. Third-party components remain subject to their own licenses.

Third-party runtime dependency license texts and notices are documented in [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
