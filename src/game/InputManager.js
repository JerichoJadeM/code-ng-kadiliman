export class InputManager {
    constructor(canvas) {
        this.canvas = canvas;
        this.keys = new Set();
        this.down = (e) => { if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Shift', 'Escape'].includes(e.key))
            e.preventDefault(); this.keys.add(e.key.toLowerCase()); };
        this.up = (e) => this.keys.delete(e.key.toLowerCase());
        window.addEventListener('keydown', this.down);
        window.addEventListener('keyup', this.up);
        window.addEventListener('blur', () => this.keys.clear());
    }
    has(k) { return this.keys.has(k.toLowerCase()); }
    dispose() { window.removeEventListener('keydown', this.down); window.removeEventListener('keyup', this.up); }
}
