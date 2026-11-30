import { InputManager } from './InputManager.js';
import { Player } from './Player.js';
import { spawn, updateEnemy, drawEnemy } from './Enemy.js';
import { Projectile } from './Projectile.js';
import { circle } from './Collision.js';
import { Boss } from './Boss.js';
import { AudioManager } from './AudioManager.js';
export class Game {
    constructor(canvas) {
        this.shots = [];
        this.enemies = [];
        this.parts = [];
        this.state = 'MENU';
        this.score = 0;
        this.high = 0;
        this.time = 0;
        this.spawnT = 0;
        this.warning = 0;
        this.audio = new AudioManager();
        this.reduced = false;
        this.contrast = false;
        this.last = 0;
        this.raf = 0;
        this.w = 800;
        this.h = 450;
        this.resize = () => { const r = this.canvas.getBoundingClientRect(); this.w = Math.max(320, r.width); this.h = Math.max(240, r.height); this.canvas.width = this.w * devicePixelRatio; this.canvas.height = this.h * devicePixelRatio; this.c.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); if (!this.player)
            this.player = new Player(this.w, this.h);
        else {
            this.player.w = this.w;
            this.player.h = this.h;
        } };
        this.canvas = canvas;
        this.c = canvas.getContext('2d');
        this.input = new InputManager(canvas);
        this.resize();
        window.addEventListener('resize', this.resize);
        this.loop = this.loop.bind(this);
        this.raf = requestAnimationFrame(this.loop);
    }
    start() { this.state = 'PLAYING'; this.score = 0; this.time = 0; this.shots = []; this.enemies = []; this.parts = []; this.boss = undefined; this.player = new Player(this.w, this.h); this.player.hp = 3; }
    pause() { if (this.state === 'PLAYING' || this.state === 'BOSS_FIGHT')
        this.state = 'PAUSED';
    else if (this.state === 'PAUSED')
        this.state = this.boss ? 'BOSS_FIGHT' : 'PLAYING'; }
    burst() { if (this.player.burst > 0)
        return; this.player.burst = 7; this.shots = this.shots.filter(s => s.friendly); this.enemies.forEach(e => { if (Math.hypot(e.x - this.player.x, e.y - this.player.y) < 190)
        e.hp -= 2; }); this.parts.push(...Array.from({ length: 24 }, () => ({ x: this.player.x, y: this.player.y, vx: (Math.random() - .5) * 280, vy: (Math.random() - .5) * 280, life: .55, maxLife: .55, size: 4, color: '#ffe38b' }))); this.audio.beep(330, .2, 'triangle'); }
    loop(now) { const dt = Math.min(.033, (now - this.last) / 1000 || 0); this.last = now; this.update(dt); this.draw(); this.raf = requestAnimationFrame(this.loop); }
    update(dt) { const k = this.input.keys; if (k.has('p') || k.has('escape')) {
        k.delete('p');
        k.delete('escape');
        this.pause();
    } if (k.has('e') && this.state === 'PLAYING') {
        k.delete('e');
        this.burst();
    } if (this.state === 'PLAYING' || this.state === 'BOSS_FIGHT') {
        this.time += dt;
        this.player.update(dt, k, this.shots, this.parts);
        if (this.time >= 180 && !this.boss && this.state === 'PLAYING') {
            this.state = 'BOSS_WARNING';
            this.warning = 3;
        }
        if (this.state === 'BOSS_WARNING') {
            this.warning -= dt;
            if (this.warning <= 0) {
                this.boss = new Boss(this.w, this.h);
                this.state = 'BOSS_FIGHT';
            }
        }
        if (this.state === 'PLAYING') {
            this.spawnT -= dt;
            if (this.spawnT <= 0) {
                this.spawnT = Math.max(.5, 1.5 - this.time / 180);
                const types = ['firefly', 'fish', 'spirit', 'frog'];
                this.enemies.push(spawn(types[Math.floor(Math.random() * types.length)], this.w, this.h, this.time));
            }
        }
        this.enemies.forEach(e => updateEnemy(e, dt, this.player, this.shots, this.parts));
        if (this.boss && this.state === 'BOSS_FIGHT')
            this.boss.update(dt, this.player, this.shots, this.parts);
        for (const s of this.shots)
            Projectile.update(s, dt);
        this.shots = this.shots.filter(s => s.life > 0 && s.x > -40 && s.x < this.w + 40 && s.y > -40 && s.y < this.h + 40);
        for (const s of this.shots) {
            if (s.friendly) {
                for (const e of this.enemies) {
                    if (e.hp > 0 && circle({ x: s.x, y: s.y, r: s.radius }, { x: e.x, y: e.y, r: e.radius })) {
                        e.hp -= s.damage;
                        s.life = 0;
                    }
                }
                if (this.boss && circle({ x: s.x, y: s.y, r: s.radius }, { x: this.boss.x, y: this.boss.y, r: 60 })) {
                    this.boss.hp -= s.damage;
                    s.life = 0;
                }
            }
            else if (this.player.inv <= 0 && circle({ x: s.x, y: s.y, r: s.radius }, { x: this.player.x, y: this.player.y, r: 16 })) {
                s.life = 0;
                this.damage();
            }
        }
        this.enemies = this.enemies.filter(e => { if (e.hp <= 0) {
            this.score += e.score;
            this.audio.beep(480, .04);
            return false;
        } if (e.x < -30)
            return false; if (this.player.inv <= 0 && circle({ x: e.x, y: e.y, r: e.radius }, { x: this.player.x, y: this.player.y, r: 16 })) {
            this.damage();
            e.hp = 0;
        } return true; });
        if (this.boss && this.boss.hp <= 0) {
            this.score += 2000 + this.player.hp * 500;
            if (this.player.hp === 3)
                this.score += 1000;
            this.state = 'VICTORY';
        }
        if (this.time >= 240 && !this.boss && this.state === 'PLAYING') {
            this.state = 'BOSS_WARNING';
            this.warning = 3;
        }
        if (this.state === 'PLAYING' && this.time > 180)
            this.state = 'BOSS_WARNING';
        if (this.state === 'BOSS_FIGHT' && this.boss?.phase === 2 && Math.random() < dt * .15)
            this.player.x = Math.max(30, this.player.x - 35);
        if (this.player.hp <= 0)
            this.state = 'GAME_OVER';
    } this.parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }); this.parts = this.parts.filter(p => p.life > 0); if (this.state === 'VICTORY' || this.state === 'GAME_OVER')
        this.postScore(); }
    damage() { this.player.hp--; this.player.inv = 1.1; this.audio.beep(140, .18, 'sawtooth'); }
    postScore() { window.dispatchEvent(new CustomEvent('game-score', { detail: this.score })); }
    draw() { const c = this.c, w = this.w, h = this.h; c.fillStyle = '#071522'; c.fillRect(0, 0, w, h); const grad = c.createLinearGradient(0, 0, 0, h); grad.addColorStop(0, '#071327'); grad.addColorStop(1, '#123b42'); c.fillStyle = grad; c.fillRect(0, 0, w, h); c.fillStyle = '#c4d9ec'; c.globalAlpha = .8; c.beginPath(); c.arc(w * .78, h * .18, 25, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1; for (let i = 0; i < 6; i++) {
        c.fillStyle = i % 2 ? '#142c3b' : '#183a45';
        c.beginPath();
        c.moveTo(i * w / 6, h * .65);
        c.lineTo(i * w / 6 + 50, h * .45);
        c.lineTo(i * w / 6 + 130, h * .68);
        c.lineTo(i * w / 6 + 180, h * .5);
        c.lineTo((i + 1) * w / 6, h * .7);
        c.fill();
    } c.fillStyle = '#183b35'; for (let i = 0; i < w; i += 90) {
        c.fillRect(i, h * .68, 45, h * .32);
        c.fillRect(i + 12, h * .58, 22, 45);
        c.fillRect(i + 5, h * .57, 36, 7);
    } c.fillStyle = '#164c55'; c.fillRect(0, h * .72, w, h * .28); if (!this.reduced) {
        c.strokeStyle = 'rgba(100,230,230,.18)';
        for (let i = 0; i < 10; i++) {
            const y = h * .74 + i * 12;
            c.beginPath();
            c.moveTo((this.time * 80 + i * 40) % w, y);
            c.lineTo((this.time * 80 + i * 40) % w + 40, y);
            c.stroke();
        }
    } if (this.state === 'PLAYING' || this.state === 'BOSS_FIGHT' || this.state === 'BOSS_WARNING') {
        this.player.draw(c);
        this.enemies.forEach(e => drawEnemy(c, e));
        this.shots.forEach(s => Projectile.draw(c, s, this.contrast));
        this.parts.forEach(p => { c.globalAlpha = Math.max(0, p.life / p.maxLife); c.fillStyle = p.color; c.fillRect(p.x, p.y, p.size, p.size); c.globalAlpha = 1; });
        if (this.boss && this.state === 'BOSS_FIGHT') {
            this.boss.draw(c);
            c.fillStyle = '#392047';
            c.fillRect(w * .2, 20, w * .6, 10);
            c.fillStyle = '#6de8ff';
            c.fillRect(w * .2, 20, w * .6 * this.boss.hp / this.boss.maxHp, 10);
            c.fillStyle = '#fff';
            c.font = '12px monospace';
            c.fillText(`UNDIN · PHASE ${this.boss.phase}`, w * .2, 15);
        }
        if (this.state === 'BOSS_WARNING') {
            c.fillStyle = '#ff526e';
            c.font = 'bold 24px monospace';
            c.textAlign = 'center';
            c.fillText('WARNING — UNDIN APPROACHES', w / 2, h / 2);
            c.textAlign = 'left';
        }
    } }
    dispose() { cancelAnimationFrame(this.raf); this.input.dispose(); window.removeEventListener('resize', this.resize); }
}
