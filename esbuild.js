const esbuild = require('esbuild');
const watch = process.argv.includes('--watch');
const options = {
  entryPoints: ['src/game/main.js'], bundle: true, outfile: 'dist/game.js',
  platform: 'browser', format: 'iife', target: ['es2020'], sourcemap: false,
  minify: !watch, legalComments: 'none', loader: { '.png': 'file' }
};
(async () => {
  if (watch) {
    const ctx = await esbuild.context(options);
    await ctx.watch();
    console.log('Watching game bundle...');
  } else {
    await esbuild.build(options);
    console.log('Game bundle created at dist/game.js');
  }
})().catch(error => { console.error(error); process.exit(1); });
