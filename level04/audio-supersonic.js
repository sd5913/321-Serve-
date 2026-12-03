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
  LIGHTER_0: 11,
  LIGHTER_1: 12,
  LIGHTER_2: 13,
  LIGHTER_3: 14,
  BLUE_LIGHTER_0: 15,
  BLUE_LIGHTER_1: 16,
  BLUE_LIGHTER_2: 17,
  BLUE_LIGHTER_3: 18,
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
    this.directSfxGain = null;
    this.musicVolume = 1;
    this.sfxVolume = 1;
    this.muted = false;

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
        ...(window.RoastFileRuntime ? {
          workletUrl: window.RoastFileRuntime.workletURL,
          wasmBytes: window.RoastFileRuntime.wasmBytes,
        } : {}),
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
          'mix', 1, 'amp', this.muted ? 0 : this.musicVolume
        );

        sonic.send(
          '/s_new', 'sonic-pi-fx_reverb', NODE_SFX_REV, 0, GRP_SFX_FX,
          'in_bus', BUS_SFX, 'out_bus', 0,
          'mix', 0.14, 'room', 0.30, 'damp', 0.65, 'amp', this.muted ? 0 : this.sfxVolume
        );

        await sonic.sync();
      });

      await sonic.init();
      this.mode = sonic.mode;
      const ac = sonic.audioContext;
      if (ac) {
        this.directSfxGain = ac.createGain();
        this.directSfxGain.gain.value = this.muted ? 0 : this.sfxVolume;
        this.directSfxGain.connect(ac.destination);
      }
      const synthWavs = this._buildDirectFeedbackBuffers() || [];

      const mp3Bytes = await this.bgmArrayBufferPromise;
      const sampleLoads = SAMPLE_FILES.map(([slot, file]) =>
        sonic.loadSample(slot, file).then((info) => {
          this.sampleChannels.set(slot, info.numChannels || 1);
          return info;
        })
      );
      const synthLoads = synthWavs.map(([slot, wavBytes]) =>
        sonic.loadSample(slot, wavBytes).then((info) => {
          this.sampleChannels.set(slot, info.numChannels || 1);
          return info;
        })
      );
      const bgmLoad = sonic.loadSample(BUF.BGM, mp3Bytes).then((info) => {
        this.bgmInfo = info;
        this.sampleChannels.set(BUF.BGM, info.numChannels || 2);
        return info;
      });

      await Promise.all([...sampleLoads, ...synthLoads, bgmLoad]);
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
      'amp', 0.90,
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

    // Beat 1: Kick + bright woodblock downbeat + warm Rhodes stab (routed to BUS_BGM so MUSIC slider controls it)
    const b0Msgs = [
      ['/s_new', kickDef, -1, 0, GRP_BGM_SRC, 'buf', BUF.KICK, 'amp', 0.44, 'out_bus', BUS_BGM],
      ['/s_new', 'sonic-pi-sc808_claves', -1, 0, GRP_BGM_SRC, 'note', 102, 'amp', 0.26, 'decay', 0.08, 'out_bus', BUS_BGM],
      ['/s_new', woodDef, -1, 0, GRP_BGM_SRC, 'buf', BUF.WOOD, 'amp', 0.22, 'rate', 1.20, 'out_bus', BUS_BGM],
    ];
    for (let i = 0; i < chord.length; i++) {
      b0Msgs.push([
        '/s_new', 'sonic-pi-rhodey', -1, 0, GRP_BGM_SRC,
        'note', chord[i], 'amp', 0.08, 'decay', 0.50, 'release', 0.35, 'vel', 0.52,
        'pan', (i - 1.5) * 0.14, 'out_bus', BUS_BGM,
      ]);
    }
    this._sendBundleAt(barStartNtp, b0Msgs);

    // Beat 1.5: Light relaxed shaker hat
    this._sendAt(barStartNtp + 0.5 * beatDur, [
      '/s_new', hatDef, -1, 0, GRP_BGM_SRC, 'buf', BUF.HAT, 'amp', 0.13, 'rate', 1.12, 'pan', 0.16, 'out_bus', BUS_BGM,
    ]);

    // Beat 2: Tight kitchen snare + woodblock
    this._sendBundleAt(barStartNtp + 1.0 * beatDur, [
      ['/s_new', snareDef, -1, 0, GRP_BGM_SRC, 'buf', BUF.SNARE, 'amp', 0.32, 'rate', 1.06, 'out_bus', BUS_BGM],
      ['/s_new', 'sonic-pi-sc808_claves', -1, 0, GRP_BGM_SRC, 'note', 95, 'amp', 0.19, 'decay', 0.07, 'out_bus', BUS_BGM],
    ]);

    // Beat 2.5: Light relaxed hat
    this._sendAt(barStartNtp + 1.5 * beatDur, [
      '/s_new', hatDef, -1, 0, GRP_BGM_SRC, 'buf', BUF.HAT, 'amp', 0.14, 'rate', 1.04, 'pan', -0.16, 'out_bus', BUS_BGM,
    ]);

    // Beat 3: Kick + woodblock
    this._sendBundleAt(barStartNtp + 2.0 * beatDur, [
      ['/s_new', kickDef, -1, 0, GRP_BGM_SRC, 'buf', BUF.KICK, 'amp', 0.40, 'out_bus', BUS_BGM],
      ['/s_new', 'sonic-pi-sc808_claves', -1, 0, GRP_BGM_SRC, 'note', 97, 'amp', 0.21, 'decay', 0.07, 'out_bus', BUS_BGM],
    ]);

    // Beat 3.5: Light relaxed hat
    this._sendAt(barStartNtp + 2.5 * beatDur, [
      '/s_new', hatDef, -1, 0, GRP_BGM_SRC, 'buf', BUF.HAT, 'amp', 0.13, 'rate', 1.16, 'pan', 0.16, 'out_bus', BUS_BGM,
    ]);

    // Beat 4: Steady snare + woodblock
    this._sendBundleAt(barStartNtp + 3.0 * beatDur, [
      ['/s_new', snareDef, -1, 0, GRP_BGM_SRC, 'buf', BUF.SNARE, 'amp', 0.32, 'rate', 1.06, 'out_bus', BUS_BGM],
      ['/s_new', 'sonic-pi-sc808_claves', -1, 0, GRP_BGM_SRC, 'note', 95, 'amp', 0.19, 'decay', 0.07, 'out_bus', BUS_BGM],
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
      ['/s_new', kickDef, -1, 0, GRP_BGM_SRC, 'buf', BUF.KICK, 'amp', 0.42, 'out_bus', BUS_BGM],
      ['/s_new', 'sonic-pi-sc808_claves', -1, 0, GRP_BGM_SRC, 'note', 102, 'amp', 0.22, 'decay', 0.08, 'out_bus', BUS_BGM],
    ];
    [60, 64, 67, 72].forEach((n, i) => {
      msgs.push([
        '/s_new', 'sonic-pi-rhodey', -1, 0, GRP_BGM_SRC,
        'note', n, 'amp', 0.09, 'decay', 0.55, 'release', 0.45, 'vel', 0.55,
        'pan', (i - 1.5) * 0.15, 'out_bus', BUS_BGM,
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
      ['/s_new', popDef, -1, 0, GRP_SFX_SRC, 'buf', BUF.POP, 'amp', 0.25, 'rate', 1.25, 'pan', pan, 'out_bus', BUS_SFX],
      [
        '/s_new', 'sonic-pi-kalimba', -1, 0, GRP_SFX_SRC,
        'note', 67, 'amp', 0.18, 'attack', 0.002, 'sustain', 0.01, 'release', 0.10,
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
   * Fish exit-hop SFX intentionally disabled per user request (silent auto hop-off).
   */
  sfxExitHop() {}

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
   * Pre-synthesize crisp zero-attack (<2ms peak) AudioBuffers on the live AudioContext
   * AND matching 16-bit PCM mono WAV ArrayBuffers to load into SuperSonic scsynth so
   * Left Demo (NTP-scheduled) and Right Player (direct <2ms zero-latency) share the
   * exact same authentic piezo jet-lighter roast & crisp exit-hop timbres!
   */
  _buildDirectFeedbackBuffers() {
    const ac = this.sonic && this.sonic.audioContext;
    if (!ac) return [];
    const sr = ac.sampleRate || 48000;
    const pan = 0.28;
    const gainL = Math.cos(((pan + 1) * Math.PI) / 4);
    const gainR = Math.sin(((pan + 1) * Math.PI) / 4);

    const makeRng = (initSeed) => {
      let s = initSeed >>> 0;
      return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return (s / 0x80000000) - 1;
      };
    };

    // Stable Direct-Form-II-Transposed RBJ biquad filter (bandpass / highpass)
    const createBiquad = (type, freq, q) => {
      let b0 = 1, b1 = 0, b2 = 0, a1 = 0, a2 = 0;
      let z1 = 0, z2 = 0;
      const set = (f, qVal) => {
        const fc = Math.max(40, Math.min(sr * 0.45, f));
        const w0 = (2 * Math.PI * fc) / sr;
        const cosW = Math.cos(w0);
        const sinW = Math.sin(w0);
        const alpha = sinW / (2 * Math.max(0.2, qVal));
        const a0 = 1 + alpha;
        if (type === 'hp') {
          b0 = ((1 + cosW) * 0.5) / a0;
          b1 = -(1 + cosW) / a0;
          b2 = ((1 + cosW) * 0.5) / a0;
        } else {
          // Constant 0 dB peak bandpass
          b0 = alpha / a0;
          b1 = 0;
          b2 = -alpha / a0;
        }
        a1 = (-2 * cosW) / a0;
        a2 = (1 - alpha) / a0;
      };
      set(freq, q);
      return {
        set,
        process(x) {
          const y = b0 * x + z1;
          z1 = b1 * x - a1 * y + z2;
          z2 = b2 * x - a2 * y;
          return y;
        },
      };
    };

    const normalizeMono = (arr, targetPeak) => {
      let peak = 0;
      for (let i = 0; i < arr.length; i++) {
        const a = Math.abs(arr[i]);
        if (a > peak) peak = a;
      }
      if (peak > 1e-6) {
        const scale = targetPeak / peak;
        for (let i = 0; i < arr.length; i++) arr[i] *= scale;
      }
      return arr;
    };

    const makeStereoPanned = (mono, outGain = 1.0) => {
      const buf = ac.createBuffer(2, mono.length, sr);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      for (let i = 0; i < mono.length; i++) {
        const s = mono[i] * outGain;
        L[i] = s * gainL;
        R[i] = s * gainR;
      }
      return buf;
    };

    const encodeMonoWav = (mono) => {
      const n = mono.length;
      const ab = new ArrayBuffer(44 + n * 2);
      const dv = new DataView(ab);
      const writeStr = (off, str) => {
        for (let i = 0; i < str.length; i++) dv.setUint8(off + i, str.charCodeAt(i));
      };
      writeStr(0, 'RIFF');
      dv.setUint32(4, 36 + n * 2, true);
      writeStr(8, 'WAVE');
      writeStr(12, 'fmt ');
      dv.setUint32(16, 16, true);
      dv.setUint16(20, 1, true); // PCM
      dv.setUint16(22, 1, true); // Mono
      dv.setUint32(24, sr, true);
      dv.setUint32(28, sr * 2, true);
      dv.setUint16(32, 2, true);
      dv.setUint16(34, 16, true);
      writeStr(36, 'data');
      dv.setUint32(40, n * 2, true);
      for (let i = 0; i < n; i++) {
        const c = Math.max(-1, Math.min(1, mono[i]));
        dv.setInt16(44 + i * 2, Math.round(c * 32767), true);
      }
      return ab;
    };

    /**
     * Electronic piezo jet-lighter / culinary gas torch ignition ("k-CHK! PFFFOOOSH!"):
     *   0.0ms  : dry mechanical trigger latch click (instant tactile beat onset)
     *   11.5ms : iconic ceramic piezo hammer spark snap (crisp dry double-click)
     *   13.0ms : full warm butane gas flash "POOF!" (swept low-mid combustion roar)
     *   15..245ms : pressurized windproof jet-torch flame roar + airy hiss with organic flutter + crisp cutoff
     */
    const makeLighterMono = (variantIdx) => {
      const dur = 0.245;
      const len = Math.round(sr * dur);
      const out = new Float32Array(len);
      const rng = makeRng((0x51a7f319 + variantIdx * 0x9e3779b1) >>> 0);

      // Subtle pure-timbre brightness progression across the 2/4 hits (zero musical melody)
      const bright = [0.95, 1.01, 1.07, 1.15][variantIdx % 4];
      const puffBoost = variantIdx === 3 ? 1.15 : 1.0;

      const hpLatch = createBiquad('hp', 2600 * bright, 0.75);
      const bpSpark = createBiquad('bp', 4800 * bright, 1.15);
      const bpPuff  = createBiquad('bp', 820, 1.10);
      const bpBody  = createBiquad('bp', 540 * bright, 0.85);
      const bpJet   = createBiquad('bp', 1650 * bright, 0.90);
      const bpHiss  = createBiquad('bp', 5200 * bright, 0.85);
      let puffPhase = 0;

      for (let i = 0; i < len; i++) {
        const t = i / sr;
        const n1 = rng();
        const n2 = rng();

        // 1) Initial dry mechanical trigger latch click (0ms, instant tactile beat lock!)
        const rise0 = t < 0.0006 ? t / 0.0006 : 1;
        const latchN = hpLatch.process(n1) * rise0 * Math.exp(-t / 0.0032) * 0.52;
        const latchMech =
          (Math.sin(2 * Math.PI * 2850 * bright * t) * 0.11 * Math.exp(-t / 0.0036) +
           Math.sin(2 * Math.PI * 4620 * bright * t) * 0.08 * Math.exp(-t / 0.0028) +
           Math.sin(2 * Math.PI * 920 * t) * 0.19 * Math.exp(-t / 0.0044)) * rise0;

        // 2) Ceramic piezo striker spark snap at t = 11.5ms (dry authentic lighter "k-CHK!")
        let spark = 0;
        const tSpark = t - 0.0115;
        if (tSpark >= 0) {
          const sRise = tSpark < 0.00045 ? tSpark / 0.00045 : 1;
          const sparkBurst = bpSpark.process(n2) * sRise * Math.exp(-tSpark / 0.0040) * 1.05;
          const piezoMech =
            (Math.sin(2 * Math.PI * 3920 * bright * tSpark) * 0.12 * Math.exp(-tSpark / 0.0044) +
             Math.sin(2 * Math.PI * 6150 * bright * tSpark) * 0.09 * Math.exp(-tSpark / 0.0032) +
             Math.sin(2 * Math.PI * 1420 * tSpark) * 0.24 * Math.exp(-tSpark / 0.0045)) * sRise;
          spark = sparkBurst + piezoMech;
        }

        // 3) Full warm butane ignition "POOF!" + pressurized culinary jet-torch flame roar
        let flame = 0;
        const tIgn = t - 0.0130;
        if (tIgn >= 0) {
          // Sweep warm combustion pocket down 820Hz -> 195Hz over 55ms
          if ((i & 7) === 0) {
            const pFreq = 195 + 625 * Math.exp(-tIgn / 0.028);
            bpPuff.set(pFreq, 1.10);
          }
          const puffEnv = (1 - Math.exp(-tIgn / 0.0042)) * Math.exp(-tIgn / 0.048);
          const puffNoise = bpPuff.process(n1) * puffEnv * 2.10 * puffBoost;

          // Warm physical air-ignition thump (155Hz -> 62Hz)
          const thumpFreq = 62 + 93 * Math.exp(-tIgn / 0.022);
          puffPhase += thumpFreq / sr;
          const puffThump = Math.sin(2 * Math.PI * puffPhase) * 0.30 * (1 - Math.exp(-tIgn / 0.003)) * Math.exp(-tIgn / 0.032);

          // Pressurized culinary jet-torch body + roar + subtle fiery crackle hiss
          const jetAttack = 1 - Math.exp(-tIgn / 0.009);
          const jetDecay = Math.exp(-tIgn / 0.135);
          const valveCut = t > 0.185 ? Math.pow(Math.max(0, 1 - (t - 0.185) / 0.060), 1.6) : 1;
          const flutter = 0.84 + 0.16 * Math.sin(2 * Math.PI * 37 * tIgn + variantIdx) * Math.cos(2 * Math.PI * 17 * tIgn);

          const warmBody = bpBody.process(n2) * 1.15 * jetAttack * Math.exp(-tIgn / 0.110) * valveCut * flutter;
          const jetRoar  = bpJet.process(n1)  * 1.45 * jetAttack * jetDecay * valveCut * flutter;
          const airHiss  = bpHiss.process(n2) * 0.44 * jetAttack * Math.exp(-tIgn / 0.095) * valveCut * flutter;

          flame = puffNoise + puffThump + warmBody + jetRoar + airHiss;
        }

        out[i] = Math.tanh((latchN + latchMech + spark + flame) * 1.10);
      }

      return normalizeMono(out, 0.90);
    };

    /**
     * Pressurized oxygen-rich BLUE jet-torch / plasma burner ("t-ZIK! TSSSSSH!"):
     * Distinct upper-mid/high-frequency timbre vs Red Flame's warm low-mid butane "POOF":
     *   0.0ms  : crisp metallic valve-snap + high-voltage piezo tick (instant beat lock)
     *   8.5ms  : tight bright electric arc spark snap (high Q 6.4kHz crack)
     *   10.0ms : lean high-pressure venturi jet hiss sweeping UP (2.4kHz -> 4.3kHz)
     *            with bright airy sizzle (6.5kHz) & fast 62Hz plasma flutter, zero muddy bass!
     */
    const makeBlueLighterMono = (variantIdx) => {
      const dur = 0.235;
      const len = Math.round(sr * dur);
      const out = new Float32Array(len);
      const rng = makeRng((0x91e10da5 + variantIdx * 0x85ebca6b) >>> 0);

      const bright = [0.96, 1.01, 1.06, 1.13][variantIdx % 4];
      const hissBoost = variantIdx === 3 ? 1.12 : 1.0;

      const hpLatch  = createBiquad('hp', 4100 * bright, 0.85);
      const bpArc    = createBiquad('bp', 6400 * bright, 1.60);
      const bpJetCore = createBiquad('bp', 2400 * bright, 1.45);
      const bpLean   = createBiquad('bp', 1220 * bright, 1.30);
      const bpPlasma = createBiquad('bp', 6800 * bright, 1.05);
      const hpAir    = createBiquad('hp', 7600 * bright, 0.75);

      for (let i = 0; i < len; i++) {
        const t = i / sr;
        const n1 = rng();
        const n2 = rng();

        // 1) Crisp high-pressure metallic trigger tick (0ms, instant beat onset!)
        const rise0 = t < 0.0005 ? t / 0.0005 : 1;
        const tickN = hpLatch.process(n1) * rise0 * Math.exp(-t / 0.0024) * 0.56;
        const tickPing =
          (Math.sin(2 * Math.PI * 3880 * bright * t) * 0.14 * Math.exp(-t / 0.0032) +
           Math.sin(2 * Math.PI * 6450 * bright * t) * 0.11 * Math.exp(-t / 0.0024) +
           Math.sin(2 * Math.PI * 1940 * bright * t) * 0.14 * Math.exp(-t / 0.0038)) * rise0;

        // 2) Focused electric-arc piezo spark snap at t = 8.5ms
        let arc = 0;
        const tArc = t - 0.0085;
        if (tArc >= 0) {
          const aRise = tArc < 0.00035 ? tArc / 0.00035 : 1;
          const arcN = bpArc.process(n2) * aRise * Math.exp(-tArc / 0.0030) * 1.18;
          const arcPing =
            (Math.sin(2 * Math.PI * 5250 * bright * tArc) * 0.15 * Math.exp(-tArc / 0.0036) +
             Math.sin(2 * Math.PI * 7820 * bright * tArc) * 0.10 * Math.exp(-tArc / 0.0026)) * aRise;
          arc = arcN + arcPing;
        }

        // 3) Lean pressurized blue jet-torch flame hiss (sweeps UP into focused bright hiss!)
        let jet = 0;
        const tJet = t - 0.0100;
        if (tJet >= 0) {
          if ((i & 7) === 0) {
            // Sweeps UP 2400 -> 4250 Hz for pressurized blue nozzle focus (opposite of red flame's 820 -> 195 Hz puff!)
            const jFreq = (4250 - 1850 * Math.exp(-tJet / 0.026)) * bright;
            bpJetCore.set(jFreq, 1.45);
          }
          const jetAttack = 1 - Math.exp(-tJet / 0.0055);
          const jetDecay = Math.exp(-tJet / 0.130);
          const valveCut = t > 0.175 ? Math.pow(Math.max(0, 1 - (t - 0.175) / 0.060), 1.7) : 1;
          // Fast tight blue-flame jet turbulence (62Hz + 29Hz)
          const flutter = 0.87 + 0.13 * Math.sin(2 * Math.PI * 62 * tJet + variantIdx) * Math.cos(2 * Math.PI * 29 * tJet);

          // Crisp venturi nozzle core + lean combustion mid + sparkling blue-heat sizzle
          const venturi   = bpJetCore.process(n1) * 1.90 * hissBoost * jetAttack * jetDecay * valveCut * flutter;
          const leanMid   = bpLean.process(n2)    * 0.72 * jetAttack * Math.exp(-tJet / 0.070) * valveCut * flutter;
          const plasmaHi  = bpPlasma.process(n2)  * 1.25 * hissBoost * jetAttack * Math.exp(-tJet / 0.115) * valveCut * flutter;
          const airyTop   = hpAir.process(n1)     * 0.58 * jetAttack * Math.exp(-tJet / 0.095) * valveCut * flutter;
          // Subtle focused resonant nozzle whistle (pure blue-torch character, non-melodic)
          const nozzleWh  = Math.sin(2 * Math.PI * 2980 * bright * tJet) * 0.055 * jetAttack * Math.exp(-tJet / 0.042) * valveCut;

          jet = venturi + leanMid + plasmaHi + airyTop + nozzleWh;
        }

        out[i] = Math.tanh((tickN + tickPing + arc + jet) * 1.12);
      }

      return normalizeMono(out, 0.90);
    };

    const nextNoise = makeRng(0x51a7f319);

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
        const sample = Math.tanh((saw + hiss) * 1.2) * 0.46;
        L[i] = sample * gainL;
        R[i] = sample * gainR;
      }
      return buf;
    };

    const makeShoveOffBuf = () => {
      const dur = 0.30;
      const len = Math.round(sr * dur);
      const buf = ac.createBuffer(2, len, sr);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      let bonkPh = 0;
      let squeakPh = 0;
      let lp = 0;
      const aLp = 1 - Math.exp((-2 * Math.PI * 1900) / sr);
      for (let i = 0; i < len; i++) {
        const t = i / sr;
        const rise = t < 0.002 ? t / 0.002 : 1;
        // 1) Punchy cartoon body-check thump (190Hz -> 62Hz in 55ms)
        const bonkFreq = 190 * Math.pow(0.32, Math.min(1, t / 0.055));
        bonkPh = (bonkPh + bonkFreq / sr) % 1;
        const bonk = Math.sin(2 * Math.PI * bonkPh) * 0.56 * rise * Math.exp(-t / 0.048);

        // 2) Comical startled squeak sliding down as the old fish gets bumped off (720Hz -> 230Hz)
        const sqT = Math.max(0, t - 0.018);
        const sqEnv = t >= 0.018 ? Math.min(1, sqT / 0.008) * Math.exp(-sqT / 0.11) : 0;
        const sqFreq = 720 * Math.pow(0.32, Math.min(1, sqT / 0.18));
        squeakPh = (squeakPh + sqFreq / sr) % 1;
        const squeak = (Math.sin(2 * Math.PI * squeakPh) * 0.65 + (squeakPh * 2 - 1) * 0.18) * 0.30 * sqEnv;

        // 3) Crisp slap transient
        lp += aLp * (nextNoise() - lp);
        const slap = lp * 0.24 * rise * Math.exp(-t / 0.022);

        const sample = Math.tanh((bonk + squeak + slap) * 1.2) * 0.72;
        L[i] = sample * gainL;
        R[i] = sample * gainR;
      }
      return buf;
    };

    const lighterMonos = [0, 1, 2, 3].map((idx) => makeLighterMono(idx));
    const blueLighterMonos = [0, 1, 2, 3].map((idx) => makeBlueLighterMono(idx));

    // Tasteful studio mix (-6.5 dB vs previous full-scale blast) so torch clicks stay crisp without drowning the BGM beat!
    const searByIdx = lighterMonos.map((m) => makeStereoPanned(m, 0.44));
    const blueSearByIdx = blueLighterMonos.map((m) => makeStereoPanned(m, 0.42));
    const searByMidi = new Map([
      [72, searByIdx[0]],
      [74, searByIdx[1]],
      [76, searByIdx[2]],
      [79, searByIdx[3]],
    ]);

    this.directBuffers = {
      searByIdx,
      blueSearByIdx,
      searByMidi,
      char: makeCharBuf(),
      shoveOff: makeShoveOffBuf(),
    };

    // Return mono PCM16 WAV ArrayBuffers to upload into SuperSonic scsynth for Left Demo!
    return [
      [BUF.LIGHTER_0, encodeMonoWav(lighterMonos[0])],
      [BUF.LIGHTER_1, encodeMonoWav(lighterMonos[1])],
      [BUF.LIGHTER_2, encodeMonoWav(lighterMonos[2])],
      [BUF.LIGHTER_3, encodeMonoWav(lighterMonos[3])],
      [BUF.BLUE_LIGHTER_0, encodeMonoWav(blueLighterMonos[0])],
      [BUF.BLUE_LIGHTER_1, encodeMonoWav(blueLighterMonos[1])],
      [BUF.BLUE_LIGHTER_2, encodeMonoWav(blueLighterMonos[2])],
      [BUF.BLUE_LIGHTER_3, encodeMonoWav(blueLighterMonos[3])],
    ];
  }

  _playDirectBuffer(buf) {
    const ac = this.sonic && this.sonic.audioContext;
    if (!ac || !buf) return false;
    try {
      const src = ac.createBufferSource();
      src.buffer = buf;
      src.connect(this.directSfxGain || ac.destination);
      src.start(0);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Fast Web Audio gesture probe + background SuperSonic boot trigger for the shared
   * 3-2-1-GO! count-in shell (resolves in <50ms when unlocked so shell's 700ms guard
   * succeeds cleanly while WASM/MP3 finish loading in parallel during the 3.2s count-in).
   */
  async prepareAudio() {
    if (this.sonic && this.sonic.audioContext) {
      await this.sonic.audioContext.resume();
      if (this.sonic.audioContext.state !== 'running') {
        throw new Error('Audio not running');
      }
      if (!this.ready && !this.bootPromise) {
        this.ensureBooted().catch(() => {});
      }
      return true;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return true;
    const probe = new AudioCtx();
    try {
      await probe.resume();
      if (probe.state !== 'running') {
        throw new Error('Audio not running');
      }
    } finally {
      probe.close().catch(() => {});
    }
    // Kick off full SuperSonic boot + buffer load in background while 3-2-1-GO! plays
    this.ensureBooted().catch(() => {});
    return true;
  }

  /** Update real-time MUSIC / SFX mix gains and mute state (synced with ServeSettings & SOUND toggle). */
  setMix({ music, sfx, muted } = {}) {
    if (typeof music === 'number' && Number.isFinite(music)) {
      this.musicVolume = Math.max(0, Math.min(1, music));
    }
    if (typeof sfx === 'number' && Number.isFinite(sfx)) {
      this.sfxVolume = Math.max(0, Math.min(1, sfx));
    }
    if (typeof muted === 'boolean') {
      this.muted = muted;
    }
    const bgmGain = this.muted ? 0 : this.musicVolume;
    const sfxGain = this.muted ? 0 : this.sfxVolume;
    if (this.directSfxGain) {
      this.directSfxGain.gain.value = sfxGain;
    }
    if (this.ready && this.sonic) {
      this.sonic.send('/n_set', NODE_BGM_LPF, 'amp', bgmGain);
      this.sonic.send('/n_set', NODE_SFX_REV, 'amp', sfxGain);
    }
  }

  /**
   * Electronic piezo jet-lighter / pressurized blue jet-torch ignition:
   *   - flameType === 'red'  (A key): warm butane lighter "k-CHK! PFFSHH!"
   *   - flameType === 'blue' (D key): crisp pressurized blue jet-torch "t-ZIK! TSSSSSH!"
   *   - Live Right Player (isPlayer && atNtp == null): instant zero-attack direct Web Audio (<2ms).
   *   - Scheduled Left Demo (atNtp != null): exact same synthesized WAV inside SuperSonic.
   */
  sfxTorchSear(noteIdx, species, isPlayer, atNtp = null, flameType = 'red') {
    if (!this.ready || !this.sonic) return;
    const isBlue = flameType === 'blue';
    const variantIdx = species === 'salmon'
      ? (noteIdx % 4)
      : (noteIdx % 2 === 0 ? 0 : 3);

    const directArr = isBlue
      ? (this.directBuffers && this.directBuffers.blueSearByIdx)
      : (this.directBuffers && this.directBuffers.searByIdx);
    if (isPlayer && atNtp == null && directArr) {
      if (this._playDirectBuffer(directArr[variantIdx])) {
        return;
      }
    }

    const pan = isPlayer ? 0.28 : -0.30;
    const bufSlot = (isBlue ? BUF.BLUE_LIGHTER_0 : BUF.LIGHTER_0) + variantIdx;
    if (this.sampleChannels.has(bufSlot)) {
      const def = this._playerDef(bufSlot);
      this._sendAt(atNtp, [
        '/s_new', def, -1, 0, GRP_SFX_SRC,
        'buf', bufSlot,
        'amp', isPlayer ? 0.44 : (isBlue ? 0.34 : 0.36),
        'rate', 1.0,
        'pan', pan,
        'out_bus', BUS_SFX,
      ]);
      return;
    }

    // Fallback if synth WAV buffer wasn't loaded
    const swooshDef = this._playerDef(BUF.SWOOSH);
    this._sendAt(atNtp, [
      '/s_new', swooshDef, -1, 0, GRP_SFX_SRC,
      'buf', BUF.SWOOSH,
      'amp', isPlayer ? 0.26 : 0.16,
      'rate', isBlue ? 3.1 : 2.3,
      'pan', pan,
      'out_bus', BUS_SFX,
    ]);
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

  /** Fish exit-hop SFX intentionally disabled per user request. */
  sfxPlayerExitHop() {}

  /** Comical body-check thump + startled squeak when the next fish shoves the lingering fish off (Frames 37-42). */
  sfxShoveOff() {
    if (!this.ready || !this.sonic) return;
    const playedDirect = this.directBuffers && this._playDirectBuffer(this.directBuffers.shoveOff);
    if (!playedDirect) {
      this.sfxCharred();
      return;
    }
    this.sonic.send('/n_set', NODE_BGM_LPF, 'cutoff_slide', 0.02, 'cutoff', 78);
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
      const ac = this.sonic.audioContext;
      if (ac && ac.state !== 'running') {
        await ac.resume();
      }
      if (!ac || ac.state !== 'running') {
        await this.sonic.resume();
      }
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
