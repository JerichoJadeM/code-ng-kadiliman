import { sprites } from './SpriteAssets.js';
export class Projectile {
    static update(s, dt) { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; }
    static draw(c, s, contrast) { if (s.friendly) { sprites.draw(c, 'bolt', s.x, s.y, 24, 24); return; } c.save(); c.shadowBlur = contrast ? 0 : 10; c.shadowColor = '#67e9ff'; c.fillStyle = contrast ? '#fff' : '#67e9ff'; c.beginPath(); c.arc(s.x, s.y, s.radius, 0, Math.PI * 2); c.fill(); c.restore(); }
}
