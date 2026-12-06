// Ordinary decoded audio files, scheduled on one Web Audio clock.
// No synthesis engine, AudioWorklet, worker, WASM or cross-origin isolation required.
const PRACTICE_BEAT = 60 / 93;
const CUES = [
  ...Array.from({ length: 4 }, (_, i) => `practice-${i}`), 'practice-ending',
  'enter-hop', 'turn-forward', 'turn-back', 'round-complete', 'group-complete',
  ...['red', 'blue'].flatMap(type => Array.from({ length: 4 }, (_, i) => `torch-${type}-${i}`)),
  'charred', 'shove-off',
];

export class RoastWebAudio {
  constructor(bgmUrl) {
    this.bgmUrl = bgmUrl;
    this.audioContext = null;
    this.buffers = new Map();
    this.voices = new Set();
    this.bgmVoice = null;
    this.cuesPromise = null;
    this.musicPromise = null;
    this.ready = false;
    this.lastError = null;
    this.musicVolume = 1;
    this.sfxVolume = 1;
    this.muted = false;
    this.duckResetTimer = null;
  }

  _context() {
    if (this.audioContext && this.audioContext.state !== 'closed') return this.audioContext;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) throw new Error('Web Audio is unavailable');
    const ac = this.audioContext = new AudioCtx({ latencyHint: 'interactive' });
    this.musicGain = ac.createGain();
    this.sfxGain = ac.createGain();
    this.musicFilter = ac.createBiquadFilter();
    this.musicFilter.type = 'lowpass';
    this.musicFilter.frequency.value = Math.min(20000, ac.sampleRate * 0.45);
    this.musicGain.connect(this.musicFilter);
    this.musicFilter.connect(ac.destination);
    this.sfxGain.connect(ac.destination);
    this.setMix();
    return ac;
  }

  async _load(name, url) {
    if (this.buffers.has(name)) return;
    const response = await fetch(url);
    // Capacitor's iOS scheme handler serves media as a non-HTTP URLResponse.
    // WKWebView returns its readable bytes with status 0 instead of HTTP 200.
    const nativeMedia = window.Capacitor?.getPlatform?.() === 'ios' && response.status === 0
      && response.type !== 'opaque' && response.type !== 'opaqueredirect';
    if (!response.ok && !nativeMedia) throw new Error(`HTTP ${response.status} loading ${url}`);
    const data = await response.arrayBuffer();
    if (!data.byteLength) throw new Error(`Empty audio file: ${url}`);
    this.buffers.set(name, await this.audioContext.decodeAudioData(data));
  }

  async preload({ includeMusic = true } = {}) {
    this._context();
    if (!this.cuesPromise) {
      this.cuesPromise = Promise.all(CUES.map(name => this._load(name, `./assets/audio/${name}.wav`)))
        .catch(error => { this.cuesPromise = null; throw error; });
    }
    if (includeMusic && !this.musicPromise) {
      this.musicPromise = this._load('bgm', this.bgmUrl)
        .catch(error => { this.musicPromise = null; throw error; });
    }
    try {
      await Promise.all([this.cuesPromise, includeMusic ? this.musicPromise : null]);
      this.ready = true;
      this.lastError = null;
    } catch (error) {
      this.lastError = error;
      throw error;
    }
  }

  async ensureBooted(options) {
    // Resume before the first await so the actual iOS tap can unlock audio.
    const ac = this._context();
    const unlocking = ac.state === 'running' ? Promise.resolve() : ac.resume();
    await Promise.all([unlocking, this.preload(options)]);
    if (ac.state !== 'running') throw new Error('Tap to enable sound');
    return true;
  }

  prepareAudio() { return this.ensureBooted({ includeMusic: false }); }
  now() { return this.audioContext?.currentTime || 0; }

  _play(name, at = null, { music = false, volume = 1, rate = 1, pan = 0, offset = 0 } = {}) {
    const ac = this.audioContext, buffer = this.buffers.get(name);
    if (!this.ready || !ac || !buffer) return null;
    const scheduledAt = at == null ? ac.currentTime : at;
    // A late scheduler skips the elapsed audio instead of shifting its beat.
    const elapsed = Math.max(0, ac.currentTime - scheduledAt);
    const startOffset = Math.max(0, offset) + elapsed * rate;
    if (startOffset >= buffer.duration) return null;
    const source = ac.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    const gain = ac.createGain();
    gain.gain.value = volume;
    source.connect(gain);
    let panner = null;
    if (pan && ac.createStereoPanner) {
      panner = ac.createStereoPanner();
      panner.pan.value = pan;
      gain.connect(panner);
      panner.connect(music ? this.musicGain : this.sfxGain);
    } else gain.connect(music ? this.musicGain : this.sfxGain);
    const voice = { source, gain, panner, music };
    this.voices.add(voice);
    source.onended = () => {
      this.voices.delete(voice);
      source.disconnect(); gain.disconnect(); panner?.disconnect();
      if (this.bgmVoice === voice) this.bgmVoice = null;
    };
    source.start(Math.max(ac.currentTime, scheduledAt), startOffset);
    return voice;
  }

  _stop(voice) { try { voice.source.stop(); } catch {} }
  async stopAll() {
    clearTimeout(this.duckResetTimer);
    this.duckResetTimer = null;
    for (const voice of this.voices) this._stop(voice);
    this.voices.clear();
    this.bgmVoice = null;
    this._restoreFilter();
  }
  stopBgm() { if (this.bgmVoice) this._stop(this.bgmVoice); this.bgmVoice = null; }
  scheduleBgmStart(at, startSec = 0) {
    this.stopBgm();
    this.bgmVoice = this._play('bgm', at, { music: true, volume: 0.90, offset: startSec });
  }
  schedulePracticeBar(at, beatDur, barIndex) {
    this._play(`practice-${((barIndex % 4) + 4) % 4}`, at, { music: true, rate: PRACTICE_BEAT / beatDur });
  }
  schedulePracticeEndingHit(at) { this._play('practice-ending', at, { music: true }); }
  sfxEnterHop(pan = 0, at = null) { this._play('enter-hop', at, { pan }); }
  sfxExitHop() {}
  sfxPlayerExitHop() {}
  sfxTurn(dir, isPlayer, at = null) {
    this._play(dir >= 0 ? 'turn-forward' : 'turn-back', at,
      { volume: isPlayer ? 1 : 0.75, pan: isPlayer ? 0 : -0.52 });
  }
  sfxTorchSear(noteIdx, species, isPlayer, at = null, flameType = 'red') {
    const index = species === 'salmon' ? noteIdx % 4 : (noteIdx % 2 === 0 ? 0 : 3);
    const blue = flameType === 'blue';
    this._play(`torch-${blue ? 'blue' : 'red'}-${index}`, at,
      { volume: isPlayer ? (blue && at == null ? 0.42 : 0.44) : (blue ? 0.34 : 0.36), pan: isPlayer ? 0.28 : -0.30 });
  }
  sfxRoundComplete(fullGroup = false) { this._play(fullGroup ? 'group-complete' : 'round-complete'); }
  _restoreFilter() {
    if (!this.musicFilter) return;
    const param = this.musicFilter.frequency, now = this.now();
    param.cancelScheduledValues(now);
    param.setValueAtTime(Math.min(20000, this.audioContext.sampleRate * 0.45), now);
  }
  _duck(cutoff) {
    clearTimeout(this.duckResetTimer);
    const param = this.musicFilter.frequency, now = this.now();
    param.cancelScheduledValues(now);
    param.setTargetAtTime(cutoff, now, 0.01);
    param.setTargetAtTime(Math.min(20000, this.audioContext.sampleRate * 0.45), now + 0.18, 0.06);
  }
  sfxCharred() { if (this.ready) { this._play('charred'); this._duck(415); } }
  sfxShoveOff() { if (this.ready) { this._play('shove-off'); this._duck(740); } }
  setMix({ music, sfx, muted } = {}) {
    if (Number.isFinite(music)) this.musicVolume = Math.max(0, Math.min(1, music));
    if (Number.isFinite(sfx)) this.sfxVolume = Math.max(0, Math.min(1, sfx));
    if (typeof muted === 'boolean') this.muted = muted;
    if (this.musicGain) this.musicGain.gain.value = this.muted ? 0 : this.musicVolume;
    if (this.sfxGain) this.sfxGain.gain.value = this.muted ? 0 : this.sfxVolume;
  }
  async suspend() { if (this.audioContext?.state === 'running') await this.audioContext.suspend(); }
  async resume() {
    if (this.audioContext && this.audioContext.state !== 'running') await this.audioContext.resume();
    if (this.audioContext && this.audioContext.state !== 'running') throw new Error('Tap to enable sound');
  }
  getDebugInfo() {
    const bgm = this.buffers.get('bgm');
    return { ready: this.ready, mode: 'web-audio', sampleRate: this.audioContext?.sampleRate || null,
      audioContextState: this.audioContext?.state || null, bgmDuration: bgm?.duration || null,
      bgmChannels: bgm?.numberOfChannels || null, loadedBuffers: this.buffers.size,
      activeVoices: this.voices.size, error: this.lastError ? String(this.lastError) : null };
  }
}
