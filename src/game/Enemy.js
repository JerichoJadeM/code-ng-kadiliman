import { sprites } from './SpriteAssets.js';
export function spawn(kind, w, h, t) { const y = 40 + Math.random() * (h - 80); return { kind, x: w + 30, y, vx: kind === 'fish' ? -260 : kind === 'frog' ? -100 : -130, vy: 0, hp: kind === 'spirit' ? 3 : kind === 'frog' ? 2 : 1, maxHp: kind === 'spirit' ? 3 : kind === 'frog' ? 2 : 1, radius: kind === 'spirit' ? 18 : 13, score: kind === 'firefly' ? 50 : kind === 'fish' ? 75 : kind === 'spirit' ? 100 : 125, age: 0 }; }
export function updateEnemy(e, dt, p, shots, parts) { e.age += dt; e.x += e.vx * dt; if (e.kind === 'firefly')
    e.y += Math.sin(e.age * 5) * 70 * dt;
else if (e.kind === 'fish')
    e.y += Math.sin(e.age * 3) * 100 * dt;
else if (e.kind === 'frog')
    e.y += Math.sin(e.age * 4) * 120 * dt;
else {
    e.y += Math.sin(e.age * 1.7) * 30 * dt;
    if (e.age > 1.5 && Math.random() < dt * .35)
        shots.push({ x: e.x - 12, y: e.y, vx: -160, vy: (p.y - e.y) * .4, radius: 5, damage: 1, friendly: false, life: 3 });
} }
export function drawEnemy(c, e) { c.save(); const bob = Math.sin(e.age * 8) * 2; const sizes = { firefly: 34, fish: 46, spirit: 44, frog: 42 }; sprites.draw(c, e.kind, e.x, e.y + bob, sizes[e.kind], sizes[e.kind], 0); c.restore(); }
