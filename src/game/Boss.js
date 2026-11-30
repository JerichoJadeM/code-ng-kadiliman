import { sprites } from './SpriteAssets.js';
export class Boss {
    constructor(w, h) {
        this.w = w;
        this.h = h;
        this.x = 0;
        this.y = 0;
        this.hp = 240;
        this.maxHp = 240;
        this.age = 0;
        this.phase = 1;
        this.attack = 1;
        this.cool = 1.1;
        this.active = false;
    }
    update(dt, player, shots, parts) { this.age += dt; this.x = Math.max(this.w * .66, this.w - 130); this.y = this.h / 2 + Math.sin(this.age * 1.4) * this.h * .25; if (this.hp <= this.maxHp / 2)
        this.phase = 2; this.cool -= dt; if (this.cool <= 0) {
        this.cool = this.phase === 1 ? 1.3 : .85;
        for (let i = 0; i < (this.phase === 1 ? 5 : 8); i++) {
            const a = Math.PI + (i / (this.phase === 1 ? 4 : 7) - .5) * 1.2;
            shots.push({ x: this.x - 40, y: this.y, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, radius: 7, damage: 1, friendly: false, life: 5 });
        }
    } }
    draw(c) { c.save(); const bob = Math.sin(this.age * 3) * 5; sprites.draw(c, 'undin', this.x, this.y + bob, 150, 150); c.restore(); }
}
