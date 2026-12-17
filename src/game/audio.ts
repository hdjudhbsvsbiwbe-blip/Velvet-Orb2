// Unique synthesized Web Audio API sound effects (crystalline glass, marimba, water droplets, kalimba) + optional ambient loop + haptics

class AudioEngine {
  private ctx: AudioContext | null = null;
  private soundEnabled = true;
  private musicEnabled = false;
  private hapticsEnabled = true;
  private musicTimer: number | null = null;
  private musicStep = 0;

  // Pentatonic kalimba scale (Hz)
  private readonly scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

  public configure(opts: { sound: boolean; music: boolean; haptics: boolean }) {
    this.soundEnabled = opts.sound;
    this.hapticsEnabled = opts.haptics;
    const prevMusic = this.musicEnabled;
    this.musicEnabled = opts.music;

    if (this.ctx) {
      if (this.musicEnabled && !prevMusic) {
        this.startMusicLoop();
      } else if (!this.musicEnabled && prevMusic) {
        this.stopMusicLoop();
      }
    }
  }

  public unlock() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.musicEnabled && this.musicTimer === null) {
      this.startMusicLoop();
    }
  }

  private getReadyCtx(): AudioContext | null {
    if (!this.soundEnabled || !this.ctx || this.ctx.state !== 'running') return null;
    return this.ctx;
  }

  public vibrate(pattern: number | number[]) {
    if (!this.hapticsEnabled) return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {
      // Safe no-op
    }
  }

  /**
   * Crisp glassy marimba UI tap
   */
  public playTap() {
    const ctx = this.getReadyCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const oGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.048);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(1680, now);
    overtone.frequency.exponentialRampToValueAtTime(1120, now + 0.03);

    gain.gain.setValueAtTime(0.085, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    oGain.gain.setValueAtTime(0.025, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

    osc.connect(gain);
    overtone.connect(oGain);
    gain.connect(ctx.destination);
    oGain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 0.06);
    overtone.stop(now + 0.04);
  }

  /**
   * Crystalline bubble-lift pop when lifting a piece or liquid top
   */
  public playPick() {
    this.vibrate(10);
    const ctx = this.getReadyCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Warm droplet upward pop
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(380, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.078);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.115, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);

    // Subtle glass rim ping
    const ping = ctx.createOscillator();
    const pGain = ctx.createGain();
    ping.type = 'sine';
    ping.frequency.setValueAtTime(1480, now + 0.015);
    pGain.gain.setValueAtTime(0.001, now + 0.015);
    pGain.gain.linearRampToValueAtTime(0.032, now + 0.025);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    ping.connect(pGain);
    pGain.connect(ctx.destination);
    ping.start(now + 0.015);
    ping.stop(now + 0.12);
  }

  /**
   * Pitch-ascending glass droplet plink + soft body thud when landing in a tube
   */
  public playDrop(pitchStep = 0) {
    this.vibrate(14);
    const ctx = this.getReadyCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const pentatonicOffsets = [1, 1.125, 1.25, 1.5, 1.667, 2.0, 2.25];
    const ratio = pentatonicOffsets[Math.min(Math.max(0, pitchStep), pentatonicOffsets.length - 1)];
    const baseFreq = 370 * ratio;

    // Resonant bell droplet
    const dropOsc = ctx.createOscillator();
    const dropGain = ctx.createGain();
    dropOsc.type = 'sine';
    dropOsc.frequency.setValueAtTime(baseFreq * 0.92, now);
    dropOsc.frequency.exponentialRampToValueAtTime(baseFreq * 1.22, now + 0.055);
    dropGain.gain.setValueAtTime(0.001, now);
    dropGain.gain.linearRampToValueAtTime(0.13, now + 0.01);
    dropGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    dropOsc.connect(dropGain);
    dropGain.connect(ctx.destination);
    dropOsc.start(now);
    dropOsc.stop(now + 0.14);

    // Soft tactile base thump
    const thump = ctx.createOscillator();
    const tGain = ctx.createGain();
    thump.type = 'triangle';
    thump.frequency.setValueAtTime(190, now);
    thump.frequency.exponentialRampToValueAtTime(92, now + 0.065);
    tGain.gain.setValueAtTime(0.09, now);
    tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    thump.connect(tGain);
    tGain.connect(ctx.destination);
    thump.start(now);
    thump.stop(now + 0.08);
  }

  /**
   * Layered liquid pour with animated resonant bubble droplets
   */
  public playPour(durationSec = 0.28) {
    this.vibrate(12);
    const ctx = this.getReadyCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Silky filtered stream noise
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.34;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(5.2, now);
    filter.frequency.setValueAtTime(580, now);
    filter.frequency.exponentialRampToValueAtTime(1420, now + durationSec);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.068, now + 0.045);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + durationSec);

    // 5 cascading micro-bubble droplets rising in pitch
    const bubbleCount = 5;
    for (let i = 0; i < bubbleCount; i++) {
      const t = now + (durationSec * i) / (bubbleCount + 0.6);
      const startF = 440 + i * 78 + (i % 2) * 35;
      const bOsc = ctx.createOscillator();
      const bGain = ctx.createGain();
      bOsc.type = 'sine';
      bOsc.frequency.setValueAtTime(startF, t);
      bOsc.frequency.exponentialRampToValueAtTime(startF * 1.48, t + 0.042);
      bGain.gain.setValueAtTime(0.001, t);
      bGain.gain.linearRampToValueAtTime(0.048, t + 0.008);
      bGain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      bOsc.connect(bGain);
      bGain.connect(ctx.destination);
      bOsc.start(t);
      bOsc.stop(t + 0.055);
    }
  }

  /**
   * Soft wooden double-knuckle muted bump for invalid moves
   */
  public playInvalid() {
    this.vibrate([16, 28, 16]);
    const ctx = this.getReadyCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    [0, 0.075].forEach((offset, idx) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      const f = idx === 0 ? 210 : 165;
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.58, t + 0.065);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, t);

      gain.gain.setValueAtTime(0.095, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.08);
    });
  }

  /**
   * Sparkling crystal kalimba chime when a full tube locks complete
   */
  public playTubeComplete() {
    this.vibrate(22);
    const ctx = this.getReadyCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.052;
      const osc = ctx.createOscillator();
      const shimmer = ctx.createOscillator();
      const gain = ctx.createGain();
      const sGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      shimmer.type = 'sine';
      shimmer.frequency.setValueAtTime(freq * 2, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.105, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);

      sGain.gain.setValueAtTime(0.001, t);
      sGain.gain.linearRampToValueAtTime(0.028, t + 0.012);
      sGain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

      osc.connect(gain);
      shimmer.connect(sGain);
      gain.connect(ctx.destination);
      sGain.connect(ctx.destination);

      osc.start(t);
      shimmer.start(t);
      osc.stop(t + 0.36);
      shimmer.stop(t + 0.24);
    });
  }

  /**
   * Radiant harp/celesta cascade for level victory
   */
  public playWin() {
    this.vibrate([22, 35, 30]);
    const ctx = this.getReadyCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const fanfare = [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66];
    fanfare.forEach((freq, idx) => {
      const t = now + idx * 0.075;
      const osc = ctx.createOscillator();
      const bell = ctx.createOscillator();
      const gain = ctx.createGain();
      const bGain = ctx.createGain();

      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);
      bell.type = 'sine';
      bell.frequency.setValueAtTime(freq * 2.0, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.125, t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.72);

      bGain.gain.setValueAtTime(0.001, t);
      bGain.gain.linearRampToValueAtTime(0.032, t + 0.016);
      bGain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);

      osc.connect(gain);
      bell.connect(bGain);
      gain.connect(ctx.destination);
      bGain.connect(ctx.destination);

      osc.start(t);
      bell.start(t);
      osc.stop(t + 0.75);
      bell.stop(t + 0.48);
    });
  }

  /**
   * Bright twin jewel-coin shimmer clink for Store purchases & rewards
   */
  public playCoin() {
    this.vibrate(12);
    const ctx = this.getReadyCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const hits = [1046.5, 1396.91, 1567.98];
    hits.forEach((freq, idx) => {
      const t = now + idx * 0.058;
      const osc = ctx.createOscillator();
      const metallic = ctx.createOscillator();
      const gain = ctx.createGain();
      const mGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      metallic.type = 'sine';
      metallic.frequency.setValueAtTime(freq * 2.41, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.095, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);

      mGain.gain.setValueAtTime(0.001, t);
      mGain.gain.linearRampToValueAtTime(0.028, t + 0.006);
      mGain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

      osc.connect(gain);
      metallic.connect(mGain);
      gain.connect(ctx.destination);
      mGain.connect(ctx.destination);

      osc.start(t);
      metallic.start(t);
      osc.stop(t + 0.3);
      metallic.stop(t + 0.16);
    });
  }

  private startMusicLoop() {
    this.stopMusicLoop();
    if (!this.musicEnabled || !this.ctx) return;

    const pattern = [0, 3, 2, 4, 1, 5, 3, 6, 4, 2, 0, 5];
    const tick = () => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const idx = pattern[this.musicStep % pattern.length];
      const freq = this.scale[idx];

      const osc = this.ctx.createOscillator();
      const harmonic = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const hGain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      harmonic.type = 'sine';
      harmonic.frequency.setValueAtTime(freq * 2, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(820, now);

      gain.gain.setValueAtTime(0.0005, now);
      gain.gain.linearRampToValueAtTime(0.02, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 1.45);

      hGain.gain.setValueAtTime(0.0003, now);
      hGain.gain.linearRampToValueAtTime(0.006, now + 0.08);
      hGain.gain.exponentialRampToValueAtTime(0.0003, now + 0.8);

      osc.connect(filter);
      filter.connect(gain);
      harmonic.connect(hGain);
      gain.connect(this.ctx.destination);
      hGain.connect(this.ctx.destination);

      osc.start(now);
      harmonic.start(now);
      osc.stop(now + 1.5);
      harmonic.stop(now + 0.85);

      this.musicStep += 1;
    };

    tick();
    this.musicTimer = window.setInterval(tick, 1300);
  }

  public stopMusicLoop() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const audio = new AudioEngine();
