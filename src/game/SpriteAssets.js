/** Small asset loader for the game's original raster sprite art. */
export class SpriteAssets {
  constructor() {
    this.images = new Map();
    this.ready = false;
    const root = document.getElementById('game-root')?.dataset.spriteRoot || '';
    const names = ['tagabantay','firefly','fish','spirit','frog','undin','bolt'];
    this.pending = names.map(name => new Promise(resolve => {
      const image = new Image();
      image.onload = () => { this.images.set(name, image); resolve(); };
      image.onerror = () => resolve();
      image.src = `${root}/${name}.png`;
    }));
    Promise.all(this.pending).then(() => { this.ready = true; });
  }
  get(name) { return this.images.get(name); }
  draw(c, name, x, y, width, height, frame = 0, cols = 1, rows = 1) {
    const image = this.get(name);
    if (!image || !image.complete || !image.naturalWidth) return false;
    const fw = image.naturalWidth / cols, fh = image.naturalHeight / rows;
    const sx = (frame % cols) * fw, sy = Math.floor(frame / cols) * fh;
    c.drawImage(image, sx, sy, fw, fh, x - width / 2, y - height / 2, width, height);
    return true;
  }
}
export const sprites = new SpriteAssets();
