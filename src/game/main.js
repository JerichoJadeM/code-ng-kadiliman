import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { GameScene } from './scenes/GameScene.js';
import { EndScene } from './scenes/EndScene.js';
import { PauseOverlay } from './scenes/PauseOverlay.js';
import { Stage2Scene } from './scenes/Stage2Scene.js';
const root = document.getElementById('game-root');
const spriteUrls = window.CNK_SPRITE_URLS || {};
const config = {
  type: Phaser.AUTO, parent: 'game-root', width: 960, height: 540,
  backgroundColor: '#071526', pixelArt: true, antialias: false,
  scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH, width: 960, height: 540 },
  render: { powerPreference: 'high-performance', pixelArt: true, roundPixels: true },
  physics: { default: 'arcade', arcade: { debug: false } },
  scene: [BootScene, MenuScene, GameScene, PauseOverlay, EndScene, Stage2Scene], callbacks: { preBoot: game => { game.registry.set('spriteUrls', spriteUrls); } }
};
new Phaser.Game(config);
window.addEventListener('message', event => {
  if (event.data?.type === 'highScore') {
    window.CNK_HIGH_SCORE = event.data.score;
    window.dispatchEvent(new CustomEvent('cnk-high-score', { detail: event.data.score }));
    if (Array.isArray(event.data.highScores)) {
      window.CNK_HIGH_SCORES = event.data.highScores;
      window.dispatchEvent(new CustomEvent('cnk-high-scores', { detail: event.data.highScores }));
    }
  }
});
window.CNK_VSCODE?.postMessage({ type: 'ready' });
