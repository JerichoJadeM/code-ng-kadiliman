const vscode = require('vscode');
const { GamePanel } = require('./GamePanel');
function activate(context) {
  context.subscriptions.push(vscode.commands.registerCommand('codeNgKadiliman.startGame', () => GamePanel.createOrShow(context)));
  context.subscriptions.push(vscode.commands.registerCommand('codeNgKadiliman.resetHighScore', async () => {
    await context.globalState.update('highScore', 0);
    await context.globalState.update('highScores', []);
    vscode.window.showInformationMessage('Code ng Kadiliman: high score reset.');
    GamePanel.notifyHighScoreReset();
  }));
}
function deactivate() {}
module.exports = { activate, deactivate };
