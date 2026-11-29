import { SuperSonic } from './vendor/supersonic/dist/supersonic.js';

// SynthDefs & Samples loaded locally from node_modules (100% offline-ready)
const SYNTHDEFS = [
  'sonic-pi-stereo_player',
  'sonic-pi-basic_stereo_player',
  'sonic-pi-basic_mono_player',
  'sonic-pi-fx_lpf',
  'sonic-pi-fx_reverb',
  'sonic-pi-sc808_bassdrum',
  'sonic-pi-sc808_snare',
  'sonic-pi-sc808_closed_hihat',
  'sonic-pi-sc808_claves',
  'sonic-pi-sc808_rimshot',
  'sonic-pi-sc808_clap',
  'sonic-pi-kalimba',
  'sonic-pi-pretty_bell',
  'sonic-pi-rhodey',
  'sonic-pi-pnoise',
  'sonic-pi-cnoise',
  'sonic-pi-saw',
];

// Buffer slot allocation inside SuperSonic scsynth
const BUF = {
  BGM: 0,
  KICK: 1,
  SNARE: 2,
  HAT: 3,
  WOOD: 4,
  SNAP: 5,
  SWOOSH: 6,
  POP: 7,
  BLUP: 8,
  PLIP: 9,
  BELL: 10,
};

const SAMPLE_FILES = [
  [BUF.KICK, 'bd_haus.flac'],
  [BUF.SNARE, 'sn_dolf.flac'],
  [BUF.HAT, 'hat_tap.flac'],
  [BUF.WOOD, 'elec_wood.flac'],
  [BUF.SNAP, 'perc_snap2.flac'],
  [BUF.SWOOSH, 'perc_swoosh.flac'],
  [BUF.POP, 'elec_pop.flac'],
  [BUF.BLUP, 'elec_blup.flac'],
  [BUF.PLIP, 'elec_plip.flac'],
  [BUF.BELL, 'perc_bell.flac'],
];

// scsynth Group & Bus topology
const GRP_BGM_SRC = 100;
const GRP_BGM_FX  = 101;
const GRP_SFX_SRC = 102;
const GRP_SFX_FX  = 103;
const BUS_BGM = 20;
const BUS_SFX = 22;
const NODE_BGM_LPF = 2001;
const NODE_SFX_REV = 2002;

export class RoastSuperSonicAudio {
  constructor(bgmUrl) {
    this.bgmUrl = bgmUrl;
    this.sonic = null;
    this.bootPromise = null;
    this.ready = false;
    this.mode = 'uninitialized';
    this.sampleChannels = new Map();
    this.bgmInfo = null;
    this.bgmNodeId = null;
    this.bgmArrayBufferPromise = null;
    this.duckResetTimer = null;
    this.lastError = null;
    this.directBuffers = null;

    // Pre-fetch MP3 bytes immediately in background
    this.bgmArrayBufferPromise = fetch(this.bgmUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} loading ${this.bgmUrl}`);
        return res.arrayBuffer();
      })
      .catch((err) => {
        this.lastError = err;
        throw err;
      });
  }

  async ensureBooted() {
    if (this.ready && this.sonic && this.sonic.isRunning()) {
      if (this.sonic.audioContext && this.sonic.audioContext.state === 'suspended') {
        await this.sonic.resume();
      }
      return true;
    }
    if (this.bootPromise) {
      return this.bootPromise;
    }

    this.bootPromise = (async () => {
      const sonic = new SuperSonic({
        baseURL: './vendor/supersonic/dist/',
        coreBaseURL: './vendor/supersonic/core/',
        synthdefBaseURL: './vendor/supersonic/synthdefs/',
        sampleBaseURL: './vendor/supersonic/samples/',
        bufferPoolSize: 80 * 1024 * 1024, // 80 MB upfront so 126s stereo MP3 fits with zero growth hiccup
        pageLifecycle: { hidden: 'suspend', pagehide: 'shutdown' },
      });
      this.sonic = sonic;

      sonic.on('error', (err) => {
        this.lastError = err;
        console.error('[SuperSonic error]', err);
      });

      sonic.on('setup', async () => {
        await sonic.loadSynthDefs(SYNTHDEFS);

        // Node graph:
        //   Root (0) -> [100 BGM src] -> [101 BGM LPF FX] -> [102 SFX src] -> [103 SFX Reverb FX]
        sonic.send('/g_new', GRP_BGM_SRC, 1, 0);
        sonic.send('/g_new', GRP_BGM_FX,  1, 0);
        sonic.send('/g_new', GRP_SFX_SRC, 1, 0);
        sonic.send('/g_new', GRP_SFX_FX,  1, 0);

        sonic.send(
          '/s_new', 'sonic-pi-fx_lpf', NODE_BGM_LPF, 0, GRP_BGM_FX,
          'in_bus', BUS_BGM, 'out_bus', 0,
          'cutoff', 130, 'cutoff_slide', 0.04,
          'mix', 1, 'amp', 1
        );

        sonic.send(
          '/s_new', 'sonic-pi-fx_reverb', NODE_SFX_REV, 0, GRP_SFX_FX,
          'in_bus', BUS_SFX, 'out_bus', 0,
          'mix', 0.14, 'room', 0.30, 'damp', 0.65, 'amp', 1
        );

        await sonic.sync();
      });

      await sonic.init();
      this.mode = sonic.mode;
      this._buildDirectFeedbackBuffers();

      const mp3Bytes = await this.bgmArrayBufferPromise;
      const sampleLoads = SAMPLE_FILES.map(([slot, file]) =>
        sonic.loadSample(slot, file).then((info) => {
          this.sampleChannels.set(slot, info.numChannels || 1);
          return info;
        })
      );
      const bgmLoad = sonic.loadSample(BUF.BGM, mp3Bytes).then((info) => {
        this.bgmInfo = info;
        this.sampleChannels.set(BUF.BGM, info.numChannels || 2);
        return info;
      });

      await Promise.all([...sampleLoads, bgmLoad]);
      await sonic.sync();

      const tWait = performance.now();
      while (sonic.clock && sonic.clock.now() === 0 && performance.now() - tWait < 500) {
        await new Promise((r) => setTimeout(r, 10));
      }

      this.ready = true;
      return true;
    })().catch((err) => {
      this.lastError = err;
      this.bootPromise = null;
      throw err;
    });

    return this.bootPromise;
  }

  nowNtp() {
    if (!this.sonic || !this.sonic.clock) return 0;
    const t = this.sonic.clock.now();
    return t > 0 ? t : SuperSonic.osc.ntpNow();
  }

  _playerDef(bufSlot) {
    const ch = this.sampleChannels.get(bufSlot) || 1;
    return ch >= 2 ? 'sonic-pi-basic_stereo_player' : 'sonic-pi-basic_mono_player';
  }

  _sendAt(ntpTime, msg) {
    if (!this.ready || !this.sonic) return;
    if (ntpTime != null && ntpTime > 0) {
      const bytes = SuperSonic.osc.encodeSingleBundle(ntpTime, msg[0], msg.slice(1));
      this.sonic.sendOSC(bytes);
    } else {
      this.sonic.send(msg[0], ...msg.slice(1));
    }
  }

  _sendBundleAt(ntpTime, messages) {
    if (!this.ready || !this.sonic || !messages.length) return;
    const bytes = SuperSonic.osc.encodeBundle(ntpTime, messages);
    this.sonic.sendOSC(bytes);
  }

  async stopAll() {
    if (!this.ready || !this.sonic) return;
    if (this.duckResetTimer) {
      clearTimeout(this.duckResetTimer);
      this.duckResetTimer = null;
    }
    this.bgmNodeId = null;
    this.sonic.send('/g_freeAll', GRP_BGM_SRC);
    this.sonic.send('/g_freeAll', GRP_SFX_SRC);
    this.sonic.send('/n_set', NODE_BGM_LPF, 'cutoff_slide', 0.05, 'cutoff', 130);
    await this.sonic.purge();
  }

  /**
   * Schedule Kitchen Party-90bpm.mp3 (Buffer 0) at exact audio-thread NTP time.
   * Includes a gentle 25ms attack so the handoff from Part 1 is silky smooth.
   */
  scheduleBgmStart(atNtp, startSec = 0) {
    if (!this.ready || !this.sonic) return;
    if (this.bgmNodeId !== null) {
      this.sonic.send('/n_free', this.bgmNodeId);
    }
    const dur = (this.bgmInfo && this.bgmInfo.duration) || 126.32;
    const startFrac = Math.max(0, Math.min(0.995, startSec / dur));
    const id = this.sonic.nextNodeId();
    this.bgmNodeId = id;
    const msg = [
      '/s_new', 'sonic-pi-stereo_player', id, 0, GRP_BGM_SRC,
      'buf', BUF.BGM,
      'amp', 0.84,
      'attack', 0.005,
      'rate', 1,
      'start', startFrac,
      'finish', 1,
      'out_bus', BUS_BGM,
    ];
    this._sendAt(atNtp, msg);
  }

  stopBgm() {
    if (!this.ready || !this.sonic) return;
    if (this.bgmNodeId !== null) {
      this.sonic.send('/n_free', this.bgmNodeId);
      this.bgmNodeId = null;
    }
    this.sonic.send('/g_freeAll', GRP_BGM_SRC);
  }

  /**
   * Schedule one complete bar (4 beats) of Part 1's steady 92.8 BPM kitchen drum
   * & woodblock practice groove directly into SuperSonic's AudioWorklet scheduler.
   */
  schedulePracticeBar(barStartNtp, beatDur, barIndex) {
    if (!this.ready || !this.sonic) return;

    const kickDef = this._playerDef(BUF.KICK);
    const snareDef = this._playerDef(BUF.SNARE);
    const hatDef = this._playerDef(BUF.HAT);
    const woodDef = this._playerDef(BUF.WOOD);

    // Warm relaxed kitchen Rhodes chord on Beat 1 (Cmaj7 -> Am7 -> Fmaj7 -> G7)
    const chords = [
      [60, 64, 67, 71],
      [57, 60, 64, 67],
      [53, 57, 60, 64],
      [55, 59, 62, 65],
    ];
    const chord = chords[barIndex % chords.length];

    // Beat 1: Kick + bright woodblock downbeat + warm Rhodes stab
    const b0Msgs = [
      ['/s_new', kickDef, -1, 0, GRP_SFX_SRC, 'buf', BUF.KICK, 'amp', 0.44, 'out_bus', BUS_SFX],
      ['/s_new', 'sonic-pi-sc808_claves', -1, 0, GRP_SFX_SRC, 'note', 102, 'amp', 0.26, 'decay', 0.08, 'out_bus', BUS_SFX],
      ['/s_new', woodDef, -1, 0, GRP_SFX_SRC, 'buf', BUF.WOOD, 'amp', 0.22, 'rate', 1.20, 'out_bus', BUS_SFX],
    ];
    for (let i = 0; i < chord.length; i++) {
      b0Msgs.push([
        '/s_new', 'sonic-pi-rhodey', -1, 0, GRP_SFX_SRC,
        'note', chord[i], 'amp', 0.08, 'decay', 0.50, 'release', 0.35, 'vel', 0.52,
        'pan', (i - 1.5) * 0.14, 'out_bus', BUS_SFX,
      ]);
    }
    this._sendBundleAt(barStartNtp, b0Msgs);

    // Beat 1.5: Light relaxed shaker hat
    this._sendAt(barStartNtp + 0.5 * beatDur, [
      '/s_new', hatDef, -1, 0, GRP_SFX_SRC, 'buf', BUF.HAT, 'amp', 0.13, 'rate', 1.12, 'pan', 0.16, 'out_bus', BUS_SFX,
    ]);

    // Beat 2: Tight kitchen snare + woodblock
    this._sendBundleAt(barStartNtp + 1.0 * beatDur, [
      ['/s_new', snareDef, -1, 0, GRP_SFX_SRC, 'buf', BUF.SNARE, 'amp', 0.32, 'rate', 1.06, 'out_bus', BUS_SFX],
      ['/s_new', 'sonic-pi-sc808_claves', -1, 0, GRP_SFX_SRC, 'note', 95, 'amp', 0.19, 'decay', 0.07, 'out_bus', BUS_SFX],
    ]);

    // Beat 2.5: Light relaxed hat
    this._sendAt(barStartNtp + 1.5 * beatDur, [
      '/s_new', hatDef, -1, 0, GRP_SFX_SRC, 'buf', BUF.HAT, 'amp', 0.14, 'rate', 1.04, 'pan', -0.16, 'out_bus', BUS_SFX,
    ]);

    // Beat 3: Kick + woodblock
    this._sendBundleAt(barStartNtp + 2.0 * beatDur, [
      ['/s_new', kickDef, -1, 0, GRP_SFX_SRC, 'buf', BUF.KICK, 'amp', 0.40, 'out_bus', BUS_SFX],
      ['/s_new', 'sonic-pi-sc808_claves', -1, 0, GRP_SFX_SRC, 'note', 97, 'amp', 0.21, 'decay', 0.07, 'out_bus', BUS_SFX],
    ]);

    // Beat 3.5: Light relaxed hat
    this._sendAt(barStartNtp + 2.5 * beatDur, [
      '/s_new', hatDef, -1, 0, GRP_SFX_SRC, 'buf', BUF.HAT, 'amp', 0.13, 'rate', 1.16, 'pan', 0.16, 'out_bus', BUS_SFX,
    ]);

    // Beat 4: Steady snare + woodblock
    this._sendBundleAt(barStartNtp + 3.0 * beatDur, [
      ['/s_new', snareDef, -1, 0, GRP_SFX_SRC, 'buf', BUF.SNARE, 'amp', 0.32, 'rate', 1.06, 'out_bus', BUS_SFX],
      ['/s_new', 'sonic-pi-sc808_claves', -1, 0, GRP_SFX_SRC, 'note', 95, 'amp', 0.19, 'decay', 0.07, 'out_bus', BUS_SFX],
    ]);
  }

  /**
   * Clean, calm single-beat ending cadence for Part 1 (no rush, no overlap with Part 2 BGM!).
   * Resolves Part 1 gently on Beat 1 of the final bar, leaving clean silence before Kitchen Party-90bpm.mp3 begins.
   */
  schedulePracticeEndingHit(atNtp) {
    if (!this.ready || !this.sonic) return;
    const kickDef = this._playerDef(BUF.KICK);
    const msgs = [
      ['/s_new', kickDef, -1, 0, GRP_SFX_SRC, 'buf', BUF.KICK, 'amp', 0.42, 'out_bus', BUS_SFX],
      ['/s_new', 'sonic-pi-sc808_claves', -1, 0, GRP_SFX_SRC, 'note', 102, 'amp', 0.22, 'decay', 0.08, 'out_bus', BUS_SFX],
    ];
    [60, 64, 67, 72].forEach((n, i) => {
      msgs.push([
        '/s_new', 'sonic-pi-rhodey', -1, 0, GRP_SFX_SRC,
        'note', n, 'amp', 0.09, 'decay', 0.55, 'release', 0.45, 'vel', 0.55,
        'pan', (i - 1.5) * 0.15, 'out_bus', BUS_SFX,
      ]);
    });
    this._sendBundleAt(atNtp, msgs);
  }

  /**
   * Crisp, tight ON-BEAT "Hop On" cue (Beat 0 of each fish — hands off!).
   * Short snappy pop (~110ms) so its rhythmic feel matches a roast beat 1:1.
   */
  sfxEnterHop(pan = 0, atNtp = null) {
    if (!this.ready || !this.sonic) return;
    const popDef = this._playerDef(BUF.POP);
    const msgs = [
      ['/s_new', popDef, -1, 0, GRP_SFX_SRC, 'buf', BUF.POP, 'amp', 0.34, 'rate', 1.25, 'pan', pan, 'out_bus', BUS_SFX],
      [
        '/s_new', 'sonic-pi-kalimba', -1, 0, GRP_SFX_SRC,
        'note', 67, 'amp', 0.24, 'attack', 0.002, 'sustain', 0.01, 'release', 0.10,
        'clickiness', 0.16, 'pan', pan, 'out_bus', BUS_SFX,
      ],
    ];
    if (atNtp != null && atNtp > 0) {
      this._sendBundleAt(atNtp, msgs);
    } else {
      for (const m of msgs) this.sonic.send(m[0], ...m.slice(1));
    }
  }

  /**
   * Crisp, tight ON-BEAT "Hop Off" cue (Final beat of each fish — hands off!).
   * Fast playback rate keeps the tail snappy (~180ms) matching the crisp quarter-note feel.
   */
  sfxExitHop(pan = 0, atNtp = null) {
    if (!this.ready || !this.sonic) return;
    const blupDef = this._playerDef(BUF.BLUP);
    const msgs = [
      ['/s_new', blupDef, -1, 0, GRP_SFX_SRC, 'buf', BUF.BLUP, 'amp', 0.30, 'rate', 1.55, 'pan', pan, 'out_bus', BUS_SFX],
      [
        '/s_new', 'sonic-pi-kalimba', -1, 0, GRP_SFX_SRC,
        'note', 60, 'amp', 0.20, 'attack', 0.002, 'sustain', 0.01, 'release', 0.10,
        'clickiness', 0.10, 'pan', pan, 'out_bus', BUS_SFX,
      ],
    ];
    if (atNtp != null && atNtp > 0) {
      this._sendBundleAt(atNtp, msgs);
    } else {
      for (const m of msgs) this.sonic.send(m[0], ...m.slice(1));
    }
  }

  /** Ultra-subtle spin cue between roast beats (kept quiet so only quarter-note actions stand out). */
  sfxTurn(dir, isPlayer, atNtp = null) {
    const def = this._playerDef(BUF.PLIP);
    const pan = isPlayer ? 0.26 : -0.26;
    const rate = dir >= 0 ? 1.18 : 0.96;
    this._sendAt(atNtp, [
      '/s_new', def, -1, 0, GRP_SFX_SRC,
      'buf', BUF.PLIP, 'amp', isPlayer ? 0.08 : 0.06, 'rate', rate, 'pan', pan, 'out_bus', BUS_SFX,
    ]);
  }

  /**
   * Pre-synthesize crisp zero-attack (<2ms peak) stereo AudioBuffers on the live
   * AudioContext so player keypresses trigger immediate auditory feedback directly
   * on ac.destination without OSC queue, AudioWorklet hop, or slow sample ramps.
   */
  _buildDirectFeedbackBuffers() {
    const ac = this.sonic && this.sonic.audioContext;
    if (!ac) return;
    const sr = ac.sampleRate || 48000;
    const pan = 0.28;
    const gainL = Math.cos(((pan + 1) * Math.PI) / 4);
    const gainR = Math.sin(((pan + 1) * Math.PI) / 4);

    // Deterministic fast PRNG for smooth crisp torch sizzle texture
    let seed = 0x51a7f319;
    const nextNoise = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return (seed / 0x80000000) - 1;
    };

    const makeSearBuf = (midiNote) => {
      const dur = 0.24;
      const len = Math.round(sr * dur);
      const buf = ac.createBuffer(2, len, sr);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      const f0 = 440 * Math.pow(2, (midiNote - 69) / 12);
      const fOct = f0 * 2;
      let lpNoise = 0;
      let hpPrev = 0;
      let hpOut = 0;
      const aLp = 1 - Math.exp((-2 * Math.PI * 3600) / sr);
      const aHp = Math.exp((-2 * Math.PI * 1400) / sr);

      for (let i = 0; i < len; i++) {
        const t = i / sr;
        // 1.5ms ultra-fast clickless rise
        const rise = t < 0.0015 ? t / 0.0015 : 1;

        // Layer A: Crisp torch ignition transient + grill sizzle (peaks at ~1.5ms!)
        const rawN = nextNoise();
        lpNoise += aLp * (rawN - lpNoise);
        hpOut = aHp * (hpOut + lpNoise - hpPrev);
        hpPrev = lpNoise;
        const popEnv = rise * Math.exp(-t / 0.018);
        const sizzleEnv = rise * Math.exp(-t / 0.075);
        const fire = hpOut * (0.34 * popEnv + 0.16 * sizzleEnv) + lpNoise * 0.14 * popEnv;

        // Layer B: Punchy pentatonic kalimba pluck + bright octave chime
        const toneEnv = rise * Math.exp(-t / 0.095);
        const clickEnv = rise * Math.exp(-t / 0.014);
        const bellEnv = rise * Math.exp(-t / 0.14);
        const body =
          Math.sin(2 * Math.PI * f0 * t) * 0.42 * toneEnv +
          Math.sin(2 * Math.PI * f0 * 2 * t) * 0.14 * Math.exp(-t / 0.045) * rise +
          Math.sin(2 * Math.PI * f0 * 3 * t) * 0.06 * clickEnv +
          Math.sin(2 * Math.PI * fOct * t) * 0.12 * bellEnv;

        const sample = Math.tanh((fire + body) * 1.12) * 0.68;
        L[i] = sample * gainL;
        R[i] = sample * gainR;
      }
      return buf;
    };

    const makeCharBuf = () => {
      const dur = 0.24;
      const len = Math.round(sr * dur);
      const buf = ac.createBuffer(2, len, sr);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      let phase = 0;
      let lp = 0;
      const aLp = 1 - Math.exp((-2 * Math.PI * 1600) / sr);
      for (let i = 0; i < len; i++) {
        const t = i / sr;
        const rise = t < 0.002 ? t / 0.002 : 1;
        const freq = 108 * Math.pow(0.54, Math.min(1, t / 0.16));
        phase = (phase + freq / sr) % 1;
        const saw = (phase * 2 - 1) * 0.32 * rise * Math.exp(-t / 0.11);
        lp += aLp * (nextNoise() - lp);
        const hiss = lp * 0.24 * rise * Math.exp(-t / 0.085);
        const sample = Math.tanh((saw + hiss) * 1.2) * 0.62;
        L[i] = sample * gainL;
        R[i] = sample * gainR;
      }
      return buf;
    };

    const searByMidi = new Map();
    for (const n of [72, 74, 76, 79]) {
      searByMidi.set(n, makeSearBuf(n));
    }
    this.directBuffers = {
      searByMidi,
      char: makeCharBuf(),
    };
  }

  _playDirectBuffer(buf) {
    const ac = this.sonic && this.sonic.audioContext;
    if (!ac || !buf) return false;
    try {
      const src = ac.createBufferSource();
      src.buffer = buf;
      src.connect(ac.destination);
      src.start(0);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Rich SuperSonic ON-BEAT torch blast + grill sizzle + musical pentatonic chime.
   * For live player hits (isPlayer && atNtp == null), fires direct zero-attack Web Audio
   * immediately on ac.destination to eliminate OSC/Worklet/sample-ramp feedback lag.
   */
  sfxTorchSear(noteIdx, species, isPlayer, atNtp = null) {
    if (!this.ready || !this.sonic) return;
    const scale = species === 'salmon'
      ? [72, 74, 76, 79] // C5, D5, E5, G5
      : [72, 79];        // C5, G5
    const midiNote = scale[noteIdx % scale.length];

    if (isPlayer && atNtp == null && this.directBuffers) {
      const buf = this.directBuffers.searByMidi.get(midiNote);
      if (this._playDirectBuffer(buf)) {
        return;
      }
    }

    const pan = isPlayer ? 0.30 : -0.30;
    const swooshDef = this._playerDef(BUF.SWOOSH);

    const msgs = [
      [
        '/s_new', swooshDef, -1, 0, GRP_SFX_SRC,
        'buf', BUF.SWOOSH,
        'amp', isPlayer ? 0.26 : 0.16,
        'rate', isPlayer ? 2.35 : 2.15,
        'pan', pan,
        'out_bus', BUS_SFX,
      ],
      [
        '/s_new', 'sonic-pi-cnoise', -1, 0, GRP_SFX_SRC,
        'amp', isPlayer ? 0.18 : 0.13,
        'attack', 0.001, 'sustain', 0.015, 'release', 0.11,
        'cutoff', isPlayer ? 118 : 110, 'res', 0.32,
        'pan', pan, 'out_bus', BUS_SFX,
      ],
      [
        '/s_new', 'sonic-pi-kalimba', -1, 0, GRP_SFX_SRC,
        'note', midiNote,
        'amp', isPlayer ? 0.56 : 0.44,
        'attack', 0.001, 'sustain', 0.03, 'release', 0.22,
        'clickiness', isPlayer ? 0.24 : 0.18,
        'pan', pan, 'out_bus', BUS_SFX,
      ],
    ];

    if (isPlayer) {
      msgs.push([
        '/s_new', 'sonic-pi-pretty_bell', -1, 0, GRP_SFX_SRC,
        'note', midiNote + 12,
        'amp', 0.16,
        'attack', 0.001, 'sustain', 0.01, 'release', 0.20,
        'pan', pan, 'out_bus', BUS_SFX,
      ]);
    }

    if (atNtp != null && atNtp > 0) {
      this._sendBundleAt(atNtp, msgs);
    } else {
      for (const m of msgs) this.sonic.send(m[0], ...m.slice(1));
    }
  }

  /** Joyful sparkling flourish when the player finishes a fish or full combo cleanly. */
  sfxRoundComplete(isFullGroup = false) {
    if (!this.ready || !this.sonic) return;
    const base = this.nowNtp() + 0.02;
    const notes = isFullGroup ? [76, 79, 84, 88] : [76, 79, 84];
    notes.forEach((n, idx) => {
      this._sendAt(base + idx * 0.055, [
        '/s_new', 'sonic-pi-pretty_bell', -1, 0, GRP_SFX_SRC,
        'note', n, 'amp', isFullGroup ? 0.22 : 0.16,
        'attack', 0.002, 'sustain', 0.02, 'release', 0.28,
        'pan', 0.25, 'out_bus', BUS_SFX,
      ]);
    });
    if (isFullGroup) {
      const bellDef = this._playerDef(BUF.BELL);
      this._sendAt(base + 0.08, [
        '/s_new', bellDef, -1, 0, GRP_SFX_SRC,
        'buf', BUF.BELL, 'amp', 0.22, 'rate', 1.25, 'pan', 0.25, 'out_bus', BUS_SFX,
      ]);
    }
  }

  /** Comical scorched buzz + real-time SuperCollider BGM lowpass filter duck. */
  sfxCharred() {
    if (!this.ready || !this.sonic) return;
    const playedDirect = this.directBuffers && this._playDirectBuffer(this.directBuffers.char);
    if (!playedDirect) {
      const buzzId = this.sonic.nextNodeId();
      this.sonic.send(
        '/s_new', 'sonic-pi-saw', buzzId, 0, GRP_SFX_SRC,
        'note', 44, 'note_slide', 0.16,
        'amp', 0.24, 'attack', 0.002, 'sustain', 0.05, 'release', 0.18,
        'cutoff', 66, 'pan', 0.30, 'out_bus', BUS_SFX
      );
      this.sonic.send('/n_set', buzzId, 'note', 33);

      this.sonic.send(
        '/s_new', 'sonic-pi-pnoise', -1, 0, GRP_SFX_SRC,
        'amp', 0.28, 'attack', 0.002, 'sustain', 0.04, 'release', 0.16,
        'cutoff', 74, 'res', 0.55, 'pan', 0.30, 'out_bus', BUS_SFX
      );
    }

    this.sonic.send('/n_set', NODE_BGM_LPF, 'cutoff_slide', 0.02, 'cutoff', 68);
    if (this.duckResetTimer) clearTimeout(this.duckResetTimer);
    this.duckResetTimer = setTimeout(() => {
      if (this.ready && this.sonic) {
        this.sonic.send('/n_set', NODE_BGM_LPF, 'cutoff_slide', 0.18, 'cutoff', 130);
      }
      this.duckResetTimer = null;
    }, 180);
  }

  async suspend() {
    if (this.ready && this.sonic) {
      await this.sonic.suspend();
    }
  }

  async resume() {
    if (this.ready && this.sonic) {
      await this.sonic.recover();
    }
  }

  getDebugInfo() {
    if (!this.sonic) {
      return { ready: false, mode: this.mode, error: this.lastError ? String(this.lastError) : null };
    }
    const metrics = this.ready ? this.sonic.getMetrics() : null;
    return {
      ready: this.ready,
      mode: this.sonic.mode,
      sampleRate: this.sonic.audioContext ? this.sonic.audioContext.sampleRate : null,
      audioContextState: this.sonic.audioContext ? this.sonic.audioContext.state : null,
      bgmDuration: this.bgmInfo ? this.bgmInfo.duration : null,
      bgmChannels: this.bgmInfo ? this.bgmInfo.numChannels : null,
      loadedSynthDefs: this.sonic.loadedSynthDefs ? this.sonic.loadedSynthDefs.size : 0,
      loadedBuffers: this.ready ? this.sonic.getLoadedBuffers().length : 0,
      clockNtp: this.nowNtp(),
      metrics: metrics ? {
        engineProcessCount: metrics.engineProcessCount,
        engineMessagesProcessed: metrics.engineMessagesProcessed,
        engineWasmErrors: metrics.engineWasmErrors,
        engineSchedulerLates: metrics.engineSchedulerLates,
        engineMessagesDropped: metrics.engineMessagesDropped,
      } : null,
      error: this.lastError ? String(this.lastError) : null,
    };
  }
}
