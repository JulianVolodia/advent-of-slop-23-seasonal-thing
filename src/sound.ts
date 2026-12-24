// Every sound is made here, in the browser. The tune is Mykola Leontovych's "Shchedryk" (1916), known in English as
// "Carol of the Bells", played the way a surf band would.

type Bed = 'wind' | 'hum' | 'fire' | 'static' | 'clock';

const LEVEL: Record<Bed, number> = { wind: 0.16, hum: 0.05, fire: 0.3, static: 0.07, clock: 0.12 };

// One bar of three beats, in twelve steps. E minor.
const LOW = [67, 67, 67, 67, 66, 66, 67, 67, 64, 64, 64, 64];
const HIGH = [71, 71, 71, 71, 69, 69, 71, 71, 67, 67, 67, 67];
const BASS = [40, 38, 36, 35];

export class Sound {
  private ctx: AudioContext | null = null;
  private out!: GainNode;
  private ear!: BiquadFilterNode;
  private room!: GainNode;
  private guitar!: GainNode;
  private noise!: AudioBuffer;
  private readonly beds = new Map<Bed, GainNode>();
  private readonly strings = new Map<number, AudioBuffer>();
  private playing = 0;
  private silent = false;

  get muted(): boolean {
    return this.silent;
  }

  set muted(value: boolean) {
    this.silent = value;
    if (this.ctx) this.out.gain.setTargetAtTime(value ? 0 : 0.9, this.ctx.currentTime, 0.05);
  }

  /** Browsers allow sound only after a click, so this is called from one. */
  start(): void {
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    const ctx = new AudioContext();
    this.ctx = ctx;
    const limiter = new DynamicsCompressorNode(ctx, { threshold: -14, ratio: 8, attack: 0.002, release: 0.2 });
    this.out = new GainNode(ctx, { gain: this.silent ? 0 : 0.9 });
    this.ear = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 20000 });
    // The limiter is a moment too late for a gunshot. This rounds off what gets past it.
    const round = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh(((i - 512) / 512) * 2) * 0.97);
    this.ear
      .connect(limiter)
      .connect(new GainNode(ctx, { gain: 0.5 }))
      .connect(new WaveShaperNode(ctx, { curve: round }))
      .connect(this.out)
      .connect(ctx.destination);

    this.noise = this.buffer(2, () => Math.random() * 2 - 1);

    // A room to put it all in: two seconds of noise dying away.
    const echo = new ConvolverNode(ctx, { buffer: this.buffer(2, (t) => (Math.random() * 2 - 1) * Math.exp(-t * 3.4)) });
    this.room = new GainNode(ctx, { gain: 0.35 });
    this.room.connect(echo).connect(this.ear);

    const curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh(((i - 128) / 128) * 2.4));
    const grit = new WaveShaperNode(ctx, { curve });
    this.guitar = new GainNode(ctx, { gain: 0 });
    this.guitar.connect(grit);
    grit.connect(this.ear);
    grit.connect(this.room);

    this.makeBeds(ctx);
  }

  private buffer(seconds: number, sample: (t: number, i: number) => number): AudioBuffer {
    const ctx = this.ctx as AudioContext;
    const made = ctx.createBuffer(1, Math.floor(seconds * ctx.sampleRate), ctx.sampleRate);
    const data = made.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = sample(i / ctx.sampleRate, i);
    return made;
  }

  private makeBeds(ctx: AudioContext): void {
    const bed = (name: Bed): GainNode => {
      const gain = new GainNode(ctx, { gain: 0 });
      gain.connect(this.ear);
      this.beds.set(name, gain);
      return gain;
    };
    const loop = (buffer: AudioBuffer): AudioBufferSourceNode => {
      const source = new AudioBufferSourceNode(ctx, { buffer, loop: true });
      source.start();
      return source;
    };

    const gust = new BiquadFilterNode(ctx, { type: 'bandpass', frequency: 420, Q: 1.4 });
    const slow = new OscillatorNode(ctx, { frequency: 0.13 });
    slow.connect(new GainNode(ctx, { gain: 210 })).connect(gust.frequency);
    slow.start();
    loop(this.noise).connect(gust).connect(bed('wind'));

    const heater = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 260 });
    for (const frequency of [59.6, 119.6, 180.4]) {
      const tone = new OscillatorNode(ctx, { type: 'sawtooth', frequency });
      tone.connect(heater);
      tone.start();
    }
    heater.connect(bed('hum'));

    const crackle = this.buffer(3, () => (Math.random() < 0.0006 ? (Math.random() * 2 - 1) * 1.6 : (Math.random() * 2 - 1) * 0.09));
    loop(crackle).connect(new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 1500 })).connect(bed('fire'));

    loop(this.noise).connect(new BiquadFilterNode(ctx, { type: 'bandpass', frequency: 2100, Q: 0.7 })).connect(bed('static'));

    const tick = this.buffer(1, (t) => {
      const at = t % 0.5;
      return Math.sin(at * (t < 0.5 ? 17000 : 13000)) * Math.exp(-at * 260);
    });
    loop(tick).connect(bed('clock'));
  }

  /** A sound that goes on until told otherwise. `level` is 0 to 1. */
  bed(name: Bed, level: number, seconds = 0.4): void {
    if (this.ctx) this.beds.get(name)?.gain.setTargetAtTime(level * LEVEL[name], this.ctx.currentTime, seconds / 3);
  }

  /** The world gets dull when the eyes close. `closed` is 0 to 1. */
  muffle(closed: number): void {
    if (this.ctx) this.ear.frequency.setTargetAtTime(20000 * (1 - closed) ** 4 + 240, this.ctx.currentTime, 0.08);
  }

  // Single sounds

  private hiss(o: { type: BiquadFilterType; from: number; to: number; gain: number; seconds: number; delay?: number; q?: number }): void {
    const { ctx } = this;
    if (!ctx) return;
    const now = ctx.currentTime + (o.delay ?? 0);
    const source = new AudioBufferSourceNode(ctx, { buffer: this.noise, loop: true });
    const filter = new BiquadFilterNode(ctx, { type: o.type, Q: o.q ?? 0.7 });
    filter.frequency.setValueAtTime(o.from, now);
    filter.frequency.exponentialRampToValueAtTime(o.to, now + o.seconds);
    const gain = new GainNode(ctx, { gain: 0 });
    gain.gain.setValueAtTime(o.gain, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + o.seconds);
    source.connect(filter).connect(gain);
    gain.connect(this.ear);
    gain.connect(this.room);
    source.start(now, Math.random());
    source.stop(now + o.seconds + 0.02);
  }

  private tone(o: { type?: OscillatorType; from: number; to: number; gain: number; seconds: number; delay?: number; attack?: number }): void {
    const { ctx } = this;
    if (!ctx) return;
    const now = ctx.currentTime + (o.delay ?? 0);
    const source = new OscillatorNode(ctx, { type: o.type ?? 'sine' });
    source.frequency.setValueAtTime(o.from, now);
    source.frequency.exponentialRampToValueAtTime(o.to, now + o.seconds);
    const gain = new GainNode(ctx, { gain: 0 });
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.exponentialRampToValueAtTime(o.gain, now + (o.attack ?? 0.003));
    gain.gain.exponentialRampToValueAtTime(0.0008, now + o.seconds);
    source.connect(gain);
    gain.connect(this.ear);
    gain.connect(this.room);
    source.start(now);
    source.stop(now + o.seconds + 0.02);
  }

  shot(): void {
    this.hiss({ type: 'lowpass', from: 7000, to: 220, gain: 1.1, seconds: 0.55 });
    this.tone({ from: 150, to: 38, gain: 0.9, seconds: 0.3 });
  }

  boom(): void {
    this.hiss({ type: 'lowpass', from: 1600, to: 60, gain: 1.3, seconds: 2.2 });
    this.tone({ from: 72, to: 24, gain: 1, seconds: 1.4 });
  }

  glass(): void {
    this.hiss({ type: 'highpass', from: 3200, to: 6500, gain: 0.5, seconds: 0.4 });
    for (let i = 0; i < 11; i++) {
      const f = 1900 + Math.random() * 4200;
      this.tone({ from: f, to: f * 0.99, gain: 0.09, seconds: 0.12 + Math.random() * 0.3, delay: Math.random() * 0.4 });
    }
  }

  crash(): void {
    this.glass();
    this.hiss({ type: 'lowpass', from: 2400, to: 140, gain: 1, seconds: 0.7 });
    for (const f of [178, 233, 317]) this.tone({ type: 'square', from: f, to: f * 0.8, gain: 0.09, seconds: 0.6 });
  }

  /** Forty alarm clocks, or as many of them as fit. */
  ring(seconds = 2.4): void {
    const { ctx } = this;
    if (!ctx) return;
    for (let i = 0; i < 8; i++) {
      const now = ctx.currentTime + Math.random() * 0.12;
      const f = 1500 + Math.random() * 1700;
      const gain = new GainNode(ctx, { gain: 0 });
      const hammer = new OscillatorNode(ctx, { type: 'square', frequency: 19 + Math.random() * 11 });
      hammer.connect(new GainNode(ctx, { gain: 0.022 })).connect(gain.gain);
      gain.gain.setValueAtTime(0.022, now);
      gain.gain.setTargetAtTime(0, now + seconds, 0.02);
      for (const part of [1, 2.76]) {
        const bell = new OscillatorNode(ctx, { type: 'triangle', frequency: f * part });
        bell.connect(gain);
        bell.start(now);
        bell.stop(now + seconds);
      }
      hammer.start(now);
      hammer.stop(now + seconds);
      gain.connect(this.ear);
      gain.connect(this.room);
    }
  }

  thud(): void {
    this.tone({ from: 130, to: 48, gain: 0.8, seconds: 0.18 });
    this.hiss({ type: 'lowpass', from: 1800, to: 300, gain: 0.5, seconds: 0.09 });
  }

  crack(): void {
    this.hiss({ type: 'bandpass', from: 2600, to: 900, gain: 1.4, seconds: 0.07, q: 1.5 });
    this.hiss({ type: 'bandpass', from: 1900, to: 700, gain: 1, seconds: 0.06, delay: 0.07, q: 1.5 });
  }

  flare(): void {
    this.hiss({ type: 'bandpass', from: 500, to: 5200, gain: 0.8, seconds: 1.3, q: 1.1 });
    this.tone({ from: 220, to: 60, gain: 0.5, seconds: 0.2 });
  }

  pop(): void {
    this.hiss({ type: 'highpass', from: 1800, to: 5200, gain: 0.55, seconds: 0.13 });
    this.tone({ from: 900, to: 180, gain: 0.25, seconds: 0.09 });
  }

  switchOff(): void {
    this.hiss({ type: 'bandpass', from: 1500, to: 500, gain: 0.7, seconds: 0.05 });
    this.tone({ from: 84, to: 40, gain: 0.7, seconds: 0.35 });
  }

  bell(): void {
    for (const f of [1318, 1976, 2637]) this.tone({ from: f, to: f, gain: 0.1, seconds: 1.4 });
  }

  page(): void {
    this.hiss({ type: 'highpass', from: 2400, to: 5200, gain: 0.045, seconds: 0.08 });
  }

  heart(): void {
    this.tone({ from: 62, to: 40, gain: 0.8, seconds: 0.16 });
    this.tone({ from: 54, to: 36, gain: 0.6, seconds: 0.2, delay: 0.2 });
  }

  /** Something is wrong. */
  dread(): void {
    for (const f of [55, 58.4, 82.6, 116.8]) this.tone({ type: 'sawtooth', from: f, to: f * 0.985, gain: 0.1, seconds: 3.2, attack: 0.5 });
  }

  // The band

  /** One plucked string: a burst of noise that goes round and round. */
  private pluck(note: number): AudioBuffer {
    const known = this.strings.get(note);
    if (known) return known;
    const ctx = this.ctx as AudioContext;
    const period = ctx.sampleRate / (440 * 2 ** ((note - 69) / 12)) - 0.5;
    const n = Math.floor(period);
    const part = period - n;
    const made = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 1.3), ctx.sampleRate);
    const y = made.getChannelData(0);
    for (let i = 0; i < y.length; i++) {
      const [a, b, c] = [y[i - n] ?? 0, y[i - n - 1] ?? 0, y[i - n - 2] ?? 0];
      y[i] = i < n + 2 ? Math.random() * 2 - 1 : 0.996 * ((1 - part) * 0.5 * (a + b) + part * 0.5 * (b + c));
    }
    this.strings.set(note, made);
    return made;
  }

  private note(note: number, when: number, gain: number, seconds: number): void {
    const { ctx } = this;
    if (!ctx) return;
    const source = new AudioBufferSourceNode(ctx, { buffer: this.pluck(note) });
    const level = new GainNode(ctx, { gain });
    level.gain.setValueAtTime(gain, when + seconds * 0.8);
    level.gain.linearRampToValueAtTime(0, when + seconds);
    source.connect(level).connect(this.guitar);
    source.start(when);
    source.stop(when + seconds + 0.02);
  }

  band(mode: 'fast' | 'slow' | null): void {
    const { ctx } = this;
    if (!ctx) return;
    clearInterval(this.playing);
    this.guitar.gain.cancelScheduledValues(ctx.currentTime);
    if (mode === null) {
      this.guitar.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
      return;
    }
    const fast = mode === 'fast';
    this.guitar.gain.setTargetAtTime(fast ? 0.42 : 0.3, ctx.currentTime, 0.02);
    const step = 60 / (fast ? 172 : 92) / 4;
    let next = ctx.currentTime + 0.06;
    let count = 0;
    const play = (): void => {
      while (next < ctx.currentTime + 0.35) {
        const i = count % 12;
        const bar = Math.floor(count / 12) % 8;
        const low = LOW[i] ?? 64;
        const high = HIGH[i] ?? 67;
        if (fast) {
          // Tremolo picking: every step is a stroke.
          this.note(low, next, i % 4 === 0 ? 0.95 : 0.62, step * 1.05);
          if (bar >= 4) this.note(high, next, 0.5, step * 1.05);
          if (i % 4 === 0) this.note(BASS[bar % 4] ?? 40, next, 0.95, step * 3.6);
          const delay = next - ctx.currentTime;
          if (i === 0 || i === 6) this.tone({ from: 140, to: 44, gain: 0.55, seconds: 0.13, delay });
          if (i === 4 || i === 8) this.hiss({ type: 'bandpass', from: 2300, to: 1300, gain: 0.5, seconds: 0.13, delay });
          if (i % 2 === 0) this.hiss({ type: 'highpass', from: 7600, to: 8800, gain: 0.09, seconds: 0.035, delay });
        } else {
          if (i === 0 || i === 4 || i === 6 || i === 8) this.note(low, next, 0.9, i === 4 || i === 6 ? step * 2 : step * 4);
          if (i === 0) this.note(BASS[bar % 4] ?? 40, next, 0.7, step * 11);
        }
        next += step;
        count++;
      }
    };
    play();
    this.playing = window.setInterval(play, 110);
  }
}
