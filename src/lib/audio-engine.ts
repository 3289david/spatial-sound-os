// Web Audio API engine — singleton, client-side only

import { SoundFactory, type SoundInstance } from './sounds';

export interface LayerInfo {
  sound: SoundInstance;
  gain: GainNode;
  panner: StereoPannerNode;
}

class AudioEngine {
  ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  analyser: AnalyserNode | null = null;
  private layers = new Map<string, LayerInfo>();
  private _initialized = false;

  init() {
    if (this._initialized) return;
    this.ctx = new AudioContext();
    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -24;
    this.compressor.knee.value = 30;
    this.compressor.ratio.value = 12;
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.8;
    this.master.connect(this.compressor);
    this.compressor.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
    this._initialized = true;
  }

  ensureCtx() {
    if (!this._initialized) this.init();
    if (this.ctx?.state === 'suspended') this.ctx.resume();
  }

  addLayer(id: string): LayerInfo | null {
    this.ensureCtx();
    if (!this.ctx || !this.master) return null;
    if (this.layers.has(id)) return this.layers.get(id)!;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.7;
    const panner = this.ctx.createStereoPanner();
    panner.pan.value = 0;
    const sound = SoundFactory.create(this.ctx, id, gain);
    gain.connect(panner);
    panner.connect(this.master);
    sound.start();

    const layer: LayerInfo = { sound, gain, panner };
    this.layers.set(id, layer);
    return layer;
  }

  removeLayer(id: string) {
    const layer = this.layers.get(id);
    if (!layer) return;
    layer.sound.stop();
    layer.gain.disconnect();
    layer.panner.disconnect();
    this.layers.delete(id);
  }

  setLayerVolume(id: string, vol: number) {
    const layer = this.layers.get(id);
    if (layer) layer.gain.gain.value = vol;
  }

  setLayerPan(id: string, pan: number) {
    const layer = this.layers.get(id);
    if (layer) layer.panner.pan.value = pan;
  }

  setMasterVolume(vol: number) {
    if (this.master) this.master.gain.value = vol;
  }

  stopAll() {
    for (const [id] of this.layers) {
      this.removeLayer(id);
    }
  }

  getFrequencyData(): Uint8Array | null {
    if (!this.analyser) return null;
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    return data;
  }

  getWaveformData(): Uint8Array | null {
    if (!this.analyser) return null;
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteTimeDomainData(data);
    return data;
  }

  get isInitialized() { return this._initialized; }
  get activeLayers() { return this.layers; }
  get activeCount() { return this.layers.size; }
}

// Singleton
export const audioEngine = new AudioEngine();
