import { sprites } from './SpriteAssets.js';
export class Player {
    constructor(w, h) {
        this.w = w;
        this.h = h;
        this.x = 90;
        this.y = 260;
        this.hp = 3;
        this.fire = 0;
        this.dash = 0;
        this.burst = 0;
        this.inv = 0;
        this.dashActive = 0;
        this.anim = 0;
        this.moving = false;
    }
    update(dt, keys, shots, parts) { const up = keys.has('w') || keys.has('arrowup'), down = keys.has('s') || keys.has('arrowdown'), left = keys.has('a') || keys.has('arrowleft'), right = keys.has('d') || keys.has('arrowright'); let vx = (right ? 1 : 0) - (left ? 1 : 0), vy = (down ? 1 : 0) - (up ? 1 : 0); const n = Math.hypot(vx, vy) || 1; if (this.dashActive > 0) {
        this.dashActive -= dt;
        this.inv = Math.max(this.inv, this.dashActive);
    }
    else {
        this.x += vx / n * 250 * dt;
        this.y += vy / n * 250 * dt;
        this.moving = !!(vx || vy);
        this.anim += dt;
    } this.x = Math.max(25, Math.min(this.w - 35, this.x)); this.y = Math.max(30, Math.min(this.h - 35, this.y)); this.fire = Math.max(0, this.fire - dt); this.dash = Math.max(0, this.dash - dt); this.burst = Math.max(0, this.burst - dt); this.inv = Math.max(0, this.inv - dt); if (keys.has('shift') && this.dash <= 0) {
        this.dash = 3.2;
        this.dashActive = .22;
        this.inv = .32;
        for (let i = 0; i < 10; i++)
            parts.push({ x: this.x, y: this.y, vx: -Math.random() * 100, vy: (Math.random() - .5) * 120, life: .4, maxLife: .4, size: 3, color: '#f4d36b' });
    } if (keys.has(' ') && this.fire <= 0) {
        shots.push({ x: this.x + 22, y: this.y, vx: 460, vy: 0, radius: 5, damage: 1, friendly: true, life: 2 });
        this.fire = .18;
    } }
    draw(c) { c.save(); if (this.inv > 0) c.globalAlpha = .55 + .3 * Math.sin(Date.now() / 45); c.translate(this.x, this.y); if (this.dashActive > 0) { c.shadowBlur = 18; c.shadowColor = '#ffd76b'; } const frame = Math.floor(this.anim * 9) % 4; sprites.draw(c, 'tagabantay', 0, 0, 116, 92, frame, 2, 2); c.restore(); }
}
