/**
 * Procedural Web Audio API forest ambience and playful peacock SFX.
 * Zero external audio files required; unlocks gracefully on first user gesture.
 */

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.ambientGain = null;
    this.muted = false;
    this.unlocked = false;
    this.birdTimer = null;
  }

  unlock() {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.14;
      this.ambientGain.connect(this.masterGain);

      this._startForestAmbience();
      this.unlocked = true;
    } catch {
      // Ignore if audio is blocked
    }
  }

  setMuted(muted) {
    this.muted = !!muted;
    if (this.masterGain && this.ctx) {
      const t = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(t);
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.72, t, 0.04);
    }
  }

  isMuted() {
    return this.muted;
  }

  _startForestAmbience() {
    if (!this.ctx) return;

    // Gentle filtered breeze noise
    const bufSize = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufSize; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 1.4;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 420;
    filter.Q.value = 0.9;

    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 0.12;
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain).connect(filter.frequency);
    lfo.start();

    const windGain = this.ctx.createGain();
    windGain.gain.value = 0.35;

    noise.connect(filter).connect(windGain).connect(this.ambientGain);
    noise.start();

    // Occasional distant gentle bird tweets
    const scheduleBird = () => {
      const delay = 3800 + Math.random() * 6500;
      this.birdTimer = window.setTimeout(() => {
        if (!this.muted && this.ctx && this.ctx.state === 'running') {
          this._playForestTweet();
        }
        scheduleBird();
      }, delay);
    };
    scheduleBird();
  }

  _playForestTweet() {
    const t = this.ctx.currentTime;
    const base = 1350 + Math.random() * 600;
    const count = Math.random() > 0.45 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const st = t + i * 0.16;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, st);
      osc.frequency.exponentialRampToValueAtTime(base * 1.38, st + 0.06);
      osc.frequency.exponentialRampToValueAtTime(base * 1.12, st + 0.12);
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.11, st + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.13);
      osc.connect(g).connect(this.ambientGain);
      osc.start(st);
      osc.stop(st + 0.14);
    }
  }

  _ready() {
    this.unlock();
    return !this.muted && this.ctx && this.ctx.state === 'running';
  }

  playPop(pitch = 1) {
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320 * pitch, t);
    osc.frequency.exponentialRampToValueAtTime(640 * pitch, t + 0.07);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.18, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    osc.connect(g).connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.11);
  }

  playBucketFill() {
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    const notes = [440, 554.37, 659.25];
    notes.forEach((freq, i) => {
      const st = t + i * 0.035;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, st);
      g.gain.setValueAtTime(0.001, st);
      g.gain.linearRampToValueAtTime(0.13, st + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.12);
      osc.connect(g).connect(this.masterGain);
      osc.start(st);
      osc.stop(st + 0.13);
    });
  }

  playEggDrop() {
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(160, t + 0.24);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    osc.connect(g).connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.27);
  }

  playEggWobble() {
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, t);
    osc.frequency.exponentialRampToValueAtTime(110, t + 0.09);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.26, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    osc.connect(g).connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  playEggHatch() {
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    // Soft crack pop
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(300, t);
    osc.frequency.exponentialRampToValueAtTime(920, t + 0.08);
    g.gain.setValueAtTime(0.09, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    osc.connect(g).connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.13);

    // Sparkling major arpeggio fanfare
    const chime = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    chime.forEach((freq, i) => {
      const st = t + 0.06 + i * 0.075;
      const o = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(freq, st);
      og.gain.setValueAtTime(0.001, st);
      og.gain.linearRampToValueAtTime(0.18, st + 0.02);
      og.gain.exponentialRampToValueAtTime(0.001, st + 0.45);
      o.connect(og).connect(this.masterGain);
      o.start(st);
      o.stop(st + 0.48);
    });
  }

  playPeacockChirp() {
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    // Expressive storybook peacock "꾸~악!" call (nasal horn-like formant sweep)
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const vibrato = this.ctx.createOscillator();
    const vibGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(340, t);
    osc.frequency.exponentialRampToValueAtTime(590, t + 0.14);
    osc.frequency.exponentialRampToValueAtTime(520, t + 0.28);
    osc.frequency.exponentialRampToValueAtTime(360, t + 0.44);

    // Slight harmonic richness for peacock nasal honk/squawk
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(680, t);
    osc2.frequency.exponentialRampToValueAtTime(1180, t + 0.14);
    osc2.frequency.exponentialRampToValueAtTime(720, t + 0.44);

    vibrato.type = 'sine';
    vibrato.frequency.value = 28;
    vibGain.gain.value = 18;
    vibrato.connect(vibGain).connect(osc.frequency);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(820, t);
    filter.frequency.exponentialRampToValueAtTime(1680, t + 0.15);
    filter.frequency.exponentialRampToValueAtTime(980, t + 0.44);
    filter.Q.value = 3.2;

    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.32, t + 0.04);
    g.gain.setValueAtTime(0.28, t + 0.24);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.46);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(g).connect(this.masterGain);

    vibrato.start(t);
    osc.start(t);
    osc2.start(t);
    vibrato.stop(t + 0.47);
    osc.stop(t + 0.47);
    osc2.stop(t + 0.47);
  }

  playBirdSound(species = 'peacock') {
    if (species === 'peahen') return this.playPeahenChirp();
    if (species === 'chicken') return this.playChickenCluck();
    if (species === 'duck') return this.playDuckQuack();
    return this.playPeacockChirp();
  }

  playPeahenChirp() {
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    // Soft graceful melodic peahen coo-chirp
    const notes = [
      { f0: 780, f1: 1020, dt: 0, dur: 0.14 },
      { f0: 940, f1: 1180, dt: 0.13, dur: 0.18 },
    ];
    for (const seg of notes) {
      const st = t + seg.dt;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(seg.f0, st);
      osc.frequency.exponentialRampToValueAtTime(seg.f1, st + seg.dur * 0.6);
      osc.frequency.exponentialRampToValueAtTime(seg.f0 * 1.05, st + seg.dur);
      g.gain.setValueAtTime(0.001, st);
      g.gain.linearRampToValueAtTime(0.15, st + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, st + seg.dur + 0.02);
      osc.connect(g).connect(this.masterGain);
      osc.start(st);
      osc.stop(st + seg.dur + 0.03);
    }
  }

  playChickenCluck() {
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    // Playful "꼬-꼬-댁!" 3-syllable cluck
    const clucks = [
      { dt: 0, f0: 540, f1: 310, dur: 0.08 },
      { dt: 0.10, f0: 580, f1: 330, dur: 0.08 },
      { dt: 0.21, f0: 760, f1: 420, dur: 0.16 },
    ];
    for (const c of clucks) {
      const st = t + c.dt;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(c.f0, st);
      osc.frequency.exponentialRampToValueAtTime(c.f1, st + c.dur);
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1150, st);
      filter.Q.value = 3.2;
      g.gain.setValueAtTime(0.001, st);
      g.gain.linearRampToValueAtTime(0.22, st + 0.014);
      g.gain.exponentialRampToValueAtTime(0.001, st + c.dur + 0.015);
      osc.connect(filter).connect(g).connect(this.masterGain);
      osc.start(st);
      osc.stop(st + c.dur + 0.025);
    }
  }

  playDuckQuack() {
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    // Classic cheerful "꽥! 꽥!" nasal bandpass quack
    [0, 0.19].forEach((offset, idx) => {
      const st = t + offset;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      const base = idx === 0 ? 340 : 370;
      osc.frequency.setValueAtTime(base, st);
      osc.frequency.exponentialRampToValueAtTime(base * 0.72, st + 0.13);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(980, st);
      filter.frequency.exponentialRampToValueAtTime(1550, st + 0.045);
      filter.frequency.exponentialRampToValueAtTime(760, st + 0.14);
      filter.Q.value = 3.8;

      g.gain.setValueAtTime(0.001, st);
      g.gain.linearRampToValueAtTime(0.28, st + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.15);

      osc.connect(filter).connect(g).connect(this.masterGain);
      osc.start(st);
      osc.stop(st + 0.16);
    });
  }

  playWaterSplash() {
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    // Gentle bubbly water plop + shimmer
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, t);
    osc.frequency.exponentialRampToValueAtTime(620, t + 0.09);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(g).connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  playDrink() {
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    // Soft cute water sip ("꿀꺽 / 콕")
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(380, t);
    osc.frequency.exponentialRampToValueAtTime(720, t + 0.075);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    osc.connect(g).connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  playBerryDrop() {
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(580, t);
    osc.frequency.exponentialRampToValueAtTime(280, t + 0.08);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    osc.connect(g).connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.11);
  }

  playPeck() {
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420 + Math.random() * 120, t);
    osc.frequency.exponentialRampToValueAtTime(190, t + 0.055);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
    osc.connect(g).connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  dispose() {
    if (this.birdTimer) {
      clearTimeout(this.birdTimer);
      this.birdTimer = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
