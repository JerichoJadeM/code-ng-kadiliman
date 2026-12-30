export class AudioManager {
    constructor() {
        this.enabled = true;
        this.musicStep = 0;
        this.musicMode = undefined;
        this.musicTimer = undefined;
        this.effectTimers = [];
        this.disposed = false;
    }
    getContext() {
        if (!this.enabled || this.disposed)
            return undefined;
        const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!Context)
            return undefined;
        this.ctx ?? (this.ctx = new Context());
        if (this.ctx.state === 'suspended')
            this.ctx.resume().catch(() => undefined);
        return this.ctx;
    }
    tone(freq, dur, type = 'sine', volume = .035, endFreq = freq) {
        const ctx = this.getContext();
        if (!ctx)
            return;
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = ctx.currentTime;
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(freq, start);
        oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), start + dur);
        gain.gain.setValueAtTime(volume, start);
        gain.gain.exponentialRampToValueAtTime(.001, start + dur);
        oscillator.connect(gain);
        gain.connect(ctx.destination);
        oscillator.start(start);
        oscillator.stop(start + dur);
    }
    noise(dur, volume = .04, cutoff = 1400) {
        const ctx = this.getContext();
        if (!ctx)
            return;
        const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
        const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
        const samples = buffer.getChannelData(0);
        for (let i = 0; i < length; i++)
            samples[i] = Math.random() * 2 - 1;
        const source = ctx.createBufferSource();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        const start = ctx.currentTime;
        source.buffer = buffer;
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(cutoff, start);
        filter.frequency.exponentialRampToValueAtTime(Math.max(80, cutoff * .18), start + dur);
        gain.gain.setValueAtTime(volume, start);
        gain.gain.exponentialRampToValueAtTime(.001, start + dur);
        source.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        source.start(start);
        source.stop(start + dur);
    }
    beep(freq, dur = .08, type = 'sine') {
        this.tone(freq, dur, type);
    }
    playEffect(name, detail) {
        const effects = {
            shot: [[540, .045, 'square', .012]],
            hit: [[180, .14, 'sawtooth', .035]],
            pickup: [[660, .08, 'sine', .025], [880, .13, 'sine', .02]],
            warning: [[220, .16, 'triangle', .025], [165, .22, 'triangle', .02]],
            surge: [[110, .32, 'sawtooth', .03, 45], [330, .24, 'triangle', .02, 110]],
            summon: [[260, .1, 'triangle', .02], [390, .16, 'sine', .018]]
        };
        if (name === 'enemyCall')
            return this.playEnemyCall(detail);
        if (name === 'explosion') {
            this.noise(.42, .075, 1100);
            this.tone(130, .4, 'sawtooth', .04, 32);
            return;
        }
        if (name === 'undinCast') {
            this.noise(.85, .045, 720);
            this.tone(92, .8, 'triangle', .035, 38);
            this.scheduleTones([[440, .22, 'sine', .025, 660], [554, .36, 'triangle', .02, 294]], 170);
            return;
        }
        if (name === 'undinFire') {
            this.noise(.7, .09, 1900);
            this.tone(190, .56, 'sawtooth', .045, 42);
            this.tone(720, .3, 'sine', .025, 150);
            return;
        }
        if (name === 'agimat') {
            this.noise(.48, .035, 2100);
            this.tone(110, .42, 'triangle', .03, 440);
            this.scheduleTones([[392, .2, 'sine', .025, 587], [523, .28, 'triangle', .022, 784], [784, .38, 'sine', .02, 1046]], 90);
            return;
        }
        if (name === 'ultimateImpact') {
            const pitch = detail === 'frog' ? 92 : detail === 'octopus' ? 128 : 168;
            this.noise(.16, .055, detail === 'fish' ? 1500 : 1000);
            this.tone(pitch, .24, 'sawtooth', .045, pitch * .32);
            this.tone(pitch * 3.5, .09, 'triangle', .018, pitch * 1.2);
            return;
        }
        if (name === 'enemyDeath') {
            if (detail === 'frog') {
                this.tone(210, .18, 'sawtooth', .035, 72);
                this.noise(.12, .018, 800);
            }
            else if (detail === 'octopus') {
                this.tone(420, .3, 'sine', .025, 110);
                this.noise(.18, .025, 520);
            }
            else
                this.tone(720, .2, 'triangle', .022, 240);
            return;
        }
        if (name === 'heroDeath') {
            this.noise(.55, .045, 500);
            this.tone(440, .85, 'sawtooth', .04, 55);
            this.scheduleTones([[330, .3, 'triangle', .025, 165], [220, .5, 'triangle', .02, 82]], 180);
            return;
        }
        for (const [index, [freq, duration, type, volume, endFreq = freq]] of (effects[name] || []).entries()) {
            if (index === 0)
                this.tone(freq, duration, type, volume, endFreq);
            else {
                const timer = setTimeout(() => {
                    this.effectTimers = this.effectTimers.filter(activeTimer => activeTimer !== timer);
                    this.tone(freq, duration, type, volume, endFreq);
                }, index * 75);
                this.effectTimers.push(timer);
            }
        }
    }
    scheduleTones(notes, interval) {
        for (const [index, [freq, duration, type, volume, endFreq]] of notes.entries()) {
            const timer = setTimeout(() => {
                this.effectTimers = this.effectTimers.filter(activeTimer => activeTimer !== timer);
                this.tone(freq, duration, type, volume, endFreq);
            }, index * interval);
            this.effectTimers.push(timer);
        }
    }
    playEnemyCall(kind) {
        const ctx = this.getContext();
        if (!ctx)
            return;
        this.enemyCallTimes ??= new Map();
        const lastPlayed = this.enemyCallTimes.get(kind) ?? -Infinity;
        if (ctx.currentTime - lastPlayed < 1.25)
            return;
        this.enemyCallTimes.set(kind, ctx.currentTime);
        if (kind === 'frog') {
            this.tone(145, .2, 'sawtooth', .028, 78);
            this.tone(190, .15, 'triangle', .02, 95);
            this.noise(.16, .014, 950);
        }
        else if (kind === 'octopus') {
            this.tone(380, .32, 'sine', .022, 125);
            this.tone(260, .27, 'triangle', .018, 95);
            this.noise(.22, .018, 620);
        }
        else {
            this.tone(680, .12, 'sine', .018, 390);
            this.tone(820, .16, 'sine', .016, 520);
        }
    }
    startMusic(mode = this.musicMode || 'gameplay') {
        if (this.disposed || !this.getContext())
            return;
        if (this.musicTimer && this.musicMode === mode)
            return;
        if (this.musicTimer)
            clearInterval(this.musicTimer);
        if (this.musicMode !== mode)
            this.musicStep = 0;
        this.musicMode = mode;
        const patterns = {
            gameplay: { notes: [164.81, 196, 220, 196, 146.83, 174.61, 196, 174.61], interval: 620, duration: .58, type: 'sine', volume: .008, bassEvery: 4, bassDuration: 1.8, bassVolume: .012 },
            cinematic: { notes: [110, 146.83, 164.81, 146.83, 98, 130.81, 146.83, 130.81], interval: 760, duration: .72, type: 'triangle', volume: .012, bassEvery: 2, bassDuration: 1.4, bassVolume: .01 },
            warning: { notes: [110, 146.83, 164.81, 220, 196, 164.81], interval: 390, duration: .35, type: 'triangle', volume: .014, bassEvery: 2, bassDuration: .52, bassVolume: .012 },
            battle: { notes: [110, 130.81, 146.83, 174.61, 164.81, 146.83, 130.81, 98], interval: 250, duration: .22, type: 'sawtooth', volume: .009, bassEvery: 1, bassDuration: .32, bassVolume: .012, octaveEvery: 2 },
            victory: { notes: [196, 246.94, 293.66, 392, 329.63, 293.66, 246.94, 293.66], interval: 500, duration: .46, type: 'sine', volume: .014, bassEvery: 4, bassDuration: 1.1, bassVolume: .01 },
            defeat: { notes: [110, 98, 82.41, 73.42, 82.41, 98], interval: 690, duration: .64, type: 'triangle', volume: .014, bassEvery: 2, bassDuration: 1.4, bassVolume: .012 }
        };
        const pattern = patterns[mode] || patterns.gameplay;
        this.musicTimer = setInterval(() => {
            const step = this.musicStep++;
            const note = pattern.notes[step % pattern.notes.length];
            this.tone(note, pattern.duration, pattern.type, pattern.volume);
            if (pattern.bassEvery && step % pattern.bassEvery === 0)
                this.tone(note / 2, pattern.bassDuration, 'triangle', pattern.bassVolume);
            if (pattern.octaveEvery && step % pattern.octaveEvery === 0)
                this.tone(note * 2, .11, 'square', .004, note * 1.6);
        }, pattern.interval);
    }
    pauseMusic() {
        if (this.musicTimer) {
            clearInterval(this.musicTimer);
            this.musicTimer = undefined;
        }
    }
    stopMusic() {
        this.pauseMusic();
        this.musicStep = 0;
        this.musicMode = undefined;
    }
    dispose() {
        this.stopMusic();
        for (const timer of this.effectTimers)
            clearTimeout(timer);
        this.effectTimers = [];
        this.disposed = true;
        if (this.ctx) {
            this.ctx.close().catch(() => undefined);
            this.ctx = undefined;
        }
    }
}
