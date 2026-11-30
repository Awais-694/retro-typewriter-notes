class TypewriterSoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (!this.noiseBuffer) {
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.12);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    // Play a 1-sample silent buffer to unlock iOS Safari Web Audio on touch/tap
    try {
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
    } catch {
      // Ignore if context is not ready yet
    }
  }

  public playKeystroke(kind: 'char' | 'space' | 'backspace' = 'char'): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const pitchJitter = 0.92 + Math.random() * 0.16;

    // 1. Sharp mechanical striker transient
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(
      kind === 'space' ? 950 : kind === 'backspace' ? 1650 : 2100 * pitchJitter,
      now
    );
    bandpass.Q.setValueAtTime(kind === 'space' ? 1.6 : 2.4, now);

    const noiseGain = ctx.createGain();
    const peak = kind === 'space' ? 0.18 : kind === 'backspace' ? 0.12 : 0.16;
    const decay = kind === 'space' ? 0.048 : 0.032;
    noiseGain.gain.setValueAtTime(0.001, now);
    noiseGain.gain.exponentialRampToValueAtTime(peak, now + 0.003);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

    noise.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + decay + 0.01);

    // 2. Subtle platen / chassis thump
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    const baseFreq = kind === 'space' ? 115 : kind === 'backspace' ? 190 : 155 * pitchJitter;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.035);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(kind === 'space' ? 0.16 : 0.1, now);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.042);
  }

  public playCarriageReturn(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Classic typewriter bell partials
    const partials = [
      { freq: 1860, gain: 0.11, decay: 0.55 },
      { freq: 2790, gain: 0.055, decay: 0.36 },
      { freq: 3720, gain: 0.025, decay: 0.22 },
    ];

    for (const p of partials) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.freq, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(p.gain, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + p.decay + 0.02);
    }

    // Subtle mechanical ratchet slide
    if (this.noiseBuffer) {
      const slide = ctx.createBufferSource();
      slide.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(1400, now);

      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.001, now);
      sg.gain.exponentialRampToValueAtTime(0.06, now + 0.02);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

      slide.connect(hp);
      hp.connect(sg);
      sg.connect(ctx.destination);
      slide.start(now);
      slide.stop(now + 0.12);
    }
  }

  public playPaperFeed(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1200, now);
    bp.Q.setValueAtTime(0.9, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.055, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);

    src.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.11);
  }
}

export const soundEngine = new TypewriterSoundEngine();
