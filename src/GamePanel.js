const vscode = require('vscode');
const path = require('path');
const fs = require('fs');
class GamePanel {
  static panel;
  static createOrShow(context) {
    if (this.panel) { this.panel.reveal(vscode.ViewColumn.Active); return; }
    const media = path.join(context.extensionPath, 'media');
    const dist = path.join(context.extensionPath, 'dist');
    this.panel = vscode.window.createWebviewPanel('codeNgKadiliman', 'Code ng Kadiliman', vscode.ViewColumn.Active,
      { enableScripts: true, retainContextWhenHidden: true, localResourceRoots: [vscode.Uri.file(media), vscode.Uri.file(dist)] });
    this.panel.webview.html = this.html(this.panel.webview, context);
    this.panel.onDidDispose(() => { this.panel = undefined; });
    this.panel.webview.onDidReceiveMessage(async message => {
      try {
        if (message.type === 'score' && Number.isFinite(message.score) && message.score >= 0) {
          const score = Math.floor(message.score);
          const old = context.globalState.get('highScore', 0);
          const previousScores = context.globalState.get('highScores', []);
          const highScores = (Array.isArray(previousScores) ? previousScores : [])
            .filter(entry => entry && typeof entry.name === 'string' && Number.isFinite(entry.score) && entry.score >= 0)
            .concat({ name: typeof message.heroName === 'string' && message.heroName.trim() ? message.heroName.trim().slice(0, 24) : 'Unknown Hero', score })
            .sort((a, b) => b.score - a.score)
            .slice(0, 10);
          if (score > old) await context.globalState.update('highScore', score);
          await context.globalState.update('highScores', highScores);
          this.panel?.webview.postMessage({ type: 'highScore', score: Math.max(old, score), highScores });
        } else if (message.type === 'ready') {
          const highScores = context.globalState.get('highScores', []);
          this.panel?.webview.postMessage({
            type: 'highScore',
            score: context.globalState.get('highScore', 0),
            highScores: Array.isArray(highScores) ? highScores : []
          });
        }
      } catch { vscode.window.showErrorMessage('Code ng Kadiliman could not save the score.'); }
    });
  }
  static notifyHighScoreReset() { this.panel?.webview.postMessage({ type: 'highScore', score: 0, highScores: [] }); }
  static html(webview, context) {
    const nonce = Array.from({length: 32}, () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'.charAt(Math.floor(Math.random()*62))).join('');
    const script = webview.asWebviewUri(vscode.Uri.file(path.join(context.extensionPath, 'dist', 'game.js')));
    const css = webview.asWebviewUri(vscode.Uri.file(path.join(context.extensionPath, 'media', 'game.css')));
    const spriteDir = path.join(context.extensionPath, 'media', 'sprites');
    const artworkDir = path.join(context.extensionPath, 'media', 'artwork');
    const spriteUrls = Object.fromEntries(['tagabantay'].map(name => {
      const buffer = fs.readFileSync(path.join(spriteDir, `${name}.png`));
      return [name, `data:image/png;base64,${buffer.toString('base64')}`];
    }));
    const optionalSpriteFiles = {
      tagabantayActions: 'tagabantay-actions.png',
      bossHudNormal: path.join('boss', 'hud-normal.png'),
      bossHudAngry: path.join('boss', 'hud-angry.png')
    };
    for (const [key, file] of Object.entries(optionalSpriteFiles)) {
      const filePath = path.join(spriteDir, file);
      if (fs.existsSync(filePath)) {
        const artwork = fs.readFileSync(filePath);
        spriteUrls[key] = `data:image/png;base64,${artwork.toString('base64')}`;
      }
    }
    for (const [key, file] of Object.entries({
      stage1Village: 'stage1-village.png',
      stage1Swamp: 'stage1-swamp.png',
      stage1Lake: 'stage1-lake.png',
      stage1ForegroundGrass: 'stage1-foreground-grass.png',
      undinNormalArt: 'undin-normal.png',
      undinAngryArt: 'undin-angry.png',
      undinUltimateArt: 'undin-ultimate.png',
      undinUltimateBeam: 'undin-ultimate-beam.png',
      fishSheet: 'minion-fish.png',
      frogSheet: 'minion-frog.png',
      octopusSheet: 'minion-octupus.png',
      playerBoltSheet: 'projectile-player.png',
      enemyBoltSheet: 'projectile-enemy.png'
    })) {
      const artwork = fs.readFileSync(path.join(artworkDir, file));
      spriteUrls[key] = `data:image/png;base64,${artwork.toString('base64')}`;
    }
    const spriteData = JSON.stringify(spriteUrls);
    const properties = fs.readFileSync(path.join(context.extensionPath, 'game.properties'), 'utf8')
      .split(/\r?\n/)
      .map(line => line.trim())
      .filter(line => line && !line.startsWith('#'))
      .map(line => {
        const separator = line.indexOf('=');
        return separator < 0 ? undefined : [line.slice(0, separator).trim(), line.slice(separator + 1).trim()];
      })
      .filter(entry => entry && entry[0]);
    const gameConfig = JSON.stringify({ devtesting: properties.some(([key, value]) => key === 'devtesting' && value === 'true') });
    return `<!doctype html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${webview.cspSource} data: blob:; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}'; connect-src 'none';"><link rel="stylesheet" href="${css}"></head><body><div id="game-root"></div><script nonce="${nonce}">window.CNK_VSCODE = acquireVsCodeApi(); window.CNK_HIGH_SCORE = ${context.globalState.get('highScore',0)}; window.CNK_HIGH_SCORES = []; window.CNK_SPRITE_URLS = ${spriteData}; window.CNK_GAME_CONFIG = ${gameConfig};</script><script nonce="${nonce}" src="${script}"></script></body></html>`;
  }
}
module.exports = { GamePanel };
