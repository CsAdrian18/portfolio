"use client";

/**
 * Lightweight Web Audio procedural ambient studio engine (0 KB audio assets):
 * - Soft filtered night rain hiss
 * - Quiet low 60Hz/120Hz ZimaBoard / room hum
 * - Occasional gentle pour-over coffee drip into glass carafe
 * Off by default; automatically suspends when document tab is hidden.
 */
export class AmbientSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dripTimer: ReturnType<typeof setTimeout> | null = null;
  private running = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    return this.ctx;
  }

  public start() {
    if (this.running) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    this.running = true;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.linearRampToValueAtTime(1.0, ctx.currentTime + 0.8);
    master.connect(ctx.destination);
    this.masterGain = master;

    // 1. Filtered soft rain noise loop (2-second buffer)
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.08;
    }

    const rainSource = ctx.createBufferSource();
    rainSource.buffer = noiseBuffer;
    rainSource.loop = true;

    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = "bandpass";
    rainFilter.frequency.value = 950;
    rainFilter.Q.value = 0.55;

    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.045;

    rainSource.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(master);
    rainSource.start();

    // 2. Quiet warm server / desk hum
    const humOsc = ctx.createOscillator();
    humOsc.type = "sine";
    humOsc.frequency.value = 64;

    const humGain = ctx.createGain();
    humGain.gain.value = 0.008;

    humOsc.connect(humGain);
    humGain.connect(master);
    humOsc.start();

    // 3. Gentle periodic pour-over coffee drip
    const scheduleDrip = () => {
      if (!this.running || !this.ctx || !this.masterGain) return;
      if (!document.hidden && this.ctx.state === "running") {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        const baseFreq = 780 + Math.random() * 220;
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.55, now + 0.045);

        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.016, now + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.07);
      }

      const nextMs = 2200 + Math.random() * 2400;
      this.dripTimer = setTimeout(scheduleDrip, nextMs);
    };

    this.dripTimer = setTimeout(scheduleDrip, 1100);
  }

  public stop() {
    this.running = false;
    if (this.dripTimer) {
      clearTimeout(this.dripTimer);
      this.dripTimer = null;
    }
    if (this.ctx && this.masterGain) {
      try {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
        this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.25);
        const oldMaster = this.masterGain;
        setTimeout(() => {
          try {
            oldMaster.disconnect();
          } catch {}
        }, 300);
      } catch {}
      this.masterGain = null;
    }
  }

  public setTabHidden(hidden: boolean) {
    if (!this.ctx || !this.running) return;
    if (hidden && this.ctx.state === "running") {
      this.ctx.suspend().catch(() => {});
    } else if (!hidden && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  public playLampClick(turningOn: boolean) {
    if (!this.running) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(turningOn ? 1180 : 820, now);
      osc.frequency.exponentialRampToValueAtTime(
        turningOn ? 400 : 240,
        now + 0.028
      );
      g.gain.setValueAtTime(0.09, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.035);
    } catch {}
  }

  /**
   * Warm low-volume mechanical PBT keycap "thock" (muted unless global sound toggle is on).
   */
  public playKeycapThock() {
    if (!this.running || document.hidden) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // 1. Deep PBT housing body resonance
      const bodyOsc = ctx.createOscillator();
      const bodyGain = ctx.createGain();
      bodyOsc.type = "triangle";
      bodyOsc.frequency.setValueAtTime(215 + (Math.random() * 18 - 9), now);
      bodyOsc.frequency.exponentialRampToValueAtTime(72, now + 0.042);

      bodyGain.gain.setValueAtTime(0.052, now);
      bodyGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.048);

      bodyOsc.connect(bodyGain);
      bodyGain.connect(ctx.destination);
      bodyOsc.start(now);
      bodyOsc.stop(now + 0.05);

      // 2. Subtle muted stem bottom-out tap
      const tapLen = Math.floor(ctx.sampleRate * 0.014);
      const tapBuf = ctx.createBuffer(1, tapLen, ctx.sampleRate);
      const ch = tapBuf.getChannelData(0);
      for (let i = 0; i < tapLen; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (tapLen * 0.35));
      }
      const tapSrc = ctx.createBufferSource();
      tapSrc.buffer = tapBuf;

      const tapFilter = ctx.createBiquadFilter();
      tapFilter.type = "lowpass";
      tapFilter.frequency.value = 1150;

      const tapGain = ctx.createGain();
      tapGain.gain.setValueAtTime(0.035, now);
      tapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.014);

      tapSrc.connect(tapFilter);
      tapFilter.connect(tapGain);
      tapGain.connect(ctx.destination);
      tapSrc.start(now);
    } catch {}
  }

  /**
   * Soft crisp paper sheet brush for ring-binder page flips (muted unless sound toggle is on).
   */
  public playPageFlip() {
    if (!this.running || document.hidden) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const dur = 0.16;
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.sin((i / len) * Math.PI);
        ch[i] = (Math.random() * 2 - 1) * env;
      }

      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(2600, now + dur);
      filter.Q.value = 0.9;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.032, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
    } catch {}
  }

  /**
   * Gentle warm pour-over coffee trickle when inspecting the coffee setup (muted unless sound toggle is on).
   */
  public playCoffeePour() {
    if (!this.running || document.hidden) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const dur = 0.45;
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.sin((i / len) * Math.PI);
        const mod = 0.65 + 0.35 * Math.sin(i * 0.018);
        ch[i] = (Math.random() * 2 - 1) * env * mod;
      }

      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(680, now);
      filter.frequency.linearRampToValueAtTime(920, now + dur);
      filter.Q.value = 1.6;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.026, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
    } catch {}
  }

  public dispose() {
    this.stop();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
