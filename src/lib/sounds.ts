// Procedural sound generators using Web Audio API
// 80 sounds across 9 categories — all procedurally generated, zero audio files

import type { SoundCatalogEntry, CategoryEntry } from './types';

/* ── Noise buffer helpers ── */

function whiteNoiseBuffer(ctx: AudioContext, seconds = 2): AudioBuffer {
  const len = ctx.sampleRate * seconds;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

function pinkNoiseBuffer(ctx: AudioContext, seconds = 2): AudioBuffer {
  const len = ctx.sampleRate * seconds;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + w * 0.0555179;
    b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.96900 * b2 + w * 0.1538520;
    b3 = 0.86650 * b3 + w * 0.3104856;
    b4 = 0.55000 * b4 + w * 0.5329522;
    b5 = -0.7616 * b5 - w * 0.0168980;
    d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
    b6 = w * 0.115926;
  }
  return buf;
}

function brownNoiseBuffer(ctx: AudioContext, seconds = 2): AudioBuffer {
  const len = ctx.sampleRate * seconds;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    d[i] = (last + 0.02 * w) / 1.02;
    last = d[i];
    d[i] *= 3.5;
  }
  return buf;
}

function blueNoiseBuffer(ctx: AudioContext, seconds = 2): AudioBuffer {
  const len = ctx.sampleRate * seconds;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let prev = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    d[i] = w - prev;
    prev = w;
    d[i] *= 0.5;
  }
  return buf;
}

function violetNoiseBuffer(ctx: AudioContext, seconds = 2): AudioBuffer {
  const len = ctx.sampleRate * seconds;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let prev1 = 0, prev2 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    d[i] = w - 2 * prev1 + prev2;
    prev2 = prev1;
    prev1 = w;
    d[i] *= 0.35;
  }
  return buf;
}

function grayNoiseBuffer(ctx: AudioContext, seconds = 2): AudioBuffer {
  const len = ctx.sampleRate * seconds;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    b0 = 0.99 * b0 + w * 0.15;
    b1 = 0.96 * b1 + w * 0.25;
    b2 = 0.80 * b2 + w * 0.45;
    d[i] = (b0 + b1 + b2 + w * 0.3) * 0.2;
  }
  return buf;
}

/* ── Sound Engine Interfaces ── */

export interface SoundInstance {
  start(): void;
  stop(): void;
}

type AudioNodeLike = AudioNode & { stop?(): void };
type BuildFn = (ctx: AudioContext, output: AudioNode) => AudioNodeLike[];

/* ── Sound Engine Classes ── */

class ContinuousSound implements SoundInstance {
  private _nodes: AudioNodeLike[] | null = null;
  private running = false;
  constructor(
    private ctx: AudioContext,
    private output: AudioNode,
    private buildFn: BuildFn,
  ) {}
  start() {
    if (this.running) return;
    this._nodes = this.buildFn(this.ctx, this.output);
    this.running = true;
  }
  stop() {
    if (!this.running) return;
    this.running = false;
    if (this._nodes) {
      this._nodes.forEach(n => { try { n.stop?.(); n.disconnect(); } catch {} });
      this._nodes = null;
    }
  }
}

class EventSound implements SoundInstance {
  private _timer: ReturnType<typeof setTimeout> | null = null;
  private running = false;
  constructor(
    private ctx: AudioContext,
    private output: AudioNode,
    private triggerFn: (ctx: AudioContext, output: AudioNode) => void,
    private minMs: number,
    private maxMs: number,
  ) {}
  start() {
    if (this.running) return;
    this.running = true;
    this._schedule();
  }
  private _schedule() {
    if (!this.running) return;
    const delay = this.minMs + Math.random() * (this.maxMs - this.minMs);
    this._timer = setTimeout(() => {
      if (!this.running) return;
      this.triggerFn(this.ctx, this.output);
      this._schedule();
    }, delay);
  }
  stop() {
    this.running = false;
    if (this._timer) clearTimeout(this._timer);
  }
}

class HybridSound implements SoundInstance {
  constructor(private continuous: SoundInstance, private event: SoundInstance) {}
  start() { this.continuous.start(); this.event.start(); }
  stop() { this.continuous.stop(); this.event.stop(); }
}

/* ── Shared builder helpers ── */

function noiseSource(ctx: AudioContext, buffer: AudioBuffer, output: AudioNode): AudioNodeLike[] {
  const src = ctx.createBufferSource();
  src.buffer = buffer; src.loop = true;
  src.connect(output); src.start();
  return [src];
}

function filteredNoise(ctx: AudioContext, buffer: AudioBuffer, output: AudioNode, filterType: BiquadFilterType, freq: number, Q = 1): AudioNodeLike[] {
  const src = ctx.createBufferSource();
  src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = filterType; filter.frequency.value = freq; filter.Q.value = Q;
  src.connect(filter); filter.connect(output); src.start();
  return [src, filter];
}

function modulatedNoise(ctx: AudioContext, buffer: AudioBuffer, output: AudioNode, filterType: BiquadFilterType, freq: number, Q: number, lfoFreq: number, lfoDepth: number): AudioNodeLike[] {
  const src = ctx.createBufferSource();
  src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = filterType; filter.frequency.value = freq; filter.Q.value = Q;
  const modGain = ctx.createGain(); modGain.gain.value = 0;
  src.connect(filter); filter.connect(modGain); modGain.connect(output);
  const modOsc = ctx.createOscillator();
  modOsc.type = 'sine'; modOsc.frequency.value = lfoFreq;
  const modDepth = ctx.createGain(); modDepth.gain.value = lfoDepth;
  modOsc.connect(modDepth); modDepth.connect(modGain.gain);
  modGain.gain.value = 1 - lfoDepth;
  modOsc.start(); src.start();
  return [src, filter, modGain, modOsc, modDepth];
}

function makeBinaural(ctx: AudioContext, output: AudioNode, freqL: number, freqR: number): SoundInstance {
  return new ContinuousSound(ctx, output, (c, o) => {
    const merger = c.createChannelMerger(2);
    const oscL = c.createOscillator(); oscL.type = 'sine'; oscL.frequency.value = freqL;
    const gL = c.createGain(); gL.gain.value = 0.3;
    oscL.connect(gL); gL.connect(merger, 0, 0);
    const oscR = c.createOscillator(); oscR.type = 'sine'; oscR.frequency.value = freqR;
    const gR = c.createGain(); gR.gain.value = 0.3;
    oscR.connect(gR); gR.connect(merger, 0, 1);
    merger.connect(o); oscL.start(); oscR.start();
    return [oscL, oscR, gL, gR, merger];
  });
}

function makeIsochronic(ctx: AudioContext, output: AudioNode, baseFreq: number, pulseRate: number): SoundInstance {
  return new ContinuousSound(ctx, output, (c, o) => {
    const osc = c.createOscillator(); osc.type = 'sine'; osc.frequency.value = baseFreq;
    const ampMod = c.createGain(); ampMod.gain.value = 0;
    const lfo = c.createOscillator(); lfo.type = 'square'; lfo.frequency.value = pulseRate;
    const lfoG = c.createGain(); lfoG.gain.value = 0.3;
    lfo.connect(lfoG); lfoG.connect(ampMod.gain);
    ampMod.gain.value = 0.15;
    osc.connect(ampMod); ampMod.connect(o);
    osc.start(); lfo.start();
    return [osc, lfo, lfoG, ampMod];
  });
}

function makeToneDrone(ctx: AudioContext, output: AudioNode, freqs: number[], waveform: OscillatorType, filterFreq: number): SoundInstance {
  return new ContinuousSound(ctx, output, (c, o) => {
    const merge = c.createGain(); merge.gain.value = 0.35;
    const nodes: AudioNodeLike[] = [merge];
    freqs.forEach((freq, i) => {
      const osc = c.createOscillator(); osc.type = waveform; osc.frequency.value = freq;
      const g = c.createGain(); g.gain.value = 0.25 / (i + 1);
      osc.connect(g); g.connect(merge); osc.start();
      nodes.push(osc, g);
    });
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filterFreq;
    const trem = c.createOscillator(); trem.type = 'sine'; trem.frequency.value = 0.06 + Math.random() * 0.04;
    const tremG = c.createGain(); tremG.gain.value = 0.12;
    trem.connect(tremG);
    const mG = c.createGain(); mG.gain.value = 0.88; tremG.connect(mG.gain);
    merge.connect(f); f.connect(mG); mG.connect(o); trem.start();
    nodes.push(f, trem, tremG, mG);
    return nodes;
  });
}

function makeChordPad(ctx: AudioContext, output: AudioNode, notes: number[], wave: OscillatorType): SoundInstance {
  return new ContinuousSound(ctx, output, (c, o) => {
    const merge = c.createGain(); merge.gain.value = 0.3;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 800; f.Q.value = 0.7;
    const nodes: AudioNodeLike[] = [merge, f];
    notes.forEach(freq => {
      const osc = c.createOscillator(); osc.type = wave; osc.frequency.value = freq;
      const g = c.createGain(); g.gain.value = 0.15;
      osc.connect(g); g.connect(merge); osc.start();
      nodes.push(osc, g);
    });
    const lfo = c.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 0.2;
    const lfoG = c.createGain(); lfoG.gain.value = 2;
    lfo.connect(lfoG); lfo.start();
    merge.connect(f); f.connect(o);
    nodes.push(lfo, lfoG);
    return nodes;
  });
}

/* ═══════════════════════════════════════════════════════════
   CATALOG — 80 sounds, 9 categories
   ═══════════════════════════════════════════════════════════ */

export const SOUND_CATALOG: SoundCatalogEntry[] = [
  { id: 'white-noise', name: 'White Noise', category: 'noise', icon: 'noise' },
  { id: 'pink-noise', name: 'Pink Noise', category: 'noise', icon: 'noise' },
  { id: 'brown-noise', name: 'Brown Noise', category: 'noise', icon: 'noise' },
  { id: 'blue-noise', name: 'Blue Noise', category: 'noise', icon: 'noise' },
  { id: 'violet-noise', name: 'Violet Noise', category: 'noise', icon: 'noise' },
  { id: 'gray-noise', name: 'Gray Noise', category: 'noise', icon: 'noise' },
  { id: 'velvet-noise', name: 'Velvet Noise', category: 'noise', icon: 'noise' },
  { id: 'rain', name: 'Rain', category: 'nature', icon: 'rain' },
  { id: 'heavy-rain', name: 'Heavy Rain', category: 'nature', icon: 'rain' },
  { id: 'gentle-rain', name: 'Gentle Rain', category: 'nature', icon: 'rain' },
  { id: 'rain-on-window', name: 'Rain on Window', category: 'nature', icon: 'rain' },
  { id: 'rain-on-tent', name: 'Rain on Tent', category: 'nature', icon: 'rain' },
  { id: 'thunder', name: 'Thunderstorm', category: 'nature', icon: 'thunder' },
  { id: 'ocean', name: 'Ocean Waves', category: 'nature', icon: 'ocean' },
  { id: 'beach', name: 'Beach', category: 'nature', icon: 'ocean' },
  { id: 'wind', name: 'Wind', category: 'nature', icon: 'wind' },
  { id: 'strong-wind', name: 'Strong Wind', category: 'nature', icon: 'wind' },
  { id: 'spring-breeze', name: 'Spring Breeze', category: 'nature', icon: 'wind' },
  { id: 'forest', name: 'Forest', category: 'nature', icon: 'forest' },
  { id: 'night-forest', name: 'Night Forest', category: 'nature', icon: 'forest' },
  { id: 'rainforest', name: 'Rainforest', category: 'nature', icon: 'forest' },
  { id: 'stream', name: 'Stream', category: 'nature', icon: 'stream' },
  { id: 'river', name: 'River', category: 'nature', icon: 'stream' },
  { id: 'waterfall', name: 'Waterfall', category: 'nature', icon: 'stream' },
  { id: 'swamp', name: 'Swamp', category: 'nature', icon: 'stream' },
  { id: 'birds', name: 'Birds', category: 'wildlife', icon: 'birds' },
  { id: 'morning-birds', name: 'Morning Birds', category: 'wildlife', icon: 'birds' },
  { id: 'tropical-birds', name: 'Tropical Birds', category: 'wildlife', icon: 'birds' },
  { id: 'owls', name: 'Owls', category: 'wildlife', icon: 'owl' },
  { id: 'crickets', name: 'Crickets', category: 'wildlife', icon: 'crickets' },
  { id: 'frogs', name: 'Frogs', category: 'wildlife', icon: 'frog' },
  { id: 'cicadas', name: 'Cicadas', category: 'wildlife', icon: 'crickets' },
  { id: 'whale', name: 'Whale Song', category: 'wildlife', icon: 'whale' },
  { id: 'fire', name: 'Fireplace', category: 'warmth', icon: 'fire' },
  { id: 'campfire', name: 'Campfire', category: 'warmth', icon: 'fire' },
  { id: 'candle', name: 'Candle Flicker', category: 'warmth', icon: 'fire' },
  { id: 'furnace', name: 'Furnace Hum', category: 'warmth', icon: 'fire' },
  { id: 'cafe', name: 'Cafe', category: 'urban', icon: 'cafe' },
  { id: 'busy-cafe', name: 'Busy Cafe', category: 'urban', icon: 'cafe' },
  { id: 'restaurant', name: 'Restaurant', category: 'urban', icon: 'cafe' },
  { id: 'city', name: 'City', category: 'urban', icon: 'city' },
  { id: 'city-night', name: 'City Night', category: 'urban', icon: 'city' },
  { id: 'traffic', name: 'Traffic', category: 'urban', icon: 'city' },
  { id: 'typing', name: 'Typing', category: 'urban', icon: 'typing' },
  { id: 'office', name: 'Office', category: 'urban', icon: 'typing' },
  { id: 'library', name: 'Library', category: 'urban', icon: 'library' },
  { id: 'train', name: 'Train', category: 'urban', icon: 'train' },
  { id: 'airplane', name: 'Airplane Cabin', category: 'urban', icon: 'airplane' },
  { id: 'subway', name: 'Subway', category: 'urban', icon: 'train' },
  { id: 'binaural-alpha', name: 'Alpha Waves', category: 'focus', icon: 'brain' },
  { id: 'binaural-beta', name: 'Beta Waves', category: 'focus', icon: 'brain' },
  { id: 'binaural-theta', name: 'Theta Waves', category: 'focus', icon: 'brain' },
  { id: 'binaural-delta', name: 'Delta Waves', category: 'focus', icon: 'brain' },
  { id: 'binaural-gamma', name: 'Gamma Waves', category: 'focus', icon: 'brain' },
  { id: 'iso-alpha', name: 'Isochronic Alpha', category: 'focus', icon: 'brain' },
  { id: 'iso-theta', name: 'Isochronic Theta', category: 'focus', icon: 'brain' },
  { id: 'hz-528', name: '528 Hz Tone', category: 'focus', icon: 'brain' },
  { id: 'lo-fi', name: 'Lo-fi', category: 'ambient', icon: 'music' },
  { id: 'drone', name: 'Ambient Drone', category: 'ambient', icon: 'drone' },
  { id: 'deep-drone', name: 'Deep Drone', category: 'ambient', icon: 'drone' },
  { id: 'space-drone', name: 'Space Drone', category: 'ambient', icon: 'space' },
  { id: 'synth-pad', name: 'Synth Pad', category: 'ambient', icon: 'music' },
  { id: 'warm-pad', name: 'Warm Pad', category: 'ambient', icon: 'music' },
  { id: 'choir-pad', name: 'Choir Pad', category: 'ambient', icon: 'music' },
  { id: 'organ-drone', name: 'Organ Drone', category: 'ambient', icon: 'music' },
  { id: 'vinyl-crackle', name: 'Vinyl Crackle', category: 'ambient', icon: 'vinyl' },
  { id: 'singing-bowl', name: 'Singing Bowl', category: 'meditation', icon: 'bowl' },
  { id: 'tibetan-bowl', name: 'Tibetan Bowl', category: 'meditation', icon: 'bowl' },
  { id: 'crystal-bowl', name: 'Crystal Bowl', category: 'meditation', icon: 'bowl' },
  { id: 'temple-bell', name: 'Temple Bell', category: 'meditation', icon: 'bell' },
  { id: 'wind-chimes', name: 'Wind Chimes', category: 'meditation', icon: 'bell' },
  { id: 'om-chant', name: 'Om Chant', category: 'meditation', icon: 'om' },
  { id: 'water-drops', name: 'Water Drops', category: 'asmr', icon: 'drops' },
  { id: 'clock-tick', name: 'Clock Ticking', category: 'asmr', icon: 'clock' },
  { id: 'pencil-writing', name: 'Pencil Writing', category: 'asmr', icon: 'pencil' },
  { id: 'page-turn', name: 'Page Turning', category: 'asmr', icon: 'page' },
  { id: 'heartbeat', name: 'Heartbeat', category: 'asmr', icon: 'heart' },
  { id: 'breathing', name: 'Breathing', category: 'asmr', icon: 'heart' },
  { id: 'purring', name: 'Cat Purring', category: 'asmr', icon: 'cat' },
  { id: 'fan', name: 'Fan', category: 'asmr', icon: 'fan' },
];

export const CATEGORIES: CategoryEntry[] = [
  { id: 'noise', name: 'Noise', color: '#9ca3af' },
  { id: 'nature', name: 'Nature', color: '#4ade80' },
  { id: 'wildlife', name: 'Wildlife', color: '#a3e635' },
  { id: 'warmth', name: 'Fire & Warmth', color: '#fb923c' },
  { id: 'urban', name: 'Urban', color: '#fbbf24' },
  { id: 'focus', name: 'Focus', color: '#a78bfa' },
  { id: 'ambient', name: 'Ambient', color: '#60a5fa' },
  { id: 'meditation', name: 'Meditation', color: '#e879f9' },
  { id: 'asmr', name: 'ASMR', color: '#f472b6' },
];

/* ═══════════════════════════════════════════════════════════
   FACTORY — every sound procedurally generated
   ═══════════════════════════════════════════════════════════ */

export const SoundFactory = {
  create(ctx: AudioContext, type: string, output: AudioNode): SoundInstance {
    switch (type) {
      case 'white-noise':
        return new ContinuousSound(ctx, output, (c, o) => noiseSource(c, whiteNoiseBuffer(c), o));
      case 'pink-noise':
        return new ContinuousSound(ctx, output, (c, o) => noiseSource(c, pinkNoiseBuffer(c), o));
      case 'brown-noise':
        return new ContinuousSound(ctx, output, (c, o) => noiseSource(c, brownNoiseBuffer(c), o));
      case 'blue-noise':
        return new ContinuousSound(ctx, output, (c, o) => noiseSource(c, blueNoiseBuffer(c), o));
      case 'violet-noise':
        return new ContinuousSound(ctx, output, (c, o) => noiseSource(c, violetNoiseBuffer(c), o));
      case 'gray-noise':
        return new ContinuousSound(ctx, output, (c, o) => noiseSource(c, grayNoiseBuffer(c), o));
      case 'velvet-noise':
        return new ContinuousSound(ctx, output, (c, o) =>
          filteredNoise(c, brownNoiseBuffer(c), o, 'bandpass', 800, 0.4));

      case 'rain':
        return new ContinuousSound(ctx, output, (c, o) =>
          modulatedNoise(c, whiteNoiseBuffer(c), o, 'bandpass', 2500, 0.7, 0.3, 0.25));
      case 'heavy-rain':
        return new ContinuousSound(ctx, output, (c, o) =>
          filteredNoise(c, whiteNoiseBuffer(c), o, 'bandpass', 3500, 0.4));
      case 'gentle-rain':
        return new ContinuousSound(ctx, output, (c, o) =>
          modulatedNoise(c, pinkNoiseBuffer(c), o, 'bandpass', 2000, 0.9, 0.15, 0.15));
      case 'rain-on-window':
        return new HybridSound(
          new ContinuousSound(ctx, output, (c, o) =>
            modulatedNoise(c, pinkNoiseBuffer(c), o, 'bandpass', 3000, 1.2, 0.2, 0.2)),
          new EventSound(ctx, output, (c, o) => {
            const len = c.sampleRate * 0.01;
            const buf = c.createBuffer(1, len, c.sampleRate);
            const d = buf.getChannelData(0);
            for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.3));
            const src = c.createBufferSource(); src.buffer = buf;
            const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 4000 + Math.random() * 3000;
            const g = c.createGain(); g.gain.value = 0.08 + Math.random() * 0.06;
            src.connect(f); f.connect(g); g.connect(o); src.start();
          }, 20, 100)
        );
      case 'rain-on-tent':
        return new HybridSound(
          new ContinuousSound(ctx, output, (c, o) =>
            filteredNoise(c, whiteNoiseBuffer(c), o, 'bandpass', 4500, 0.8)),
          new EventSound(ctx, output, (c, o) => {
            const len = c.sampleRate * 0.008;
            const buf = c.createBuffer(1, len, c.sampleRate);
            const d = buf.getChannelData(0);
            for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.2));
            const src = c.createBufferSource(); src.buffer = buf;
            const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3000 + Math.random() * 4000; f.Q.value = 4;
            const g = c.createGain(); g.gain.value = 0.12 + Math.random() * 0.08;
            src.connect(f); f.connect(g); g.connect(o); src.start();
          }, 15, 80)
        );

      case 'thunder':
        return new HybridSound(
          new ContinuousSound(ctx, output, (c, o) =>
            modulatedNoise(c, whiteNoiseBuffer(c), o, 'bandpass', 2000, 0.5, 0.2, 0.3)),
          new EventSound(ctx, output, (c, o) => {
            const buf = brownNoiseBuffer(c, 1);
            const src = c.createBufferSource(); src.buffer = buf;
            const g = c.createGain();
            const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 150;
            g.gain.setValueAtTime(0.8, c.currentTime);
            g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 2);
            src.connect(f); f.connect(g); g.connect(o);
            src.start(); src.stop(c.currentTime + 2.5);
          }, 6000, 15000)
        );

      case 'ocean':
        return new ContinuousSound(ctx, output, (c, o) =>
          modulatedNoise(c, brownNoiseBuffer(c), o, 'lowpass', 400, 1, 0.08, 0.45));
      case 'beach':
        return new ContinuousSound(ctx, output, (c, o) => {
          const nodes = modulatedNoise(c, brownNoiseBuffer(c), o, 'lowpass', 600, 0.8, 0.06, 0.5);
          const src = c.createBufferSource(); src.buffer = whiteNoiseBuffer(c); src.loop = true;
          const hf = c.createBiquadFilter(); hf.type = 'highpass'; hf.frequency.value = 6000;
          const hg = c.createGain(); hg.gain.value = 0.06;
          src.connect(hf); hf.connect(hg); hg.connect(o); src.start();
          return [...nodes, src, hf, hg];
        });

      case 'wind':
        return new ContinuousSound(ctx, output, (c, o) => {
          const src = c.createBufferSource(); src.buffer = whiteNoiseBuffer(c); src.loop = true;
          const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 500; f.Q.value = 0.8;
          const mod = c.createOscillator(); mod.type = 'sine'; mod.frequency.value = 0.15;
          const modG = c.createGain(); modG.gain.value = 300;
          mod.connect(modG); modG.connect(f.frequency); mod.start();
          src.connect(f); f.connect(o); src.start();
          return [src, f, mod, modG];
        });
      case 'strong-wind':
        return new ContinuousSound(ctx, output, (c, o) => {
          const src = c.createBufferSource(); src.buffer = whiteNoiseBuffer(c); src.loop = true;
          const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 0.5;
          const mod = c.createOscillator(); mod.type = 'sine'; mod.frequency.value = 0.1;
          const modG = c.createGain(); modG.gain.value = 500;
          mod.connect(modG); modG.connect(f.frequency); mod.start();
          src.connect(f); f.connect(o); src.start();
          return [src, f, mod, modG];
        });
      case 'spring-breeze':
        return new ContinuousSound(ctx, output, (c, o) =>
          modulatedNoise(c, pinkNoiseBuffer(c), o, 'bandpass', 350, 0.5, 0.08, 0.35));

      case 'forest':
        return new HybridSound(
          new ContinuousSound(ctx, output, (c, o) =>
            filteredNoise(c, pinkNoiseBuffer(c), o, 'bandpass', 4000, 2)),
          new EventSound(ctx, output, (c, o) => {
            const osc = c.createOscillator(); osc.type = 'sine';
            const g = c.createGain(); const t = c.currentTime;
            osc.frequency.setValueAtTime(2000 + Math.random() * 2000, t);
            osc.frequency.exponentialRampToValueAtTime(3000 + Math.random() * 2000, t + 0.08);
            osc.frequency.exponentialRampToValueAtTime(1500 + Math.random() * 1000, t + 0.18);
            g.gain.setValueAtTime(0, t);
            g.gain.linearRampToValueAtTime(0.12, t + 0.02);
            g.gain.linearRampToValueAtTime(0, t + 0.2);
            osc.connect(g); g.connect(o); osc.start(t); osc.stop(t + 0.25);
          }, 1500, 5000)
        );
      case 'night-forest':
        return new HybridSound(
          new ContinuousSound(ctx, output, (c, o) =>
            filteredNoise(c, brownNoiseBuffer(c), o, 'lowpass', 800, 0.5)),
          new EventSound(ctx, output, (c, o) => {
            const osc = c.createOscillator(); osc.type = 'sine';
            const g = c.createGain(); const t = c.currentTime;
            osc.frequency.value = 3500 + Math.random() * 1500;
            g.gain.setValueAtTime(0, t);
            g.gain.linearRampToValueAtTime(0.06, t + 0.005);
            g.gain.linearRampToValueAtTime(0, t + 0.03);
            osc.connect(g); g.connect(o); osc.start(t); osc.stop(t + 0.05);
          }, 200, 1200)
        );
      case 'rainforest':
        return new HybridSound(
          new ContinuousSound(ctx, output, (c, o) =>
            modulatedNoise(c, pinkNoiseBuffer(c), o, 'bandpass', 3000, 1.5, 0.25, 0.2)),
          new EventSound(ctx, output, (c, o) => {
            const osc = c.createOscillator(); osc.type = 'sine';
            const g = c.createGain(); const t = c.currentTime;
            const base = 1500 + Math.random() * 3000;
            osc.frequency.setValueAtTime(base, t);
            osc.frequency.exponentialRampToValueAtTime(base * 2, t + 0.1);
            osc.frequency.exponentialRampToValueAtTime(base * 0.5, t + 0.25);
            g.gain.setValueAtTime(0, t);
            g.gain.linearRampToValueAtTime(0.1, t + 0.02);
            g.gain.linearRampToValueAtTime(0, t + 0.3);
            osc.connect(g); g.connect(o); osc.start(t); osc.stop(t + 0.35);
          }, 1000, 6000)
        );

      case 'stream':
        return new ContinuousSound(ctx, output, (c, o) =>
          modulatedNoise(c, pinkNoiseBuffer(c), o, 'bandpass', 5000, 0.6, 0.4, 0.2));
      case 'river':
        return new ContinuousSound(ctx, output, (c, o) =>
          modulatedNoise(c, pinkNoiseBuffer(c), o, 'bandpass', 2500, 0.4, 0.15, 0.3));
      case 'waterfall':
        return new ContinuousSound(ctx, output, (c, o) =>
          filteredNoise(c, whiteNoiseBuffer(c), o, 'lowpass', 5000, 0.3));
      case 'swamp':
        return new HybridSound(
          new ContinuousSound(ctx, output, (c, o) =>
            modulatedNoise(c, brownNoiseBuffer(c), o, 'bandpass', 800, 0.6, 0.1, 0.2)),
          new EventSound(ctx, output, (c, o) => {
            const osc = c.createOscillator(); osc.type = 'sine';
            const g = c.createGain(); const t = c.currentTime;
            osc.frequency.setValueAtTime(200 + Math.random() * 300, t);
            osc.frequency.exponentialRampToValueAtTime(80, t + 0.1);
            g.gain.setValueAtTime(0.08, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
            osc.connect(g); g.connect(o); osc.start(t); osc.stop(t + 0.15);
          }, 800, 4000)
        );

      case 'birds':
        return new EventSound(ctx, output, (c, o) => {
          const osc = c.createOscillator(); osc.type = 'sine';
          const g = c.createGain(); const t = c.currentTime;
          const base = 2500 + Math.random() * 2000;
          osc.frequency.setValueAtTime(base, t);
          osc.frequency.exponentialRampToValueAtTime(base * 1.5, t + 0.06);
          osc.frequency.exponentialRampToValueAtTime(base * 0.8, t + 0.12);
          osc.frequency.exponentialRampToValueAtTime(base * 1.3, t + 0.18);
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.08, t + 0.01);
          g.gain.setValueAtTime(0.08, t + 0.15); g.gain.linearRampToValueAtTime(0, t + 0.22);
          osc.connect(g); g.connect(o); osc.start(t); osc.stop(t + 0.25);
        }, 800, 4000);
      case 'morning-birds':
        return new EventSound(ctx, output, (c, o) => {
          const osc = c.createOscillator(); osc.type = 'sine';
          const g = c.createGain(); const t = c.currentTime;
          const base = 3000 + Math.random() * 2500;
          osc.frequency.setValueAtTime(base, t);
          osc.frequency.setValueAtTime(base * 1.2, t + 0.04);
          osc.frequency.setValueAtTime(base * 0.9, t + 0.08);
          osc.frequency.setValueAtTime(base * 1.4, t + 0.12);
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.07, t + 0.01);
          g.gain.linearRampToValueAtTime(0, t + 0.2);
          osc.connect(g); g.connect(o); osc.start(t); osc.stop(t + 0.25);
        }, 500, 2500);
      case 'tropical-birds':
        return new EventSound(ctx, output, (c, o) => {
          const osc = c.createOscillator(); osc.type = 'sine';
          const g = c.createGain(); const t = c.currentTime;
          const base = 1800 + Math.random() * 2500;
          osc.frequency.setValueAtTime(base, t);
          osc.frequency.exponentialRampToValueAtTime(base * 2.5, t + 0.15);
          osc.frequency.exponentialRampToValueAtTime(base, t + 0.3);
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.1, t + 0.02);
          g.gain.linearRampToValueAtTime(0, t + 0.35);
          osc.connect(g); g.connect(o); osc.start(t); osc.stop(t + 0.4);
        }, 1500, 6000);
      case 'owls':
        return new EventSound(ctx, output, (c, o) => {
          const osc = c.createOscillator(); osc.type = 'sine';
          const g = c.createGain(); const t = c.currentTime;
          osc.frequency.setValueAtTime(420, t);
          osc.frequency.exponentialRampToValueAtTime(380, t + 0.3);
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.12, t + 0.03);
          g.gain.setValueAtTime(0.12, t + 0.25); g.gain.linearRampToValueAtTime(0, t + 0.5);
          osc.connect(g); g.connect(o); osc.start(t); osc.stop(t + 0.55);
        }, 3000, 10000);
      case 'crickets':
        return new EventSound(ctx, output, (c, o) => {
          const osc = c.createOscillator(); osc.type = 'sine';
          const g = c.createGain(); const t = c.currentTime;
          osc.frequency.value = 4200 + Math.random() * 800;
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.003);
          g.gain.linearRampToValueAtTime(0, t + 0.02);
          osc.connect(g); g.connect(o); osc.start(t); osc.stop(t + 0.03);
        }, 50, 250);
      case 'cicadas':
        return new ContinuousSound(ctx, output, (c, o) => {
          const osc = c.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = 4500;
          const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 4500; f.Q.value = 8;
          const g = c.createGain(); g.gain.value = 0.12;
          const trem = c.createOscillator(); trem.type = 'sine'; trem.frequency.value = 40;
          const tG = c.createGain(); tG.gain.value = 0.06;
          trem.connect(tG); tG.connect(g.gain);
          osc.connect(f); f.connect(g); g.connect(o); osc.start(); trem.start();
          return [osc, f, g, trem, tG];
        });
      case 'frogs':
        return new EventSound(ctx, output, (c, o) => {
          const osc = c.createOscillator(); osc.type = 'sine';
          const g = c.createGain(); const t = c.currentTime;
          osc.frequency.setValueAtTime(350 + Math.random() * 200, t);
          osc.frequency.exponentialRampToValueAtTime(200, t + 0.08);
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.15, t + 0.01);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
          osc.connect(g); g.connect(o); osc.start(t); osc.stop(t + 0.15);
        }, 500, 3000);
      case 'whale':
        return new EventSound(ctx, output, (c, o) => {
          const osc = c.createOscillator(); osc.type = 'sine';
          const g = c.createGain(); const t = c.currentTime;
          const base = 80 + Math.random() * 120;
          osc.frequency.setValueAtTime(base, t);
          osc.frequency.linearRampToValueAtTime(base * 2.5, t + 1.5);
          osc.frequency.linearRampToValueAtTime(base * 0.8, t + 3);
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.15, t + 0.3);
          g.gain.setValueAtTime(0.15, t + 2); g.gain.linearRampToValueAtTime(0, t + 3.5);
          osc.connect(g); g.connect(o); osc.start(t); osc.stop(t + 4);
        }, 5000, 15000);

      case 'fire':
        return new HybridSound(
          new ContinuousSound(ctx, output, (c, o) =>
            filteredNoise(c, brownNoiseBuffer(c), o, 'lowpass', 600, 0.5)),
          new EventSound(ctx, output, (c, o) => {
            const buf = whiteNoiseBuffer(c, 0.05);
            const src = c.createBufferSource(); src.buffer = buf;
            const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1000 + Math.random() * 3000; f.Q.value = 3;
            const g = c.createGain();
            g.gain.setValueAtTime(0.15, c.currentTime);
            g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.05);
            src.connect(f); f.connect(g); g.connect(o); src.start();
          }, 30, 120)
        );
      case 'campfire':
        return new HybridSound(
          new ContinuousSound(ctx, output, (c, o) =>
            modulatedNoise(c, brownNoiseBuffer(c), o, 'lowpass', 500, 0.6, 0.12, 0.2)),
          new EventSound(ctx, output, (c, o) => {
            const buf = whiteNoiseBuffer(c, 0.08);
            const src = c.createBufferSource(); src.buffer = buf;
            const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 800 + Math.random() * 4000; f.Q.value = 5;
            const g = c.createGain();
            g.gain.setValueAtTime(0.2, c.currentTime);
            g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.08);
            src.connect(f); f.connect(g); g.connect(o); src.start();
          }, 50, 200)
        );
      case 'candle':
        return new ContinuousSound(ctx, output, (c, o) =>
          modulatedNoise(c, brownNoiseBuffer(c), o, 'lowpass', 250, 0.3, 0.5, 0.15));
      case 'furnace':
        return new ContinuousSound(ctx, output, (c, o) =>
          filteredNoise(c, brownNoiseBuffer(c), o, 'lowpass', 200, 0.4));

      case 'cafe':
        return new ContinuousSound(ctx, output, (c, o) => {
          const src = c.createBufferSource(); src.buffer = pinkNoiseBuffer(c); src.loop = true;
          const merge = c.createGain(); merge.gain.value = 0.7;
          [350, 900, 2200].forEach(freq => {
            const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.5;
            const g = c.createGain(); g.gain.value = 0.4;
            src.connect(f); f.connect(g); g.connect(merge);
          });
          merge.connect(o); src.start();
          return [src, merge];
        });
      case 'busy-cafe':
        return new HybridSound(
          new ContinuousSound(ctx, output, (c, o) => {
            const src = c.createBufferSource(); src.buffer = pinkNoiseBuffer(c); src.loop = true;
            const merge = c.createGain(); merge.gain.value = 0.85;
            [300, 600, 1200, 2500].forEach(freq => {
              const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2;
              const g = c.createGain(); g.gain.value = 0.35;
              src.connect(f); f.connect(g); g.connect(merge);
            });
            merge.connect(o); src.start();
            return [src, merge];
          }),
          new EventSound(ctx, output, (c, o) => {
            const osc = c.createOscillator(); osc.type = 'sine';
            const g = c.createGain(); const t = c.currentTime;
            osc.frequency.value = 3000 + Math.random() * 3000;
            g.gain.setValueAtTime(0.04, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
            osc.connect(g); g.connect(o); osc.start(t); osc.stop(t + 0.1);
          }, 2000, 8000)
        );
      case 'restaurant':
        return new ContinuousSound(ctx, output, (c, o) => {
          const src = c.createBufferSource(); src.buffer = pinkNoiseBuffer(c); src.loop = true;
          const merge = c.createGain(); merge.gain.value = 0.65;
          [250, 500, 1000, 1800, 3000].forEach(freq => {
            const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1;
            const g = c.createGain(); g.gain.value = 0.3;
            src.connect(f); f.connect(g); g.connect(merge);
          });
          merge.connect(o); src.start();
          return [src, merge];
        });
      case 'city':
        return new ContinuousSound(ctx, output, (c, o) => {
          const merge = c.createGain(); merge.gain.value = 0.6;
          const s1 = c.createBufferSource(); s1.buffer = brownNoiseBuffer(c); s1.loop = true;
          const f1 = c.createBiquadFilter(); f1.type = 'lowpass'; f1.frequency.value = 300;
          s1.connect(f1); f1.connect(merge); s1.start();
          const s2 = c.createBufferSource(); s2.buffer = pinkNoiseBuffer(c); s2.loop = true;
          const f2 = c.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 1500; f2.Q.value = 0.5;
          const g2 = c.createGain(); g2.gain.value = 0.3;
          s2.connect(f2); f2.connect(g2); g2.connect(merge); s2.start();
          merge.connect(o);
          return [s1, f1, s2, f2, g2, merge];
        });
      case 'city-night':
        return new ContinuousSound(ctx, output, (c, o) => {
          const merge = c.createGain(); merge.gain.value = 0.4;
          const s1 = c.createBufferSource(); s1.buffer = brownNoiseBuffer(c); s1.loop = true;
          const f1 = c.createBiquadFilter(); f1.type = 'lowpass'; f1.frequency.value = 200;
          s1.connect(f1); f1.connect(merge); s1.start();
          merge.connect(o);
          return [s1, f1, merge];
        });
      case 'traffic':
        return new ContinuousSound(ctx, output, (c, o) =>
          modulatedNoise(c, brownNoiseBuffer(c), o, 'lowpass', 350, 0.5, 0.06, 0.3));
      case 'typing':
        return new EventSound(ctx, output, (c, o) => {
          const len = c.sampleRate * 0.025;
          const buf = c.createBuffer(1, len, c.sampleRate);
          const d = buf.getChannelData(0);
          for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.15));
          const src = c.createBufferSource(); src.buffer = buf;
          const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2500 + Math.random() * 2000; f.Q.value = 2;
          const g = c.createGain(); g.gain.value = 0.25 + Math.random() * 0.15;
          src.connect(f); f.connect(g); g.connect(o); src.start();
        }, 60, 180);
      case 'office':
        return new HybridSound(
          new ContinuousSound(ctx, output, (c, o) =>
            filteredNoise(c, pinkNoiseBuffer(c), o, 'lowpass', 800, 0.3)),
          new EventSound(ctx, output, (c, o) => {
            const len = c.sampleRate * 0.015;
            const buf = c.createBuffer(1, len, c.sampleRate);
            const d = buf.getChannelData(0);
            for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.1));
            const src = c.createBufferSource(); src.buffer = buf;
            const g = c.createGain(); g.gain.value = 0.06;
            src.connect(g); g.connect(o); src.start();
          }, 100, 400)
        );
      case 'library':
        return new HybridSound(
          new ContinuousSound(ctx, output, (c, o) =>
            filteredNoise(c, brownNoiseBuffer(c), o, 'lowpass', 200, 0.3)),
          new EventSound(ctx, output, (c, o) => {
            const len = c.sampleRate * 0.04;
            const buf = c.createBuffer(1, len, c.sampleRate);
            const d = buf.getChannelData(0);
            for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.3));
            const src = c.createBufferSource(); src.buffer = buf;
            const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 3000;
            const g = c.createGain(); g.gain.value = 0.04;
            src.connect(f); f.connect(g); g.connect(o); src.start();
          }, 5000, 15000)
        );
      case 'train':
        return new ContinuousSound(ctx, output, (c, o) => {
          const src = c.createBufferSource(); src.buffer = brownNoiseBuffer(c); src.loop = true;
          const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 250;
          const g = c.createGain(); g.gain.value = 0.6;
          const lfo = c.createOscillator(); lfo.type = 'square'; lfo.frequency.value = 1.8;
          const lfoG = c.createGain(); lfoG.gain.value = 0.15;
          lfo.connect(lfoG); lfoG.connect(g.gain);
          src.connect(f); f.connect(g); g.connect(o); src.start(); lfo.start();
          return [src, f, g, lfo, lfoG];
        });
      case 'airplane':
        return new ContinuousSound(ctx, output, (c, o) =>
          filteredNoise(c, pinkNoiseBuffer(c), o, 'lowpass', 400, 0.3));
      case 'subway':
        return new ContinuousSound(ctx, output, (c, o) => {
          const nodes = filteredNoise(c, brownNoiseBuffer(c), o, 'lowpass', 300, 0.5);
          const osc = c.createOscillator(); osc.type = 'sine'; osc.frequency.value = 60;
          const g = c.createGain(); g.gain.value = 0.08;
          osc.connect(g); g.connect(o); osc.start();
          return [...nodes, osc, g];
        });

      case 'binaural-alpha': return makeBinaural(ctx, output, 200, 210);
      case 'binaural-beta': return makeBinaural(ctx, output, 200, 220);
      case 'binaural-theta': return makeBinaural(ctx, output, 200, 206);
      case 'binaural-delta': return makeBinaural(ctx, output, 200, 202);
      case 'binaural-gamma': return makeBinaural(ctx, output, 200, 240);
      case 'iso-alpha': return makeIsochronic(ctx, output, 200, 10);
      case 'iso-theta': return makeIsochronic(ctx, output, 200, 6);
      case 'hz-528':
        return new ContinuousSound(ctx, output, (c, o) => {
          const osc = c.createOscillator(); osc.type = 'sine'; osc.frequency.value = 528;
          const g = c.createGain(); g.gain.value = 0.25;
          osc.connect(g); g.connect(o); osc.start();
          return [osc, g];
        });

      case 'lo-fi':
        return new ContinuousSound(ctx, output, (c, o) => {
          const merge = c.createGain(); merge.gain.value = 0.5;
          const osc = c.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = 110;
          const f1 = c.createBiquadFilter(); f1.type = 'lowpass'; f1.frequency.value = 350; f1.Q.value = 2;
          const g1 = c.createGain(); g1.gain.value = 0.3;
          osc.connect(f1); f1.connect(g1); g1.connect(merge); osc.start();
          const src = c.createBufferSource(); src.buffer = brownNoiseBuffer(c); src.loop = true;
          const f2 = c.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = 300;
          const g2 = c.createGain(); g2.gain.value = 0.4;
          src.connect(f2); f2.connect(g2); g2.connect(merge); src.start();
          const lfo = c.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 0.3;
          const lfoG = c.createGain(); lfoG.gain.value = 100;
          lfo.connect(lfoG); lfoG.connect(f1.frequency); lfo.start();
          merge.connect(o);
          return [osc, f1, g1, src, f2, g2, lfo, lfoG, merge];
        });
      case 'drone': return makeToneDrone(ctx, output, [55, 82.41, 110], 'sine', 200);
      case 'deep-drone': return makeToneDrone(ctx, output, [32.7, 49, 65.4], 'sine', 120);
      case 'space-drone': return makeToneDrone(ctx, output, [55, 73.42, 98, 130.81], 'triangle', 400);
      case 'synth-pad': return makeChordPad(ctx, output, [130.81, 164.81, 196, 261.63], 'sawtooth');
      case 'warm-pad': return makeChordPad(ctx, output, [110, 138.59, 164.81, 220], 'triangle');
      case 'choir-pad':
        return new ContinuousSound(ctx, output, (c, o) => {
          const merge = c.createGain(); merge.gain.value = 0.25;
          const src = c.createBufferSource(); src.buffer = pinkNoiseBuffer(c); src.loop = true;
          const nodes: AudioNodeLike[] = [merge, src];
          [270, 530, 950, 2500, 3500].forEach((freq, i) => {
            const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 8;
            const g = c.createGain(); g.gain.value = 0.3 / (i + 1);
            src.connect(f); f.connect(g); g.connect(merge);
            nodes.push(f, g);
          });
          const mod = c.createOscillator(); mod.type = 'sine'; mod.frequency.value = 0.1;
          const modG = c.createGain(); modG.gain.value = 0.08;
          mod.connect(modG); modG.connect(merge.gain);
          merge.connect(o); src.start(); mod.start();
          nodes.push(mod, modG);
          return nodes;
        });
      case 'organ-drone': return makeToneDrone(ctx, output, [65.41, 130.81, 196, 261.63], 'sine', 500);
      case 'vinyl-crackle':
        return new EventSound(ctx, output, (c, o) => {
          const len = c.sampleRate * 0.003;
          const buf = c.createBuffer(1, len, c.sampleRate);
          const d = buf.getChannelData(0);
          for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.2));
          const src = c.createBufferSource(); src.buffer = buf;
          const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 3000;
          const g = c.createGain(); g.gain.value = 0.04 + Math.random() * 0.04;
          src.connect(f); f.connect(g); g.connect(o); src.start();
        }, 5, 60);

      case 'singing-bowl':
        return new EventSound(ctx, output, (c, o) => {
          const t = c.currentTime;
          const base = 350 + Math.random() * 100;
          const merge = c.createGain(); merge.gain.value = 1; merge.connect(o);
          [1, 2.71, 5.04].forEach(ratio => {
            const osc = c.createOscillator(); osc.type = 'sine'; osc.frequency.value = base * ratio;
            const g = c.createGain();
            g.gain.setValueAtTime(0.1 / ratio, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 4);
            osc.connect(g); g.connect(merge); osc.start(t); osc.stop(t + 4.5);
          });
        }, 4000, 10000);
      case 'tibetan-bowl':
        return new EventSound(ctx, output, (c, o) => {
          const t = c.currentTime;
          const base = 200 + Math.random() * 80;
          const merge = c.createGain(); merge.gain.value = 1; merge.connect(o);
          [1, 3, 5.5, 8].forEach(ratio => {
            const osc = c.createOscillator(); osc.type = 'sine'; osc.frequency.value = base * ratio;
            const g = c.createGain();
            g.gain.setValueAtTime(0.08 / ratio, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 6);
            osc.connect(g); g.connect(merge); osc.start(t); osc.stop(t + 6.5);
          });
        }, 5000, 14000);
      case 'crystal-bowl':
        return new EventSound(ctx, output, (c, o) => {
          const t = c.currentTime;
          const base = 523.25 + Math.random() * 200;
          const osc = c.createOscillator(); osc.type = 'sine'; osc.frequency.value = base;
          const g = c.createGain();
          g.gain.setValueAtTime(0.15, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 8);
          osc.connect(g); g.connect(o); osc.start(t); osc.stop(t + 8.5);
        }, 6000, 16000);
      case 'temple-bell':
        return new EventSound(ctx, output, (c, o) => {
          const t = c.currentTime;
          const merge = c.createGain(); merge.gain.value = 1; merge.connect(o);
          [800, 1200, 1600, 2400].forEach(freq => {
            const osc = c.createOscillator(); osc.type = 'sine'; osc.frequency.value = freq;
            const g = c.createGain();
            g.gain.setValueAtTime(0.08, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 3);
            osc.connect(g); g.connect(merge); osc.start(t); osc.stop(t + 3.5);
          });
        }, 8000, 20000);
      case 'wind-chimes':
        return new EventSound(ctx, output, (c, o) => {
          const t = c.currentTime;
          const freq = [523, 587, 659, 784, 880, 988, 1047][Math.floor(Math.random() * 7)];
          const osc = c.createOscillator(); osc.type = 'sine'; osc.frequency.value = freq;
          const g = c.createGain();
          g.gain.setValueAtTime(0.1, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 2);
          osc.connect(g); g.connect(o); osc.start(t); osc.stop(t + 2.5);
        }, 1000, 5000);
      case 'om-chant':
        return new ContinuousSound(ctx, output, (c, o) => {
          const merge = c.createGain(); merge.gain.value = 0.3;
          const osc = c.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = 110;
          const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500; lp.Q.value = 3;
          osc.connect(lp); lp.connect(merge); osc.start();
          const osc2 = c.createOscillator(); osc2.type = 'sine'; osc2.frequency.value = 330;
          const g2 = c.createGain(); g2.gain.value = 0.1;
          osc2.connect(g2); g2.connect(merge); osc2.start();
          const lfo = c.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 0.05;
          const lG = c.createGain(); lG.gain.value = 0.08;
          lfo.connect(lG); lG.connect(merge.gain);
          merge.connect(o); lfo.start();
          return [osc, lp, osc2, g2, lfo, lG, merge];
        });

      case 'water-drops':
        return new EventSound(ctx, output, (c, o) => {
          const osc = c.createOscillator(); osc.type = 'sine';
          const g = c.createGain(); const t = c.currentTime;
          const freq = 800 + Math.random() * 1500;
          osc.frequency.setValueAtTime(freq, t);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.5, t + 0.08);
          g.gain.setValueAtTime(0.12, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
          osc.connect(g); g.connect(o); osc.start(t); osc.stop(t + 0.15);
        }, 300, 2000);
      case 'clock-tick':
        return new EventSound(ctx, output, (c, o) => {
          const len = c.sampleRate * 0.005;
          const buf = c.createBuffer(1, len, c.sampleRate);
          const d = buf.getChannelData(0);
          for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.1));
          const src = c.createBufferSource(); src.buffer = buf;
          const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2000; f.Q.value = 5;
          const g = c.createGain(); g.gain.value = 0.2;
          src.connect(f); f.connect(g); g.connect(o); src.start();
        }, 990, 1010);
      case 'pencil-writing':
        return new EventSound(ctx, output, (c, o) => {
          const len = c.sampleRate * 0.04;
          const buf = c.createBuffer(1, len, c.sampleRate);
          const d = buf.getChannelData(0);
          for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.5 * Math.exp(-i / (len * 0.5));
          const src = c.createBufferSource(); src.buffer = buf;
          const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 4000 + Math.random() * 2000; f.Q.value = 1;
          const g = c.createGain(); g.gain.value = 0.06;
          src.connect(f); f.connect(g); g.connect(o); src.start();
        }, 40, 150);
      case 'page-turn':
        return new EventSound(ctx, output, (c, o) => {
          const len = c.sampleRate * 0.15;
          const buf = c.createBuffer(1, len, c.sampleRate);
          const d = buf.getChannelData(0);
          for (let i = 0; i < len; i++) {
            const env = Math.sin(Math.PI * i / len);
            d[i] = (Math.random() * 2 - 1) * env * 0.3;
          }
          const src = c.createBufferSource(); src.buffer = buf;
          const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2000;
          const g = c.createGain(); g.gain.value = 0.08;
          src.connect(f); f.connect(g); g.connect(o); src.start();
        }, 8000, 25000);
      case 'heartbeat':
        return new EventSound(ctx, output, (c, o) => {
          const t = c.currentTime;
          const o1 = c.createOscillator(); o1.type = 'sine'; o1.frequency.value = 60;
          const g1 = c.createGain();
          g1.gain.setValueAtTime(0.2, t);
          g1.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
          o1.connect(g1); g1.connect(o); o1.start(t); o1.stop(t + 0.15);
          const o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = 45;
          const g2 = c.createGain();
          g2.gain.setValueAtTime(0.15, t + 0.15);
          g2.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
          o2.connect(g2); g2.connect(o); o2.start(t + 0.15); o2.stop(t + 0.35);
        }, 800, 900);
      case 'breathing':
        return new ContinuousSound(ctx, output, (c, o) => {
          const src = c.createBufferSource(); src.buffer = whiteNoiseBuffer(c); src.loop = true;
          const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 800; f.Q.value = 0.5;
          const g = c.createGain(); g.gain.value = 0;
          const lfo = c.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 0.13;
          const lG = c.createGain(); lG.gain.value = 0.08;
          lfo.connect(lG); lG.connect(g.gain);
          src.connect(f); f.connect(g); g.connect(o); src.start(); lfo.start();
          return [src, f, g, lfo, lG];
        });
      case 'purring':
        return new ContinuousSound(ctx, output, (c, o) => {
          const osc = c.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = 25;
          const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 100; f.Q.value = 2;
          const g = c.createGain(); g.gain.value = 0.2;
          const lfo = c.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 25;
          const lG = c.createGain(); lG.gain.value = 0.1;
          lfo.connect(lG); lG.connect(g.gain);
          osc.connect(f); f.connect(g); g.connect(o); osc.start(); lfo.start();
          return [osc, f, g, lfo, lG];
        });
      case 'fan':
        return new ContinuousSound(ctx, output, (c, o) => {
          const src = c.createBufferSource(); src.buffer = pinkNoiseBuffer(c); src.loop = true;
          const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1200; f.Q.value = 0.3;
          const lfo = c.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 8;
          const lG = c.createGain(); lG.gain.value = 0.04;
          const g = c.createGain(); g.gain.value = 0.4;
          lfo.connect(lG); lG.connect(g.gain);
          src.connect(f); f.connect(g); g.connect(o); src.start(); lfo.start();
          return [src, f, g, lfo, lG];
        });

      default:
        return new ContinuousSound(ctx, output, (c, o) => noiseSource(c, pinkNoiseBuffer(c), o));
    }
  }
};
