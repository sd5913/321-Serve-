import { RoastWebAudio } from './audio-web.js?v=ios-local-media';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

// ===========================================================================
// Exact Figma Stage Geometry (1950 x 900, #fde880, 64px corner radius)
// Strictly faithful to all 22 Figma frames — ZERO extra UI buttons or text.
// ===========================================================================
const STAGE_W = 1950;
const STAGE_H = 900;
const STAGE_RADIUS = 64;
const BG_COLOR = '#fde880';

const GRILL_LEFT  = { x: 44,  y: 590, w: 931, h: 310 };
const GRILL_RIGHT = { x: 975, y: 589, w: 933, h: 311 };

const TORCH_SRC = { sx: 0, sy: 0, sw: 1024, sh: 1536 / 3.092 };
const TORCH_SPEC = {
  w: 1114.012,
  h: 540.429,
  rot: 17.46 * Math.PI / 180,
  leftCenter:  { x: -317 + 1224.845 / 2, y: -278 + 849.821 / 2 },
  rightCenter: { x:  569 + 1224.845 / 2, y: -278 + 849.821 / 2 },
  recoilAngle: (17.46 + 21.75) * Math.PI / 180,
};

// Exact Figma Frame 2 "YOU" artwork geometry (node 602:301, image 48)
const YOU_SPEC = {
  cx: 1161.44 + 142.856 / 2,
  cy: 197.805 + 129.863 / 2,
  w: 144.419,
  h: 49.329,
  rot: 39.46 * Math.PI / 180,
};

const FLAME_BIG = {
  src: { sx: (329.56 / 429.56) * 2172, sy: 0, sw: (100 / 429.56) * 2172, sh: 724 },
  w: 217.092,
  h: 310.848,
  rot: 39.96 * Math.PI / 180,
  leftCenter:  { x:  331.7 + 366.049 / 2, y: 242.66 + 377.689 / 2 },
  rightCenter: { x: 1217.7 + 366.049 / 2, y: 242.66 + 377.689 / 2 },
};
const FLAME_SMALL = {
  src: { sx: (702.68 / 802.68) * 2172, sy: 0, sw: (100 / 802.68) * 2172, sh: 724 },
  w: 116.178,
  h: 310.848,
  rot: 39.96 * Math.PI / 180,
  leftCenter:  { x:  331.7 + 288.703 / 2, y: 242.66 + 312.872 / 2 },
  rightCenter: { x: 1217.7 + 288.703 / 2, y: 242.66 + 312.872 / 2 },
};

const FLAME_BLUE_BIG = {
  src: { sx: 143, sy: 204, sw: 728, sh: 667 },
  w: 199.5,
  h: 182.8,
  rot: 0,
  leftCenter:  { x:  483.7, y: 405.0 },
  rightCenter: { x: 1369.7, y: 405.0 },
};
const FLAME_BLUE_SMALL = {
  src: { sx: 143, sy: 204, sw: 728, sh: 667 },
  w: 128.0,
  h: 117.3,
  rot: 0,
  leftCenter:  { x:  452.0, y: 394.5 },
  rightCenter: { x: 1338.0, y: 394.5 },
};

// Pixel-exact sprite cells measured from downloaded Figma PNGs (zero neighbor bleed)
const SPRITES = {
  salmon: {
    raw: [
      { sx:   35, sy:  55, sw: 367, sh: 396 }, // 0: Front
      { sx:  454, sy:  55, sw: 282, sh: 396 }, // 1: Side 1
      { sx:  791, sy:  55, sw: 323, sh: 396 }, // 2: Back (butt)
      { sx: 1167, sy:  56, sw: 295, sh: 395 }, // 3: Side 2
    ],
    charred: [
      { sx:   34, sy: 561, sw: 371, sh: 404 },
      { sx:  454, sy: 560, sw: 283, sh: 405 },
      { sx:  791, sy: 560, sw: 326, sh: 405 },
      { sx: 1167, sy: 560, sw: 297, sh: 405 },
    ],
    seared: [
      { sx:   54, sy:  64, sw: 522, sh: 599 },
      { sx:  619, sy:  60, sw: 423, sh: 603 },
      { sx: 1083, sy:  66, sw: 483, sh: 597 },
      { sx: 1615, sy:  63, sw: 456, sh: 600 },
    ],
    butterRaw: [
      { sx:   46, sy:  32, sw: 340, sh: 404 }, // 0: Front (solid butter pat)
      { sx:  433, sy:  39, sw: 263, sh: 397 }, // 1: Side 1
      { sx:  746, sy:  41, sw: 310, sh: 395 }, // 2: Back (butt)
      { sx: 1117, sy:  38, sw: 291, sh: 398 }, // 3: Side 2
    ],
    butterSeared: [
      { sx:   52, sy: 566, sw: 351, sh: 419 }, // 0: Front (melted butter)
      { sx:  428, sy: 568, sw: 282, sh: 417 }, // 1: Side 1
      { sx:  738, sy: 570, sw: 327, sh: 415 }, // 2: Back (butt)
      { sx: 1095, sy: 564, sw: 317, sh: 421 }, // 3: Side 2
    ],
    scale: { raw: 1.0536, charred: 1.0238, seared: 0.723, butterRaw: 1.089, butterSeared: 1.060 },
    anchor: { leftX: 488.4, rightX: 1411.9, footY: 793.5 },
    enterAnchor: { leftX: 488.0, rightX: 1411.5, footY: 682.8, scaleMul: 0.888 },
    exitAnchor:  { leftX: 465.0, rightX: 1388.5, footY: 945.5, scaleMul: 1.204 },
    faces: {
      neutral: { dx: 33.8, dy: -229.6, scale: 0.5647, rot: 0 },
      happy:   { dx: 32.3, dy: -229.6, scale: 0.5742, rot: 0 },
      smirk:   { dx: 32.3, dy: -229.6, scale: 0.5742, rot: 0 },
      shocked: { dx: 31.2, dy: -214.9, scale: 0.3682, rot: 0 },
    },
  },
  squid: {
    raw: [
      { sx:  191, sy:  28, sw: 312, sh: 399 }, // 0: Front
      { sx:  635, sy:  27, sw: 143, sh: 400 }, // 1: Thin Side 1
      { sx:  921, sy:  30, sw: 315, sh: 397 }, // 2: Back (butt)
      { sx: 1392, sy:  26, sw: 142, sh: 401 }, // 3: Thin Side 2
    ],
    charred: [
      { sx:  191, sy: 457, sw: 318, sh: 406 },
      { sx:  635, sy: 460, sw: 143, sh: 403 },
      { sx:  916, sy: 459, sw: 320, sh: 405 },
      { sx: 1391, sy: 458, sw: 143, sh: 406 },
    ],
    seared: [
      { sx:  144, sy:  44, sw: 477, sh: 624 },
      { sx:  740, sy:  46, sw: 224, sh: 622 },
      { sx: 1101, sy:  46, sw: 491, sh: 622 },
      { sx: 1738, sy:  44, sw: 223, sh: 624 },
    ],
    butterRaw: [
      { sx:  227, sy:  20, sw: 366, sh: 514 }, // 0: Front (solid butter pat)
      null,                                     // 1: 2-phase squash flip
      { sx:  716, sy:  21, sw: 374, sh: 512 }, // 2: Back (butt)
      null,
    ],
    butterSeared: [
      { sx:  240, sy: 736, sw: 383, sh: 533 }, // 0: Front (melted butter)
      null,
      { sx:  691, sy: 736, sw: 396, sh: 533 }, // 2: Back (butt, melted butter)
      null,
    ],
    scale: { raw: 1.0771, charred: 1.0771, seared: 0.7102, butterRaw: 0.880, butterSeared: 0.855 },
    anchor: { leftX: 468.5, rightX: 1392.0, footY: 790.0 },
    enterAnchor: { leftX: 468.5, rightX: 1392.0, footY: 682.0, scaleMul: 0.888 },
    exitAnchor:  { leftX: 468.5, rightX: 1392.0, footY: 945.0, scaleMul: 1.204 },
    faces: {
      neutral: { dx: 14.4, dy: -211.6, scale: 0.5679, rot: 15.13 * Math.PI / 180 },
      happy:   { dx: 18.0, dy: -201.0, scale: 0.5742, rot: 12.29 * Math.PI / 180 },
      smirk:   { dx: 18.0, dy: -201.0, scale: 0.5742, rot: 12.29 * Math.PI / 180 },
      shocked: { dx:  0.0, dy: -214.0, scale: 0.3682, rot: 0 },
    },
  },
};

const FACE_CROPS = {
  neutral: { asset: 'faceSheet',   sx:  150, sy: 125, sw: 215, sh: 146 },
  happy:   { asset: 'faceSheet',   sx:  640, sy: 749, sw: 228, sh: 171 },
  smirk:   { asset: 'faceSheet',   sx: 1129, sy: 749, sw: 239, sh: 156 },
  shocked: { asset: 'faceShocked', sx: 1417, sy: 174, sw: 392, sh: 362 },
};

// Exact Figma Frame 5 speech bubble geometry (node 595:396 left / 595:397 right, 295x266)
const BUBBLE_SPEC = {
  w: 295,
  h: 266,
  left:  { x:  569, y: 199 },
  right: { x: 1487, y: 199 },
  pivot: { x: 42, y: 248 }, // bottom-left tail tip for spring pop origin
  faces: {
    happy:   { dx: 148.5, dy: 125.0, scale: 0.5749 }, // exact Frame 5 scale (595:398/399)
    shocked: { dx: 148.5, dy: 122.0, scale: 0.3682 }, // exact fish shocked scale (595:400/401)
  },
};

const ASSET_MANIFEST = {
  grillLeft:         'assets/grill-left.png',
  grillRight:        'assets/grill-right.png',
  torchSheet:        'assets/torch-sheet.png',
  flameSheet:        'assets/flame-sheet.png',
  flameBlueSheet:    'assets/flame-blue-sheet.png',
  salmonRaw:         'assets/salmon-raw-sheet.png',
  salmonSeared:      'assets/salmon-seared-sheet.png',
  butterSalmonSheet: 'assets/butter-salmon-sheet.png',
  squidRaw:          'assets/squid-raw-sheet.png',
  squidSeared:       'assets/squid-seared-sheet.png',
  butterSquidSheet:  'assets/butter-squid-sheet.png',
  faceSheet:         'assets/face-sheet.png',
  faceShocked:       'assets/face-shocked-sheet.png',
  speechBubble:      'assets/speech-bubble.png',
  youLabel:          'assets/you-label.png',
};

const BGM_URL = './assets/Kitchen%20Party-90bpm.mp3';
const images = {};
let assetsReady = false;

// ===========================================================================
// Unified Continuous Clock — Exact FULL-BEAT Match to Kitchen Party-90bpm.mp3 (93.000 BPM)
//
//   Part 1 (NO main BGM — prerecorded 93.000 BPM kitchen groove):
//     Bars 0..12 (beats 0..51) : Steady kitchen groove (count-in + Salmon x2 + Squid x2)
//     Beats 52..53             : Beat 52 gentle resolved chord + 1 beat clean breath (~1.3s)
//                                (ZERO drum collision or speedup before Kitchen Party-90bpm.mp3!)
//
//   Part 2 & Part 3 (Kitchen Party-90bpm.mp3, exact 93.000 BPM 48-bar grid, Bar 0 = 0.048s):
//     Bars  0.. 1 (  0.05s ->   5.21s): Clean 2-bar opening musical intro (grills empty!)
//     Bars  2.. 7 (  5.21s ->  20.69s): Part 2 Group 1 (3+3): S(6)+Q(4)+2 rest
//     Bars  8..15 ( 20.69s ->  41.34s): Part 2 Group 2 (4+4): S(6)+Q(4)+S(6) [Brass Chorus 1]
//     Bars 16..23 ( 41.34s ->  61.98s): Part 2 Group 3 (4+4): S(6)+S(6)+Q(4) [Ends on "HEY!"]
//     Bars 24..31 ( 61.98s ->  82.63s): Part 3 Group 4 (4+4): Q(4)+S(6)+Q(4)+2 rest [Half 2]
//     Bars 32..39 ( 82.63s -> 103.27s): Part 3 Group 5 (4+4): S(6)+Q(4)+S(6) [Breakdown Build]
//     Bars 40..48 (103.27s -> 124.56s): Part 3 Grand Finale Side-by-Side Unison Sprint!
//       Final Salmon's 4th roast lands DEAD-CENTER on Bar 48 Beat 1 (123.919s)!
// ===========================================================================
const BGM_BPM = 93.0;
const NOMINAL_BEAT = 60 / BGM_BPM; // 0.64516129s (exact zero-drift 93.000 BPM!)
const PART1_GROOVE_BARS = 13;      // Bars 0..12 (beats 0..51) play the practice drum groove
const PART1_BEATS = 54;            // Beat 52 = ending chord, Beat 53 = clean breath, Beat 54 = BGM Bar 0!
const PART1_DUR = PART1_BEATS * NOMINAL_BEAT; // 34.83871s

// Exact 93.000 BPM full-beat downbeats (Bar 0 = 0.048s -> Bar 48 = 123.919s, <2ms error across full track!)
const BGM_BAR0_OFFSET = 0.048;
const BGM_BAR_TIMES = Array.from({ length: 49 }, (_, bar) =>
  Number((BGM_BAR0_OFFSET + bar * 4 * NOMINAL_BEAT).toFixed(4))
);
const BGM_START_SESSION_SEC = PART1_DUR - BGM_BAR0_OFFSET; // clean launch into Bar 0 (0.048s)!
const BGM_END_BEAT = PART1_BEATS + 195.0; // ~125.8s (after final exit on beat 193 = 124.564s)

function bgmBeatToBgmSec(bgmBeat) {
  const barF = bgmBeat / 4;
  if (barF <= 0) return BGM_BAR_TIMES[0] + bgmBeat * NOMINAL_BEAT;
  const maxBar = BGM_BAR_TIMES.length - 1;
  if (barF >= maxBar) return BGM_BAR_TIMES[maxBar] + (bgmBeat - maxBar * 4) * NOMINAL_BEAT;
  const i = Math.floor(barF);
  const frac = barF - i;
  return BGM_BAR_TIMES[i] + (BGM_BAR_TIMES[i + 1] - BGM_BAR_TIMES[i]) * frac;
}

function bgmSecToBgmBeat(bgmSec) {
  if (bgmSec <= BGM_BAR_TIMES[0]) return (bgmSec - BGM_BAR_TIMES[0]) / NOMINAL_BEAT;
  const maxBar = BGM_BAR_TIMES.length - 1;
  if (bgmSec >= BGM_BAR_TIMES[maxBar]) return maxBar * 4 + (bgmSec - BGM_BAR_TIMES[maxBar]) / NOMINAL_BEAT;
  let lo = 0, hi = maxBar;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (BGM_BAR_TIMES[mid] <= bgmSec) lo = mid; else hi = mid;
  }
  const frac = (bgmSec - BGM_BAR_TIMES[lo]) / (BGM_BAR_TIMES[lo + 1] - BGM_BAR_TIMES[lo]);
  return (lo + frac) * 4;
}

/** Convert continuous sessionBeat -> continuous sessionSec (C0 & C1 seamless at beat 56). */
function beatToTime(sessionBeat) {
  if (sessionBeat <= PART1_BEATS) {
    return sessionBeat * NOMINAL_BEAT;
  }
  const bgmSec = bgmBeatToBgmSec(sessionBeat - PART1_BEATS);
  return PART1_DUR + (bgmSec - BGM_BAR0_OFFSET);
}

/** Convert continuous sessionSec -> continuous sessionBeat. */
function timeToBeat(sessionSec) {
  if (sessionSec <= PART1_DUR) {
    return sessionSec / NOMINAL_BEAT;
  }
  const bgmSec = BGM_BAR0_OFFSET + (sessionSec - PART1_DUR);
  return PART1_BEATS + bgmSecToBgmBeat(bgmSec);
}

// Gameplay timing constants (93.00 BPM -> 1 beat = 645.16ms, half-beat = 322.58ms!)
// Adaptive windows prevent adjacent 322ms double-time notes from stealing each other while keeping crisp feel.
const HIT_EARLY_WINDOW    = 0.180; // Full-beat (645ms) early tolerance
const HIT_LATE_WINDOW     = 0.150; // Full-beat (645ms) late tolerance (total 330ms)
const CONSUME_MISS_WINDOW = 0.215; // Full-beat off-beat char consumption radius
const FAST_EARLY_WINDOW   = 0.130; // Half-beat (322.6ms) early tolerance
const FAST_LATE_WINDOW    = 0.120; // Half-beat (322.6ms) late tolerance (total 250ms < 322.6ms, zero overlap!)
const FAST_CONSUME_WINDOW = 0.155; // Half-beat off-beat char consumption radius
const BIG_FLAME_DUR = 0.110;       // Normal big flame burst phase
const SMALL_FLAME_DUR = 0.130;     // Normal small flame tail
const CHAR_RECOVER_DUR = 0.340;    // Normal charred -> recover back to raw
const BUBBLE_HAPPY_DUR = 0.320;    // Normal side/back happy expression bubble duration
const BUBBLE_SHOCKED_DUR = 0.340;  // Normal side/back fail expression bubble duration
const TURN_LEAD_SEC = 0.280;       // Normal fish finishes turning before early hit window peaks
const TURN_DUR_SEC = 0.140;        // Normal fast crisp turn animation
const VISUAL_ADVANCE_SEC = 0.025;  // Compensates VSync/display pipeline so visuals lock to heard beats
const JUDGE_ADVANCE_SEC = 0.035;   // Compensates input dispatch + human beat anticipation (NMA)

// ===========================================================================
// 4/4 BAR-LOCKED MUSICAL RHYTHM CELLS (ZERO 3-BEAT DRIFT, ZERO OFF-BEAT STARTS!)
//   Regular fish  (flameType = 'red')  -> Press A (Red/Orange Flame)
//   Buttered fish (flameType = 'blue') -> Press D (Blue Flame, melts butter — Figma Frames 43-64)
//   Wrong flame OR wrong timing        -> Charred (same failure state — Figma Frames 59-64)
//
// Every fish occupies an exact 4/4 bar (4b) or half-bar (2b) musical unit:
//   Q    (4b, 1 Bar,   2 hits): hop @ Beat 1 (0.0)    -> roast @ Beats 2, 3 (1.0, 2.0)         -> silent exit @ Beat 4 (3.0)
//   S4   (4b, 1 Bar,   4 hits): hop @ 4& pickup (-0.5)-> roast @ Beats 1, 2, 3, 4 (0,1,2,3)    -> silent exit @ 3.26..3.48
//   Q2   (2b, 1/2 Bar, 2 hits): hop @ & pickup (-0.5) -> roast @ Beats 1, 2 (or 3, 4)          -> silent exit @ 1.26..1.48
//   Sf   (4b, 1 Bar,   4 hits): hop @ Beat 1 (0.0)    -> roast @ Beats 2, 2&, 3, 3& (funky 2x) -> silent exit @ Beat 4 (3.0)
//   Qf   (2b, 1/2 Bar, 2 hits): hop @ & pickup (-0.5) -> roast @ Beats 1, 1& (or 3, 3& stabs)  -> silent exit @ Beat 2 (1.0)
//   Sfin (5b, Bar 47-48 Climax):hop @ Bar 47 Beat 1   -> roast @ B2, B3, B4, Bar 48 Beat 1!    -> silent exit @ 5.0
// ===========================================================================
const ENTER_DUR = 0.34;
const EXIT_DUR  = 0.34;

const PATTERN_DEFS = {
  S_easy: { species: 'salmon', barLen: 8, hopOff:  0.0, roastOffs: [1.0, 2.0, 3.0, 4.0], exitOff: 5.00, enterDur: 0.34, exitDur: 0.34, minStep: 1.0 },
  Q:      { species: 'squid',  barLen: 4, hopOff:  0.0, roastOffs: [1.0, 2.0],           exitOff: 3.00, enterDur: 0.34, exitDur: 0.34, minStep: 1.0 },
  S4:     { species: 'salmon', barLen: 4, hopOff: -0.5, roastOffs: [0.0, 1.0, 2.0, 3.0], exitOff: 3.26, enterDur: 0.24, exitDur: 0.22, minStep: 1.0 },
  Q2:     { species: 'squid',  barLen: 2, hopOff: -0.5, roastOffs: [0.0, 1.0],           exitOff: 1.26, enterDur: 0.24, exitDur: 0.22, minStep: 1.0 },
  Sf:     { species: 'salmon', barLen: 4, hopOff:  0.0, roastOffs: [1.0, 1.5, 2.0, 2.5], exitOff: 3.00, enterDur: 0.34, exitDur: 0.34, minStep: 0.5 },
  Qf:     { species: 'squid',  barLen: 2, hopOff: -0.5, roastOffs: [0.0, 0.5],           exitOff: 1.00, enterDur: 0.24, exitDur: 0.34, minStep: 0.5 },
  Sfin:   { species: 'salmon', barLen: 5, hopOff:  0.0, roastOffs: [1.0, 2.0, 3.0, 4.0], exitOff: 5.00, enterDur: 0.34, exitDur: 0.34, minStep: 1.0 },
};

function getTimingProfile(minStepBeats = 1, enterDur = ENTER_DUR, exitDur = EXIT_DUR) {
  const isFast = minStepBeats < 0.75;
  return isFast
    ? {
        earlyWin: FAST_EARLY_WINDOW,
        lateWin: FAST_LATE_WINDOW,
        consumeWin: FAST_CONSUME_WINDOW,
        enterDur,
        exitDur,
        turnLeadSec: 0.155,
        turnDurSec: 0.085,
        bigFlameDur: 0.068,
        smallFlameDur: 0.078,
        bubbleHappyDur: 0.210,
        bubbleShockedDur: 0.220,
        charRecoverDur: 0.210,
        recenterPadSec: 0.024,
      }
    : {
        earlyWin: HIT_EARLY_WINDOW,
        lateWin: HIT_LATE_WINDOW,
        consumeWin: CONSUME_MISS_WINDOW,
        enterDur,
        exitDur,
        turnLeadSec: TURN_LEAD_SEC,
        turnDurSec: TURN_DUR_SEC,
        bigFlameDur: BIG_FLAME_DUR,
        smallFlameDur: SMALL_FLAME_DUR,
        bubbleHappyDur: BUBBLE_HAPPY_DUR,
        bubbleShockedDur: BUBBLE_SHOCKED_DUR,
        charRecoverDur: CHAR_RECOVER_DUR,
        recenterPadSec: 0.060,
      };
}

function pickDirections(species, allowTwist, dirState) {
  let dir = Math.random() < 0.5 ? 1 : -1;
  if (dir === dirState.lastDir) {
    dirState.streak++;
    if (dirState.streak >= 2) {
      dir = -dirState.lastDir;
      dirState.streak = 0;
    }
  } else {
    dirState.streak = 0;
  }
  dirState.lastDir = dir;

  if (species === 'salmon') {
    if (allowTwist && Math.random() < 0.45) {
      return {
        dir,
        faces: dir === 1 ? [0, 1, 3, 2] : [0, 3, 1, 2],
        turnDirs: dir === 1 ? [0, 1, 1, -1] : [0, -1, -1, 1],
      };
    }
    return {
      dir,
      faces: dir === 1 ? [0, 1, 2, 3] : [0, 3, 2, 1],
      turnDirs: [0, dir, dir, dir],
    };
  }
  return {
    dir,
    faces: [0, 2],
    turnDirs: [0, dir],
  };
}

function createOnBeatSlot({
  id, side, role, part, groupId, groupLabel,
  fishIndexInGroup, groupSize, pattern, flameType = 'red', dir, faces, turnDirs, anchorBeat,
}) {
  const isPlayer = side === 'right';
  const def = PATTERN_DEFS[pattern];
  const tp = getTimingProfile(def.minStep, def.enterDur, def.exitDur);
  const hopBeat = anchorBeat + def.hopOff;
  const exitBeat = anchorBeat + def.exitOff;

  const notes = def.roastOffs.map((off, idx) => {
    const absBeat = anchorBeat + off;
    return {
      beat: absBeat,
      timeSec: beatToTime(absBeat),
      face: faces[idx],
      dir: turnDirs[idx],
      flameType,
      idx,
      fired: false,
      sfxScheduled: false,
      turnScheduled: false,
      result: isPlayer ? null : undefined,
    };
  });

  return {
    id,
    side,
    role,
    part,
    groupId,
    groupLabel,
    fishIndexInGroup,
    groupSize,
    pattern,
    species: def.species,
    flameType,                         // 'red' (A, regular) | 'blue' (D, buttered — Frames 43-64)
    isButter: flameType === 'blue',
    stepBeats: def.minStep,            // 1.0 = quarter-note groove, 0.5 = funky 8th-note burst
    isFast: def.minStep < 0.75,
    ...tp,
    dir,
    anchorBeat,                        // Always Beat 1 or Beat 3 of a 4/4 bar!
    hopBeat,                           // EXACT beat of 跳上来 (Beat 1 or 4& pickup!)
    hopTimeSec: beatToTime(hopBeat),
    enterStartBeat: hopBeat,           // Visuals start DEAD-ON hopBeat (zero early fade!)
    hopEndBeat: hopBeat + tp.enterDur, // Snappy hop lands cleanly before Note 0
    exitBeat,                          // EXACT beat of automatic silent 跳下去!
    exitTimeSec: beatToTime(exitBeat),
    exitEndBeat: exitBeat + tp.exitDur,
    notes,                             // EXACT 4/4 musical beats of 喷火烤鱼 (A = red / D = blue)!
    // runtime flags
    phase: 'pending', // 'pending' | 'entering' | 'active' | 'exiting' | 'done'
    turnIdx: -1,
    hopSfxScheduled: false,
    hopSfxPlayed: false,
  };
}

function buildThreePartSchedule() {
  const leftSlots = [];
  const rightSlots = [];
  const groups = [];
  const dirState = { lastDir: Math.random() < 0.5 ? 1 : -1, streak: 0 };
  let nextSlotId = 1;
  let nextGroupId = 1;

  // Compact 4/4 bar-locked chart builders:
  //   Red Flame (A)                         | Blue Flame Buttered (D)
  //   Q()    : 1 Bar Squid (2, 3)           | BQ()   : 1 Bar Butter Squid (2, 3)
  //   S4()   : 1 Bar Salmon (1, 2, 3, 4)    | BS4()  : 1 Bar Butter Salmon (1, 2, 3, 4)
  //   Q2()   : 1/2 Bar Squid (1, 2 / 3, 4)  | BQ2()  : 1/2 Bar Butter Squid (1, 2 / 3, 4)
  //   Sf()   : 1 Bar Funky Salmon (2,&,3,&) | BSf()  : 1 Bar Funky Butter Salmon (2,&,3,&)
  //   Qf()   : 1/2 Bar Stab Squid (1,&/3,&) | BQf()  : 1/2 Bar Stab Butter Squid (1,&/3,&)
  //   BSfin(): Finale Bar 47-48 Climax (hits final brass stab DEAD-ON Bar 48 Beat 1!)
  const make   = (pattern, flameType, allowTwist = false) => ({ pattern, flameType, allowTwist });
  const S_easy = ()              => make('S_easy', 'red',  false);
  const Q      = ()              => make('Q',      'red',  false);
  const BQ     = ()              => make('Q',      'blue', false);
  const S4     = (twist = false) => make('S4',     'red',  twist);
  const BS4    = (twist = false) => make('S4',     'blue', twist);
  const Q2     = ()              => make('Q2',     'red',  false);
  const BQ2    = ()              => make('Q2',     'blue', false);
  const Sf     = (twist = false) => make('Sf',     'red',  twist);
  const BSf    = (twist = false) => make('Sf',     'blue', twist);
  const Qf     = ()              => make('Qf',     'red',  false);
  const BQf    = ()              => make('Qf',     'blue', false);
  const BSfin  = ()              => make('Sfin',   'blue', false);

  function prepareItems(items) {
    let cursor = 0;
    return items.map((it, idx) => {
      const def = PATTERN_DEFS[it.pattern];
      const d = pickDirections(def.species, !!it.allowTwist, dirState);
      const localAnchor = cursor;
      cursor += def.barLen;
      return { ...it, species: def.species, idx, localAnchor, ...d };
    });
  }

  // Part 1 Practice Call-and-Response (strictly 4/4 bar-locked!)
  function addPracticeGroup(barStart, halfBars, label, items) {
    const gId = nextGroupId++;
    const demoOriginBeat = barStart * 4;
    const playerOriginBeat = (barStart + halfBars) * 4;
    const prepared = prepareItems(items);

    prepared.forEach((it, idx) => {
      leftSlots.push(createOnBeatSlot({
        id: nextSlotId++,
        side: 'left',
        role: 'demo',
        part: 1,
        groupId: gId,
        groupLabel: label,
        fishIndexInGroup: idx,
        groupSize: prepared.length,
        pattern: it.pattern,
        flameType: it.flameType,
        dir: it.dir,
        faces: it.faces,
        turnDirs: it.turnDirs,
        anchorBeat: demoOriginBeat + it.localAnchor,
      }));

      rightSlots.push(createOnBeatSlot({
        id: nextSlotId++,
        side: 'right',
        role: 'player',
        part: 1,
        groupId: gId,
        groupLabel: label,
        fishIndexInGroup: idx,
        groupSize: prepared.length,
        pattern: it.pattern,
        flameType: it.flameType,
        dir: it.dir,
        faces: it.faces,
        turnDirs: it.turnDirs,
        anchorBeat: playerOriginBeat + it.localAnchor,
      }));
    });

    groups.push({
      id: gId,
      part: 1,
      kind: 'practice',
      label,
      halfBars,
      startBeat: demoOriginBeat,
      playerStartBeat: playerOriginBeat,
      endBeat: (barStart + halfBars * 2) * 4,
      species: prepared.map((x) => x.species),
      flameTypes: prepared.map((x) => x.flameType),
    });
  }

  // Part 2 & Part 3 Group-Level Call-and-Response (halfBars = 3 or 4 bars Demo -> halfBars Player)
  function addComboGroup(part, bgmBarStart, halfBars, label, items) {
    const gId = nextGroupId++;
    const demoOriginBeat = PART1_BEATS + bgmBarStart * 4;
    const playerOriginBeat = PART1_BEATS + (bgmBarStart + halfBars) * 4;
    const prepared = prepareItems(items);

    prepared.forEach((it, idx) => {
      leftSlots.push(createOnBeatSlot({
        id: nextSlotId++,
        side: 'left',
        role: 'demo',
        part,
        groupId: gId,
        groupLabel: label,
        fishIndexInGroup: idx,
        groupSize: prepared.length,
        pattern: it.pattern,
        flameType: it.flameType,
        dir: it.dir,
        faces: it.faces,
        turnDirs: it.turnDirs,
        anchorBeat: demoOriginBeat + it.localAnchor,
      }));

      rightSlots.push(createOnBeatSlot({
        id: nextSlotId++,
        side: 'right',
        role: 'player',
        part,
        groupId: gId,
        groupLabel: label,
        fishIndexInGroup: idx,
        groupSize: prepared.length,
        pattern: it.pattern,
        flameType: it.flameType,
        dir: it.dir,
        faces: it.faces,
        turnDirs: it.turnDirs,
        anchorBeat: playerOriginBeat + it.localAnchor,
      }));
    });

    groups.push({
      id: gId,
      part,
      kind: 'group_call_response',
      label,
      halfBars,
      startBeat: demoOriginBeat,
      playerStartBeat: playerOriginBeat,
      endBeat: PART1_BEATS + (bgmBarStart + halfBars * 2) * 4,
      species: prepared.map((x) => x.species),
      flameTypes: prepared.map((x) => x.flameType),
    });
  }

  // Part 3 Grand Finale Side-by-Side Unison Sprint (100% locked to Bars 32..48 of Kitchen Party!)
  function addUnisonSprint(bgmBarStart, items) {
    const gId = nextGroupId++;
    const originBeat = PART1_BEATS + bgmBarStart * 4;
    const prepared = prepareItems(items);

    prepared.forEach((it, idx) => {
      leftSlots.push(createOnBeatSlot({
        id: nextSlotId++,
        side: 'left',
        role: 'unison_demo',
        part: 3,
        groupId: gId,
        groupLabel: 'Part 3 Finale Unison Sprint',
        fishIndexInGroup: idx,
        groupSize: prepared.length,
        pattern: it.pattern,
        flameType: it.flameType,
        dir: it.dir,
        faces: it.faces,
        turnDirs: it.turnDirs,
        anchorBeat: originBeat + it.localAnchor,
      }));

      rightSlots.push(createOnBeatSlot({
        id: nextSlotId++,
        side: 'right',
        role: 'unison_player',
        part: 3,
        groupId: gId,
        groupLabel: 'Part 3 Finale Unison Sprint',
        fishIndexInGroup: idx,
        groupSize: prepared.length,
        pattern: it.pattern,
        flameType: it.flameType,
        dir: it.dir,
        faces: it.faces,
        turnDirs: it.turnDirs,
        anchorBeat: originBeat + it.localAnchor,
      }));
    });

    groups.push({
      id: gId,
      part: 3,
      kind: 'unison_sprint',
      label: 'Part 3 Finale Unison Sprint',
      startBeat: originBeat,
      endBeat: BGM_END_BEAT,
      species: prepared.map((x) => x.species),
      flameTypes: prepared.map((x) => x.flameType),
    });
  }

  // =========================================================================
  // PART 1: Gentle 4/4 Practice Stage (Bars 0..12 = 5 fish, 14 hits — ZERO double-time!)
  //   Difficulty ramps smoothly from 1 type -> 1 type -> 2 types -> 1 type (all calm 645ms quarter notes):
  //   Bar  0      : 4-beat steady count-in (1 - 2 - 3 - 4)
  //   Bars 1..4   (2+2): [S_easy]   — 1 type (Red Salmon, A x 4 with generous breath)
  //   Bars 5..6   (1+1): [BQ]       — 1 type (Blue Butter Squid, D x 2 alone)
  //   Bars 7..10  (2+2): [Q, BQ]    — 2 types (Red Squid A x 2 -> Blue Squid D x 2)
  //   Bars 11..12 (1+1): [BS4]      — 1 type (Blue Butter Salmon, steady 1-2-3-4 quarter notes)
  //   Beats 52-53 : Resolved chord + 1 beat breath -> seamless Kitchen Party Bar 0!
  // =========================================================================
  addPracticeGroup(1,  2, 'Part 1 Practice 1 (Easy Red Salmon)',        [S_easy()]);
  addPracticeGroup(5,  1, 'Part 1 Practice 2 (Easy Blue Butter Squid)', [BQ()]);
  addPracticeGroup(7,  2, 'Part 1 Practice 3 (Slow Red + Blue Squid)',  [Q(), BQ()]);
  addPracticeGroup(11, 1, 'Part 1 Practice 4 (4/4 Blue Butter Salmon)', [BS4()]);

  // =========================================================================
  // PART 2: Progressive Call-and-Response (Bars 0..23 = 11 fish, 38 hits — strictly <= 3 types/group!)
  //   Bars  0.. 1: Clean 2-bar opening fanfare intro (grills empty!)
  //   Bars  2.. 7 (3+3): Group 1 (Easy, 2 types, 0 fast)   — [S4, BQ, S4] (all steady quarter notes!)
  //   Bars  8..15 (4+4): Group 2 (Easy+, 3 types, 0 fast)  — [BS4, BQ, S4, BS4] (Chorus 1 steady 4/4!)
  //   Bars 16..23 (4+4): Group 3 (Medium, 3 types, 1 fast) — [Q, Sf, BS4, BS4] (first funky burst + "HEY!" @ b=95!)
  // =========================================================================
  addComboGroup(2, 2, 3, 'Part 2 Group 1 (Easy Verse A — 2 Types)', [
    S4(), BQ(), S4(),
  ]);

  addComboGroup(2, 8, 4, 'Part 2 Group 2 (Brass Chorus 1 — 3 Types Steady)', [
    BS4(), BQ(), S4(), BS4(),
  ]);

  addComboGroup(2, 16, 4, 'Part 2 Group 3 (Groove Chorus 2 + HEY! — 3 Types)', [
    Q(), Sf(true), BS4(), BS4(),
  ]);

  // =========================================================================
  // PART 3: Half 2 + Breakdown + Progressive Unison Finale (Bars 24..48 = 23 fish, 74 hits)
  //   Every single group AND every 4-bar finale wave uses AT MOST 3 distinct fish types!
  //   Bars 24..31 (4+4): Group 4 (Medium+, 3 types: Red S, Red Q, Blue Q) — introduces mid-bar Q2->BQ2!
  //   Bars 32..48 (Unison Sprint, progressive 4-bar waves):
  //     Bars 32..35 (Breakdown, 2 types: Blue Q, Red S)         — calm BQ x 2 breath -> build -> 1 funky burst
  //     Bars 36..39 (Pre-Chorus, 3 types: Blue S, Blue Q, Red S)— steady drive -> 1 blue funky launch
  //     Bars 40..43 (Final Chorus A, 3 types: Blue S/Q, Red S)  — exciting brass stabs (BQf x 2) + BSf!
  //     Bars 44..48 (Grand Finale, 3 types: Red S/Q, Blue S)    — Qf x 2 -> BSf -> BSfin DEAD-ON Bar 48 Beat 1!
  //   GRAND TOTAL: 39 fish (20 Red A / 19 Blue D), 126 musical 4/4 hits — smooth low-to-high curve!
  // =========================================================================
  addComboGroup(3, 24, 4, 'Part 3 Group 4 (Half 2 Bounce — 3 Types)', [
    S4(), Q2(), BQ2(), S4(), Sf(true),
  ]);

  addUnisonSprint(32, [
    // Bars 32..35: Breakdown Breather -> Build (2 types: Blue Q, Red S; 12 hits)
    BQ(), BQ(), S4(), Sf(true),
    // Bars 36..39: Pre-Chorus Surge (3 types: Blue S, Blue Q, Red S; 14 hits)
    BS4(), BQ(), S4(true), BSf(true),
    // Bars 40..43: Final Brass Chorus A (3 types: Blue S, Blue Q, Red S; 16 hits)
    BS4(), BQf(), BQf(), S4(true), BSf(true),
    // Bars 44..48: Grand Finale Climax (3 types: Red S, Red Q, Blue S; 16 hits — Final Roast #4 @ b=192.0!)
    S4(), Qf(), Qf(), BSf(true), BSfin(),
  ]);

  return { leftSlots, rightSlots, groups };
}

// ===========================================================================
// Fish Visual State
// ===========================================================================
function createFishState(side) {
  return {
    side,
    species: 'salmon',
    flameType: 'red', // 'red' (regular) | 'blue' (buttered)
    pose: 'empty', // 'empty' | 'entering' | 'on_grill' | 'exiting'
    poseProgress: 0,
    face: 0,
    faceState: ['raw', 'raw', 'raw', 'raw'],
    expression: 'neutral', // 'neutral' | 'happy' | 'shocked'
    turn: null,
    fx: null,
    bubble: null, // { kind: 'happy' | 'shocked', startTime, dur }
    flame: 'none', // 'none' | 'big' | 'small'
    flameColor: 'red', // 'red' | 'blue' (reflects actual sprayed flame color!)
    torchRecoil: 0,
    scaleBounce: 0,
    activeSlotId: null,
  };
}

function resetFishForSlot(fish, species, pose, slotId, flameType = 'red') {
  fish.species = species;
  fish.flameType = flameType;
  fish.pose = pose;
  fish.poseProgress = pose === 'on_grill' ? 1 : 0;
  fish.face = 0;
  fish.faceState = ['raw', 'raw', 'raw', 'raw'];
  fish.expression = 'neutral';
  fish.turn = null;
  fish.fx = null;
  fish.bubble = null;
  fish.flame = 'none';
  fish.flameColor = flameType;
  fish.torchRecoil = 0;
  fish.scaleBounce = 0;
  fish.activeSlotId = slotId;
}

// ===========================================================================
// Web Audio Playback + Session Clock State
// ===========================================================================
const audio = new RoastWebAudio(BGM_URL);
const IN_SHARED_SHELL =
  typeof document !== 'undefined' &&
  !!document.getElementById('levelScreen') &&
  document.body?.dataset?.standalone === 'true';

let startupVersion = 0;
let mode = 'loading'; // 'loading' | 'ready' | 'booting' | 'playing' | 'tutorial' | 'finished'
let assetError = null;
let readyTime = 0;
let schedule = null;
let tutorialRun = null; // { lesson, phase, endBeat, finished, nextBar }
let sessionStartAudioTime = 0;
let nextPracticeBarToSchedule = 0;
let practiceEndingScheduled = false;
let bgmScheduled = false;
let manualSeekLock = false;
let manualSessionSec = 0;
let pausedAtSessionSec = null;
let manuallyPaused = false;
let userInputOffsetSec = 0;
let reducedMotion = false;
let eventSeq = 0;

const stats = {
  hits: 0,
  misses: 0,
  strays: 0,
  receiptExtras: 0,
  wrongFlames: 0,
  fishCompleted: 0,
  runsCompleted: 0,
  score: 0,
  combo: 0,
  totalNotes: 0,
  results: [],
  judgmentLabels: [],
  lastEvent: null,
};

function resetRunStats(sched) {
  stats.hits = 0;
  stats.misses = 0;
  stats.strays = 0;
  stats.receiptExtras = 0;
  stats.wrongFlames = 0;
  stats.fishCompleted = 0;
  stats.score = 0;
  stats.combo = 0;
  stats.results = [];
  stats.judgmentLabels = [];
  stats.lastEvent = null;
  stats.totalNotes = sched
    ? sched.rightSlots.reduce((sum, s) => sum + s.notes.length, 0)
    : 0;
}

function recordHit(tag) {
  stats.hits++;
  stats.combo++;
  stats.score += 100 + Math.min(10, stats.combo) * 10;
  stats.results.push('hit');
  stats.judgmentLabels.push('on-beat');
  stats.lastEvent = { id: `${++eventSeq}:${tag}`, label: 'on-beat' };
}

function recordMiss(tag, label = 'too-late') {
  stats.misses++;
  stats.combo = 0;
  stats.results.push('miss');
  stats.judgmentLabels.push(label);
  stats.lastEvent = { id: `${++eventSeq}:${tag}`, label };
}

function recordOffBeat(tag) {
  stats.strays++;
  stats.combo = 0;
  stats.lastEvent = { id: `${++eventSeq}:${tag}`, label: 'off-beat' };
}

const leftFish = createFishState('left');
const rightFish = createFishState('right');
let debugOverride = null;

function getSessionSec() {
  if (mode !== 'playing' && mode !== 'tutorial') return 0;
  if (manualSeekLock) return manualSessionSec;
  if (pausedAtSessionSec !== null) return pausedAtSessionSec;
  return Math.max(0, audio.now() - sessionStartAudioTime);
}

/**
 * Calibrated audio-to-visual and audio-to-input clock helpers:
 *   - Web Audio reports baseLatency + outputLatency (~50ms on Windows Chrome/Edge).
 *   - Display VSync (~25ms) and human anticipation + keyboard latency (~35ms) naturally
 *     offset part of that output buffer; advancing both clocks prevents the entire demo
 *     from feeling sluggish or late while staying locked to the audible beat.
 */
function getAudioOutputLatencySec() {
  if (manualSeekLock) return 0;
  const ac = audio.audioContext;
  if (!ac) return 0;
  const raw = (ac.baseLatency || 0) + (ac.outputLatency || 0);
  const est = raw > 0.005 ? raw : 0.042;
  return Math.max(0, Math.min(0.090, est));
}

function getVisualSessionSec() {
  if (manualSeekLock) return manualSessionSec;
  const lag = Math.max(0, getAudioOutputLatencySec() - VISUAL_ADVANCE_SEC);
  return Math.max(0, getSessionSec() - lag);
}

function getJudgeSessionSec() {
  if (manualSeekLock) return manualSessionSec;
  const lag = Math.max(0, getAudioOutputLatencySec() - JUDGE_ADVANCE_SEC);
  return Math.max(0, getSessionSec() - lag - userInputOffsetSec);
}

function getCurrentPart(beat) {
  if (beat < PART1_BEATS) return 1;
  if (beat < PART1_BEATS + 24 * 4) return 2;
  return 3;
}

function resetFutureScheduleFlags(fromSec) {
  if (!schedule) return;
  const clearSlots = (slots) => {
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      if (slot.phase === 'done') continue;
      if (slot.hopTimeSec >= fromSec - 0.05) {
        slot.hopSfxScheduled = false;
        slot.hopSfxPlayed = false;
      }
      for (let j = 0; j < slot.notes.length; j++) {
        const note = slot.notes[j];
        if (!note.fired && note.timeSec >= fromSec - 0.05) {
          note.sfxScheduled = false;
        }
        if (note.timeSec - (slot.turnLeadSec || TURN_LEAD_SEC) >= fromSec - 0.05) {
          note.turnScheduled = false;
        }
      }
    }
  };
  clearSlots(schedule.leftSlots);
  clearSlots(schedule.rightSlots);
}

async function startGame() {
  if (!assetsReady || mode === 'booting') return;
  const version = ++startupVersion;
  mode = 'booting';
  manuallyPaused = false;

  try {
    await audio.ensureBooted();
    if (version !== startupVersion) return;
    await audio.stopAll();
    if (version !== startupVersion) return;
  } catch (err) {
    console.error('Failed to load grill audio:', err);
    if (version === startupVersion) mode = 'ready';
    throw err;
  }

  schedule = buildThreePartSchedule();
  tutorialRun = null;
  resetRunStats(schedule);
  manualSeekLock = false;
  manualSessionSec = 0;
  pausedAtSessionSec = null;
  nextPracticeBarToSchedule = 0;
  practiceEndingScheduled = false;
  bgmScheduled = false;

  resetFishForSlot(leftFish, 'salmon', 'empty', null, 'red');
  resetFishForSlot(rightFish, 'salmon', 'empty', null, 'red');

  // Anchor unified session timeline 70ms ahead on Web Audio's sample clock
  sessionStartAudioTime = audio.now() + 0.07;
  pumpAudioLookahead(0);

  mode = 'playing';
}

async function startTutorialRound(lessonIdx = 0, phase = 'demo') {
  if (!assetsReady) return;
  const version = ++startupVersion;
  manuallyPaused = false;
  await audio.ensureBooted({ includeMusic: false });
  if (version !== startupVersion) return;
  await audio.stopAll();
  if (version !== startupVersion) return;

  const flameType = lessonIdx === 0 ? 'red' : 'blue';
  const side = phase === 'demo' ? 'left' : 'right';
  const slot = createOnBeatSlot({
    id: 1,
    side,
    role: phase === 'demo' ? 'demo' : 'player',
    part: 1,
    groupId: 1,
    groupLabel: lessonIdx === 0 ? 'Tutorial Red Flame' : 'Tutorial Blue Flame',
    fishIndexInGroup: 0,
    groupSize: 1,
    pattern: 'S_easy',
    flameType,
    dir: 1,
    faces: [0, 1, 2, 3],
    turnDirs: [0, 1, 1, 1],
    anchorBeat: 2.0, // Beat 0-1: 2-beat count-in, Beat 2: hop on, Beats 3-6: 4 roasts, Beat 7: silent exit!
  });

  schedule = {
    leftSlots: phase === 'demo' ? [slot] : [],
    rightSlots: phase === 'practice' ? [slot] : [],
    groups: [],
  };
  tutorialRun = {
    lesson: lessonIdx,
    phase,
    endBeat: 7.75,
    finished: false,
    nextBar: 0,
    totalBars: 2,
  };
  resetRunStats(schedule);
  manualSeekLock = false;
  manualSessionSec = 0;
  pausedAtSessionSec = null;

  resetFishForSlot(leftFish, 'salmon', 'empty', null, flameType);
  resetFishForSlot(rightFish, 'salmon', 'empty', null, flameType);

  sessionStartAudioTime = audio.now() + 0.08;
  pumpTutorialAudioLookahead(0);
  mode = 'tutorial';
}

function pumpTutorialAudioLookahead(nowSec) {
  if (manualSeekLock || !audio.ready || !schedule || !tutorialRun) return;
  const BAR_LOOKAHEAD = 2.8;
  const SFX_LOOKAHEAD = 0.22;

  while (tutorialRun.nextBar < tutorialRun.totalBars) {
    const barSec = tutorialRun.nextBar * 4 * NOMINAL_BEAT;
    if (barSec > nowSec + BAR_LOOKAHEAD) break;
    audio.schedulePracticeBar(sessionStartAudioTime + barSec, NOMINAL_BEAT, tutorialRun.nextBar);
    tutorialRun.nextBar++;
  }

  const scheduleTrack = (slots, isRight) => {
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      if (slot.phase === 'done') continue;
      const pan = isRight ? 0.28 : -0.28;
      if (!slot.hopSfxScheduled && slot.hopTimeSec <= nowSec + SFX_LOOKAHEAD && slot.hopTimeSec >= nowSec - 0.05) {
        slot.hopSfxScheduled = true;
        slot.hopSfxPlayed = true;
        audio.sfxEnterHop(pan, sessionStartAudioTime + slot.hopTimeSec);
      }
      if (!isRight) {
        for (let j = 0; j < slot.notes.length; j++) {
          const note = slot.notes[j];
          if (!note.turnScheduled && j > 0) {
            const turnSec = note.timeSec - (slot.turnLeadSec || TURN_LEAD_SEC);
            if (turnSec <= nowSec + SFX_LOOKAHEAD && turnSec >= nowSec - 0.05) {
              note.turnScheduled = true;
              audio.sfxTurn(note.dir, false, sessionStartAudioTime + turnSec);
            }
          }
          if (!note.sfxScheduled && note.timeSec <= nowSec + SFX_LOOKAHEAD && note.timeSec >= nowSec - 0.05) {
            note.sfxScheduled = true;
            audio.sfxTorchSear(note.idx, slot.species, false, sessionStartAudioTime + note.timeSec, slot.flameType);
          }
        }
      }
    }
  };
  scheduleTrack(schedule.leftSlots, false);
  scheduleTrack(schedule.rightSlots, true);
}

async function pauseGame() {
  if ((mode !== 'playing' && mode !== 'tutorial') || manuallyPaused) return;
  pausedAtSessionSec = getSessionSec();
  manuallyPaused = true;
  if (audio.ready) {
    await audio.stopAll();
    await audio.suspend();
  }
}

async function resumeGame() {
  if ((mode !== 'playing' && mode !== 'tutorial') || !manuallyPaused) return;
  const resumeSec = pausedAtSessionSec !== null ? pausedAtSessionSec : getSessionSec();
  if (audio.ready) {
    await audio.resume();
    const ac = audio.audioContext;
    if (ac && ac.state !== 'running') {
      throw new Error('Audio not running');
    }
  }
  manuallyPaused = false;
  pausedAtSessionSec = null;
  if (!manualSeekLock) {
    sessionStartAudioTime = audio.now() - resumeSec + 0.06;
    resetFutureScheduleFlags(resumeSec);
    if (mode === 'tutorial' && tutorialRun) {
      tutorialRun.nextBar = Math.min(tutorialRun.totalBars, Math.floor(resumeSec / (4 * NOMINAL_BEAT)));
      pumpTutorialAudioLookahead(resumeSec);
    } else {
      nextPracticeBarToSchedule = Math.min(PART1_GROOVE_BARS, Math.floor(resumeSec / (4 * NOMINAL_BEAT)));
      practiceEndingScheduled = resumeSec >= PART1_GROOVE_BARS * 4 * NOMINAL_BEAT;
      if (resumeSec >= BGM_START_SESSION_SEC) {
        bgmScheduled = true;
        const bgmOffset = Math.max(0, resumeSec - BGM_START_SESSION_SEC);
        audio.scheduleBgmStart(audio.now() + 0.06, bgmOffset);
      } else {
        bgmScheduled = false;
      }
      pumpAudioLookahead(resumeSec);
    }
  }
}

async function stopGame() {
  startupVersion++;
  manuallyPaused = false;
  pausedAtSessionSec = null;
  manualSeekLock = false;
  manualSessionSec = 0;
  tutorialRun = null;
  mode = assetsReady ? 'ready' : 'loading';
  readyTime = 0;
  resetRunStats(null);
  if (audio.ready) {
    await audio.stopAll();
  }
  resetFishForSlot(leftFish, 'salmon', 'entering', null, 'red');
  resetFishForSlot(rightFish, 'salmon', 'entering', null, 'red');
}

async function finishLevelAndResetToReady() {
  stats.runsCompleted++;
  manuallyPaused = false;
  manualSeekLock = false;
  pausedAtSessionSec = null;
  if (IN_SHARED_SHELL) {
    mode = 'finished';
    await audio.stopAll();
    return;
  }
  mode = 'ready';
  readyTime = 0;
  await audio.stopAll();
  resetFishForSlot(leftFish, 'salmon', 'entering', null, 'red');
  resetFishForSlot(rightFish, 'salmon', 'entering', null, 'red');
}

/**
 * Sample-accurate lookahead scheduler into Web Audio's scheduled buffer sources:
 *   1) Part 1 steady 93 BPM kitchen drum groove bars (Bars 0..13)
 *   2) Exact Kitchen Party-90bpm.mp3 start on the pickup into Bar 0
 *   3) Exact ON-BEAT Hop-On & Hop-Off cues for both grills (deduplicated during Unison Sprint!)
 *   4) Exact ON-BEAT Demo roast & subtle turn cues
 */
function pumpAudioLookahead(nowSec) {
  if (manualSeekLock || !audio.ready || !schedule) return;
  const BAR_LOOKAHEAD = 2.8;
  const SFX_LOOKAHEAD = 0.22;

  // 1) Part 1 steady kitchen groove bars (Bars 0..12), then single resolved ending chord on Beat 52!
  while (nextPracticeBarToSchedule < PART1_GROOVE_BARS) {
    const barSessionSec = nextPracticeBarToSchedule * 4 * NOMINAL_BEAT;
    if (barSessionSec > nowSec + BAR_LOOKAHEAD) break;
    const barAudioTime = sessionStartAudioTime + barSessionSec;
    audio.schedulePracticeBar(barAudioTime, NOMINAL_BEAT, nextPracticeBarToSchedule);
    nextPracticeBarToSchedule++;
  }
  const endingChordSec = PART1_GROOVE_BARS * 4 * NOMINAL_BEAT; // Beat 52
  if (!practiceEndingScheduled && endingChordSec <= nowSec + BAR_LOOKAHEAD) {
    practiceEndingScheduled = true;
    audio.schedulePracticeEndingHit(sessionStartAudioTime + endingChordSec);
  }

  // 2) Seamless BGM launch right on the pickup before BGM Bar 0
  if (!bgmScheduled && BGM_START_SESSION_SEC <= nowSec + BAR_LOOKAHEAD) {
    bgmScheduled = true;
    audio.scheduleBgmStart(sessionStartAudioTime + BGM_START_SESSION_SEC, 0);
  }

  // 3) Sample-accurate ON-BEAT Hop-On and Demo Roast cues (exit hop-off is silent!)
  const scheduleSlotCues = (slots, isRight) => {
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      if (slot.phase === 'done') continue;
      if (slot.hopTimeSec > nowSec + 1.5) break;

      // Deduplicate simultaneous Unison Sprint hop-in cues (let Left emit centered pan=0)
      const isUnisonRight = isRight && slot.role === 'unison_player';
      const pan = slot.role === 'unison_demo' ? 0 : (isRight ? 0.28 : -0.28);

      if (!slot.hopSfxScheduled && !isUnisonRight) {
        if (slot.hopTimeSec <= nowSec + SFX_LOOKAHEAD && slot.hopTimeSec >= nowSec - 0.05) {
          slot.hopSfxScheduled = true;
          slot.hopSfxPlayed = true;
          audio.sfxEnterHop(pan, sessionStartAudioTime + slot.hopTimeSec);
        }
      }

      if (!isRight) {
        for (let j = 0; j < slot.notes.length; j++) {
          const note = slot.notes[j];
          if (!note.turnScheduled && j > 0) {
            const turnSec = note.timeSec - (slot.turnLeadSec || TURN_LEAD_SEC);
            if (turnSec <= nowSec + SFX_LOOKAHEAD && turnSec >= nowSec - 0.05) {
              note.turnScheduled = true;
              audio.sfxTurn(note.dir, false, sessionStartAudioTime + turnSec);
            }
          }
          if (!note.sfxScheduled) {
            if (note.timeSec <= nowSec + SFX_LOOKAHEAD && note.timeSec >= nowSec - 0.05) {
              note.sfxScheduled = true;
              audio.sfxTorchSear(note.idx, slot.species, false, sessionStartAudioTime + note.timeSec, slot.flameType);
            }
          }
        }
      }
    }
  };

  scheduleSlotCues(schedule.leftSlots, false);
  scheduleSlotCues(schedule.rightSlots, true);
}

// ===========================================================================
// Fish Visual FX Helpers
// ===========================================================================
function triggerFishTurn(fish, toFace, dir, nowSec, durSec) {
  if (fish.face === toFace) return;
  let midFace = null;
  if (fish.species === 'squid' && fish.flameType !== 'blue') {
    midFace = dir >= 0 ? 1 : 3;
  }
  fish.turn = {
    fromFace: fish.face,
    toFace,
    dir: dir || 1,
    startTime: nowSec,
    dur: durSec,
    midFace,
  };
  fish.face = toFace;
  if (fish.fx && fish.fx.kind === 'charred') {
    fish.faceState[fish.fx.face] = 'raw';
  }
  fish.expression = 'neutral';
}

function triggerFishSear(fish, face, nowSec, slot = null, flameColor = null) {
  const bigDur = slot ? slot.bigFlameDur : BIG_FLAME_DUR;
  const smallDur = slot ? slot.smallFlameDur : SMALL_FLAME_DUR;
  const bubbleDur = slot ? slot.bubbleHappyDur : BUBBLE_HAPPY_DUR;
  fish.face = face;
  fish.turn = null;
  // Instant visual seared / melted-butter confirmation on the exact hit frame!
  fish.faceState[face] = 'seared';
  fish.fx = {
    kind: 'seared',
    face,
    startTime: nowSec,
    bigDur,
    smallDur,
    recoverAt: null,
  };
  fish.flame = 'big';
  fish.flameColor = flameColor || (slot ? slot.flameType : fish.flameType) || 'red';
  fish.torchRecoil = 1;
  fish.scaleBounce = 1;
  if (face === 0) {
    fish.expression = 'happy';
    fish.bubble = null;
  } else {
    fish.bubble = {
      kind: 'happy',
      startTime: nowSec,
      dur: bubbleDur,
    };
  }
}

function triggerFishChar(fish, face, nowSec, maxRecoverSec, slot = null, flameColor = null) {
  const bigDur = slot ? slot.bigFlameDur : BIG_FLAME_DUR;
  const smallDur = slot ? slot.smallFlameDur : SMALL_FLAME_DUR;
  const baseRecover = slot ? slot.charRecoverDur : CHAR_RECOVER_DUR;
  const baseBubble = slot ? slot.bubbleShockedDur : BUBBLE_SHOCKED_DUR;
  fish.face = face;
  fish.turn = null;
  fish.faceState[face] = 'charred';
  const minRec = slot && slot.isFast ? 0.12 : 0.18;
  const recoverDur = Math.min(baseRecover, Math.max(minRec, maxRecoverSec || baseRecover));
  fish.fx = {
    kind: 'charred',
    face,
    startTime: nowSec,
    bigDur,
    smallDur,
    recoverAt: nowSec + recoverDur,
  };
  fish.flame = 'big';
  fish.flameColor = flameColor || (slot ? slot.flameType : fish.flameType) || 'red';
  fish.torchRecoil = 1;
  fish.scaleBounce = 1;
  if (face === 0) {
    fish.expression = 'shocked';
    fish.bubble = null;
  } else {
    fish.bubble = {
      kind: 'shocked',
      startTime: nowSec,
      dur: Math.min(baseBubble, recoverDur),
    };
  }
}

function updateFishFX(fish, nowSec, dt) {
  fish.torchRecoil = Math.max(0, fish.torchRecoil - dt * 6.5);
  fish.scaleBounce = Math.max(0, fish.scaleBounce - dt * 5.8);

  if (fish.turn && nowSec - fish.turn.startTime >= fish.turn.dur) {
    fish.turn = null;
  }

  if (fish.bubble) {
    const bElapsed = nowSec - fish.bubble.startTime;
    if (bElapsed >= fish.bubble.dur || bElapsed < -0.5) {
      fish.bubble = null;
    }
  }

  if (!fish.fx) {
    fish.flame = 'none';
    return;
  }

  const elapsed = nowSec - fish.fx.startTime;
  const bigDur = fish.fx.bigDur || BIG_FLAME_DUR;
  const smallDur = fish.fx.smallDur || SMALL_FLAME_DUR;
  if (fish.fx.kind === 'seared') {
    if (elapsed < bigDur) {
      fish.flame = 'big';
    } else if (elapsed < bigDur + smallDur) {
      fish.flame = 'small';
      fish.faceState[fish.fx.face] = 'seared';
      if (fish.fx.face === 0) fish.expression = 'happy';
    } else {
      fish.flame = 'none';
      fish.faceState[fish.fx.face] = 'seared';
      if (fish.fx.face === 0) fish.expression = 'happy';
      fish.fx = null;
    }
  } else if (fish.fx.kind === 'charred') {
    const totalFlame = bigDur + smallDur;
    if (elapsed < bigDur) {
      fish.flame = 'big';
    } else if (elapsed < totalFlame) {
      fish.flame = 'small';
    } else {
      fish.flame = 'none';
    }
    if (nowSec >= fish.fx.recoverAt) {
      fish.faceState[fish.fx.face] = 'raw';
      if (fish.fx.face === 0) fish.expression = 'neutral';
      fish.flame = 'none';
      fish.scaleBounce = 0.65;
      fish.fx = null;
    }
  }
}

// ===========================================================================
// Dual-Flame Player Input (A / Left-Half = Red Flame, D / Right-Half = Blue Flame)
//   Beat H         : Hop-On (automatic, hands off)
//   Beats H+1..E-1 : Press A on regular fish (red), D on buttered fish (blue)
//                    Wrong flame OR off-beat/late -> charred (Figma Frames 59-64)
//   Beat E         : Hop-Off (automatic & silent, hands off!)
// ===========================================================================
function findJudgeableRightSlot(nowSec) {
  if (!schedule) return null;
  for (let i = 0; i < schedule.rightSlots.length; i++) {
    const slot = schedule.rightSlots[i];
    if (slot.phase === 'done') continue;
    const firstSec = slot.notes[0].timeSec;
    const lastSec = slot.notes[slot.notes.length - 1].timeSec;
    if (nowSec >= firstSec - slot.earlyWin && nowSec <= lastSec + slot.lateWin) {
      return { slot, index: i };
    }
  }
  return null;
}

function handlePlayerAction(action = 'red') {
  if (!assetsReady || manuallyPaused) return;
  if (mode === 'ready') {
    if (!IN_SHARED_SHELL) startGame();
    return;
  }
  const inTutorialPractice = mode === 'tutorial' && tutorialRun && tutorialRun.phase === 'practice' && !tutorialRun.finished;
  if ((mode !== 'playing' && !inTutorialPractice) || !schedule) return;

  // Normalize legacy aliases ('roast' -> 'red')
  const flameAction = action === 'blue' ? 'blue' : 'red';

  const judgeSec = getJudgeSessionSec();
  const visualSec = getVisualSessionSec();
  const found = findJudgeableRightSlot(judgeSec);
  if (!found) {
    if (mode === 'playing') stats.receiptExtras++;
    return; // Keep hands-off beats and native gameplay behavior unchanged.
  }
  const { slot } = found;

  // Prefer the closest unjudged roast note inside this slot's adaptive timing window
  const earlyWin = slot.earlyWin;
  const lateWin = slot.lateWin;
  const consumeWin = slot.consumeWin;
  let hitNote = null;
  let hitAbsDiff = Infinity;
  let closest = null;
  let minAbsDiff = Infinity;
  for (let i = 0; i < slot.notes.length; i++) {
    const n = slot.notes[i];
    if (n.result !== null) continue;
    const delta = judgeSec - n.timeSec; // negative = early, positive = late
    const absDiff = Math.abs(delta);
    if (absDiff < minAbsDiff) {
      minAbsDiff = absDiff;
      closest = n;
    }
    if (delta >= -earlyWin && delta <= lateWin && absDiff < hitAbsDiff) {
      hitAbsDiff = absDiff;
      hitNote = n;
    }
  }

  if (hitNote && flameAction === slot.flameType) {
    // ON-BEAT & MATCHING FLAME (A on regular / D on buttered)!
    hitNote.result = 'seared';
    recordHit(`roast-${slot.id}-${hitNote.idx}`);

    if (rightFish.pose !== 'on_grill' || rightFish.activeSlotId !== slot.id) {
      resetFishForSlot(rightFish, slot.species, 'on_grill', slot.id, slot.flameType);
    }
    if (rightFish.face !== hitNote.face) {
      rightFish.face = hitNote.face;
      rightFish.turn = null;
    }
    audio.sfxTorchSear(hitNote.idx, slot.species, true, null, flameAction);
    triggerFishSear(rightFish, hitNote.face, visualSec, slot, flameAction);
  } else if (hitNote && flameAction !== slot.flameType) {
    // WRONG FLAME ON BEAT (Figma Frames 59 & 62 -> 61 & 64): flashes wrong flame + chars!
    hitNote.result = 'charred';
    stats.wrongFlames++;
    recordMiss(`wrong-flame-${slot.id}-${hitNote.idx}`, 'off-beat');

    if (rightFish.pose !== 'on_grill' || rightFish.activeSlotId !== slot.id) {
      resetFishForSlot(rightFish, slot.species, 'on_grill', slot.id, slot.flameType);
    }
    if (rightFish.face !== hitNote.face) {
      rightFish.face = hitNote.face;
      rightFish.turn = null;
    }
    const pad = slot.isFast ? 0.06 : 0.12;
    const nextNote = slot.notes[hitNote.idx + 1];
    const nextTimeSec = nextNote ? nextNote.timeSec - pad : slot.exitTimeSec - (slot.isFast ? 0.05 : 0.08);
    const maxRecover = Math.max(slot.isFast ? 0.12 : 0.20, nextTimeSec - judgeSec);
    audio.sfxCharred();
    triggerFishChar(rightFish, hitNote.face, visualSec, maxRecover, slot, flameAction);
  } else {
    // OFF-BEAT PRESS (too early / too late between roast beats) -> CHARRED + BGM LPF duck, then recover!
    recordOffBeat(`stray-${flameAction}-${slot.id}`);
    const pad = slot.isFast ? 0.07 : 0.12;
    let nextTimeSec = slot.exitTimeSec - pad;
    if (closest && minAbsDiff <= consumeWin) {
      closest.result = 'charred';
      recordMiss(`stray-note-${slot.id}-${closest.idx}`, 'off-beat');
      if (rightFish.face !== closest.face) {
        rightFish.face = closest.face;
        rightFish.turn = null;
      }
      const nextNote = slot.notes[closest.idx + 1];
      if (nextNote) nextTimeSec = nextNote.timeSec - pad;
    } else {
      if (mode === 'playing') stats.receiptExtras++;
      if (closest && closest.timeSec > judgeSec) nextTimeSec = closest.timeSec - pad;
    }

    const maxRecover = Math.max(slot.isFast ? 0.12 : 0.20, nextTimeSec - judgeSec);
    audio.sfxCharred();
    triggerFishChar(rightFish, rightFish.face, visualSec, maxRecover, slot, flameAction);
  }

  // Immediate synchronous render so flame, seared/melted/charred fish, and recoil paint with zero extra-frame lag
  const beat = timeToBeat(visualSec);
  const beatPhase = ((beat % 1) + 1) % 1;
  render(visualSec, beatPhase);
}

// Backward-compatible alias
function handlePlayerPress(action = 'red') {
  handlePlayerAction(action);
}

// ===========================================================================
// Per-Grill Slot Track Updater (Auto On-Beat Hop-On / Dual-Flame Roast / Auto Silent Hop-Off)
// ===========================================================================
function updateGrillTrack(slots, fish, isPlayerSide, nowSec, beat) {
  let activeSlot = null;

  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];
    if (slot.phase === 'done') continue;

    if (beat >= slot.exitEndBeat) {
      if (isPlayerSide) {
        for (let k = 0; k < slot.notes.length; k++) {
          if (slot.notes[k].result === null) {
            slot.notes[k].result = 'charred';
            recordMiss(`sweep-${slot.id}-${k}`, 'too-late');
          }
        }
        stats.fishCompleted++;
      }
      slot.phase = 'done';
      if (fish.activeSlotId === slot.id) {
        fish.pose = 'empty';
        fish.flame = 'none';
        fish.fx = null;
        fish.bubble = null;
        fish.turn = null;
      }
      continue;
    }

    if (beat >= slot.enterStartBeat) {
      activeSlot = slot;
      break;
    } else {
      break;
    }
  }

  if (!activeSlot) {
    if (fish.pose !== 'empty') {
      fish.pose = 'empty';
      fish.flame = 'none';
      fish.fx = null;
      fish.bubble = null;
      fish.turn = null;
    }
    return null;
  }

  const slot = activeSlot;

  // Phase 1: ENTERING (Beats H .. H+enterDur; if player already hit Note 0 early, stay on grill!)
  if (beat < slot.hopEndBeat && !(isPlayerSide && slot.notes[0].result !== null)) {
    if (slot.phase !== 'entering' || fish.activeSlotId !== slot.id) {
      slot.phase = 'entering';
      resetFishForSlot(fish, slot.species, 'entering', slot.id, slot.flameType);
      if (!slot.hopSfxPlayed && !(isPlayerSide && slot.role === 'unison_player')) {
        slot.hopSfxPlayed = true;
        const pan = slot.role === 'unison_demo' ? 0 : (isPlayerSide ? 0.28 : -0.28);
        audio.sfxEnterHop(pan);
      }
    }

    const u = Math.max(0, Math.min(1, (beat - slot.hopBeat) / slot.enterDur));
    if (u < 0.28) {
      fish.pose = 'entering';
      fish.poseProgress = (u / 0.28) * 0.5;
    } else {
      fish.pose = 'entering';
      fish.poseProgress = 0.5 + ((u - 0.28) / 0.72) * 0.5;
    }
    return slot;
  }

  // Phase 2: ON GRILL (Beats H+enterDur .. E.00)
  if (beat < slot.exitBeat) {
    if (slot.phase !== 'active' || fish.activeSlotId !== slot.id) {
      slot.phase = 'active';
      if (fish.activeSlotId !== slot.id) {
        resetFishForSlot(fish, slot.species, 'on_grill', slot.id, slot.flameType);
      } else {
        fish.pose = 'on_grill';
        fish.poseProgress = 1;
      }
      fish.scaleBounce = 0.75;
    }

    if (!isPlayerSide) {
      // LEFT GRILL (Demo or Unison Partner): auto-turn before beat & auto-sear ON exact beat with red/blue flame!
      for (let j = 0; j < slot.notes.length; j++) {
        const note = slot.notes[j];
        if (j > 0 && slot.turnIdx < j && nowSec >= note.timeSec - slot.turnLeadSec) {
          slot.turnIdx = j;
          triggerFishTurn(fish, note.face, note.dir, nowSec, slot.turnDurSec);
          if (!note.turnScheduled) {
            note.turnScheduled = true;
            audio.sfxTurn(note.dir, false);
          }
        }
        if (!note.fired && nowSec >= note.timeSec) {
          note.fired = true;
          triggerFishSear(fish, note.face, nowSec, slot, slot.flameType);
          if (!note.sfxScheduled) {
            note.sfxScheduled = true;
            audio.sfxTorchSear(note.idx, slot.species, false, null, slot.flameType);
          }
        }
      }

      // After last roast finishes searing, turn happily back to Front right before silent Exit Beat E
      const lastNote = slot.notes[slot.notes.length - 1];
      if (lastNote.fired && nowSec > lastNote.timeSec + slot.bigFlameDur + slot.smallFlameDur + slot.recenterPadSec && !fish.fx) {
        if (fish.face !== 0) {
          triggerFishTurn(fish, 0, -slot.dir, nowSec, slot.turnDurSec);
        }
        fish.faceState[0] = 'seared';
        fish.expression = 'happy';
      }
    } else {
      // RIGHT GRILL (Player): auto-turns early before each roast beat; misses beyond slot.lateWin char & recover!
      for (let j = 0; j < slot.notes.length; j++) {
        const note = slot.notes[j];
        if (j > 0 && slot.turnIdx < j && nowSec >= note.timeSec - slot.turnLeadSec) {
          slot.turnIdx = j;
          if (note.result === null) {
            triggerFishTurn(fish, note.face, note.dir, nowSec, slot.turnDurSec);
            audio.sfxTurn(note.dir, true);
          }
        }
        if (note.result === null && nowSec > note.timeSec + slot.lateWin) {
          note.result = 'charred';
          recordMiss(`late-${slot.id}-${j}`, 'too-late');
          const nextNote = slot.notes[j + 1];
          const pad = slot.isFast ? 0.06 : 0.12;
          const nextTimeSec = nextNote ? nextNote.timeSec - pad : slot.exitTimeSec - (slot.isFast ? 0.05 : 0.08);
          const maxRecover = Math.max(slot.isFast ? 0.12 : 0.18, nextTimeSec - nowSec);
          triggerFishChar(fish, note.face, nowSec, maxRecover, slot, slot.flameType);
          audio.sfxCharred();
        }
      }

      // After player finishes last roast cleanly, turn back to Front before silent Exit Beat E
      const lastNote = slot.notes[slot.notes.length - 1];
      if (lastNote.result !== null && nowSec > lastNote.timeSec + slot.bigFlameDur + slot.smallFlameDur + slot.recenterPadSec && !fish.fx) {
        if (fish.face !== 0) {
          triggerFishTurn(fish, 0, -slot.dir, nowSec, slot.turnDurSec);
        }
        if (slot.notes[0].result === 'seared') {
          fish.faceState[0] = 'seared';
          fish.expression = 'happy';
        }
      }
    }
    return slot;
  }

  // Phase 3: EXITING (Beats E.00 .. E+exitDur — automatic silent hop-off on BOTH grills!)
  if (slot.phase !== 'exiting' || fish.activeSlotId !== slot.id) {
    slot.phase = 'exiting';
    if (fish.activeSlotId !== slot.id) {
      resetFishForSlot(fish, slot.species, 'exiting', slot.id, slot.flameType);
    } else {
      fish.pose = 'exiting';
    }
    fish.face = 0;
    fish.flame = 'none';
    fish.fx = null;
    fish.bubble = null;
    fish.turn = null;
    if (isPlayerSide) {
      const allSeared = slot.notes.every((n) => n.result === 'seared');
      fish.expression = allSeared ? 'happy' : 'neutral';
    } else {
      fish.expression = 'happy';
    }
  }
  const span = Math.max(0.05, slot.exitEndBeat - slot.exitBeat);
  fish.poseProgress = Math.max(0, Math.min(1, (beat - slot.exitBeat) / span));
  return slot;
}

function updateGame(audioNowSec, dt) {
  if (!schedule) return;
  if (mode === 'tutorial' && tutorialRun) {
    pumpTutorialAudioLookahead(audioNowSec);
    const visualSec = getVisualSessionSec();
    const beat = timeToBeat(visualSec);
    updateGrillTrack(schedule.leftSlots, leftFish, false, visualSec, beat);
    updateGrillTrack(schedule.rightSlots, rightFish, true, visualSec, beat);
    updateFishFX(leftFish, visualSec, dt);
    updateFishFX(rightFish, visualSec, dt);
    if (beat >= tutorialRun.endBeat) {
      tutorialRun.finished = true;
    }
    return;
  }

  pumpAudioLookahead(audioNowSec);

  // Calibrated speaker+display visual clock (advances visuals so eyes & ears lock 1:1)
  const visualSec = getVisualSessionSec();
  const beat = timeToBeat(visualSec);
  if (beat >= BGM_END_BEAT) {
    finishLevelAndResetToReady();
    return;
  }

  updateGrillTrack(schedule.leftSlots, leftFish, false, visualSec, beat);
  updateGrillTrack(schedule.rightSlots, rightFish, true, visualSec, beat);
  updateFishFX(leftFish, visualSec, dt);
  updateFishFX(rightFish, visualSec, dt);
}

// ===========================================================================
// Pixel-Accurate Figma Renderer (Zero Extra UI Buttons or Text!)
// ===========================================================================
function roundRectPath(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function getFishSheetAndKey(species, state, flameType = 'red') {
  if (state === 'charred') {
    return {
      sheet: species === 'salmon' ? images.salmonRaw : images.squidRaw,
      key: 'charred',
    };
  }
  if (flameType === 'blue') {
    return {
      sheet: species === 'salmon' ? images.butterSalmonSheet : images.butterSquidSheet,
      key: state === 'seared' ? 'butterSeared' : 'butterRaw',
    };
  }
  if (species === 'salmon') {
    return {
      sheet: state === 'seared' ? images.salmonSeared : images.salmonRaw,
      key: state,
    };
  }
  return {
    sheet: state === 'seared' ? images.squidSeared : images.squidRaw,
    key: state,
  };
}

function drawFish(fish, nowSec, beatPhase) {
  if (fish.pose === 'empty') return;

  const spec = SPRITES[fish.species];
  const isLeft = fish.side === 'left';

  let drawFace = fish.face;
  let drawState = fish.faceState[drawFace] || 'raw';
  let scaleX = 1;
  let scaleY = 1;
  let tilt = 0;
  let hopY = 0;
  let shakeX = 0;
  let alpha = 1;
  let faceAlpha = 1;
  let anchorX = isLeft ? spec.anchor.leftX : spec.anchor.rightX;
  let footY = spec.anchor.footY;
  let sizeMul = 1;
  let enterFaceRot = 0;

  if (fish.pose === 'entering') {
    const p = fish.poseProgress;
    if (p <= 0.5) {
      const t = p / 0.5;
      const ease = 1 - Math.pow(1 - t, 3);
      anchorX = isLeft ? spec.enterAnchor.leftX : spec.enterAnchor.rightX;
      footY = spec.enterAnchor.footY - (1 - ease) * 42;
      sizeMul = spec.enterAnchor.scaleMul * (0.90 + 0.10 * ease);
      alpha = 0.60 * ease;
      faceAlpha = 0.83;
      enterFaceRot = 3.66 * Math.PI / 180;
    } else {
      const t = (p - 0.5) / 0.5;
      const smooth = t * t * (3 - 2 * t);
      const startX = isLeft ? spec.enterAnchor.leftX : spec.enterAnchor.rightX;
      const endX = isLeft ? spec.anchor.leftX : spec.anchor.rightX;
      anchorX = startX + (endX - startX) * smooth;
      footY = spec.enterAnchor.footY + (spec.anchor.footY - spec.enterAnchor.footY) * smooth;
      hopY = -Math.sin(t * Math.PI) * 115;
      sizeMul = spec.enterAnchor.scaleMul + (1 - spec.enterAnchor.scaleMul) * smooth;
      alpha = 0.60 + 0.40 * Math.min(1, t * 1.6);
      faceAlpha = 0.83 + 0.17 * Math.min(1, t * 1.6);
      enterFaceRot = (1 - smooth) * 3.66 * Math.PI / 180;
      const air = Math.sin(t * Math.PI);
      scaleX = 1 - air * 0.06;
      scaleY = 1 + air * 0.08;
    }
  } else if (fish.pose === 'exiting') {
    const t = fish.poseProgress;
    const startX = isLeft ? spec.anchor.leftX : spec.anchor.rightX;
    const endX = isLeft ? spec.exitAnchor.leftX : spec.exitAnchor.rightX;
    const ease = 1 - Math.pow(1 - t, 2);
    anchorX = startX + (endX - startX) * ease;
    footY = spec.anchor.footY + (spec.exitAnchor.footY - spec.anchor.footY) * ease;
    hopY = -Math.sin(Math.min(1, t * 1.2) * Math.PI) * 64;
    sizeMul = 1 + (spec.exitAnchor.scaleMul - 1) * ease;
    alpha = t < 0.45 ? 1 - (t / 0.45) * 0.40 : Math.max(0, 0.60 * (1 - (t - 0.45) / 0.55));
    faceAlpha = 0.85;
  } else {
    const pulse = Math.pow(Math.max(0, 1 - beatPhase * 2.4), 2);
    scaleX *= 1 + pulse * 0.018;
    scaleY *= 1 - pulse * 0.022;

    if (fish.scaleBounce > 0) {
      const b = Math.sin(fish.scaleBounce * Math.PI);
      scaleX *= 1 + b * 0.065;
      scaleY *= 1 - b * 0.055;
    }

    if (fish.turn) {
      const tp = Math.min(1, Math.max(0, (nowSec - fish.turn.startTime) / fish.turn.dur));
      hopY -= Math.sin(tp * Math.PI) * 72;
      tilt = fish.turn.dir * Math.sin(tp * Math.PI) * (7.5 * Math.PI / 180);

      if (fish.species === 'squid' && fish.turn.midFace !== null) {
        if (tp < 0.34) {
          drawFace = fish.turn.fromFace;
          drawState = fish.faceState[drawFace] || 'raw';
          scaleX *= 1 - (tp / 0.34) * 0.52;
        } else if (tp < 0.66) {
          drawFace = fish.turn.midFace;
          drawState = fish.faceState[fish.turn.fromFace] === 'seared' ? 'seared' : 'raw';
          scaleX *= 0.85 + 0.15 * Math.sin(((tp - 0.34) / 0.32) * Math.PI);
        } else {
          drawFace = fish.turn.toFace;
          drawState = fish.faceState[drawFace] || 'raw';
          scaleX *= 0.48 + ((tp - 0.66) / 0.34) * 0.52;
        }
      } else {
        if (tp < 0.48) {
          drawFace = fish.turn.fromFace;
          drawState = fish.faceState[drawFace] || 'raw';
          scaleX *= 1 - (tp / 0.48) * 0.55;
        } else {
          drawFace = fish.turn.toFace;
          drawState = fish.faceState[drawFace] || 'raw';
          scaleX *= 0.45 + ((tp - 0.48) / 0.52) * 0.55;
        }
      }
    }

    if (fish.fx && fish.fx.kind === 'charred') {
      const elapsed = nowSec - fish.fx.startTime;
      if (elapsed < 0.28) {
        shakeX = Math.sin(elapsed * 85) * (1 - elapsed / 0.28) * 11;
      }
    }
  }

  const { sheet, key } = getFishSheetAndKey(fish.species, drawState, fish.flameType);
  const cell = spec[key] && spec[key][drawFace];
  if (!sheet || !cell) return;

  const baseScale = spec.scale[key] * sizeMul;
  const dw = cell.sw * baseScale;
  const dh = cell.sh * baseScale;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.translate(anchorX + shakeX, footY + hopY);
  ctx.rotate(tilt);
  ctx.scale(scaleX, scaleY);

  ctx.drawImage(sheet, cell.sx, cell.sy, cell.sw, cell.sh, -dw / 2, -dh, dw, dh);

  if (drawFace === 0) {
    const exprKey = drawState === 'charred' ? 'shocked' : fish.expression;
    const faceSpec = spec.faces[exprKey] || spec.faces.neutral;
    const crop = FACE_CROPS[exprKey] || FACE_CROPS.neutral;
    const faceImg = images[crop.asset];
    if (faceImg) {
      const fw = crop.sw * faceSpec.scale * sizeMul;
      const fh = crop.sh * faceSpec.scale * sizeMul;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha * faceAlpha));
      ctx.translate(faceSpec.dx * sizeMul, faceSpec.dy * sizeMul);
      ctx.rotate(faceSpec.rot + enterFaceRot);
      ctx.drawImage(faceImg, crop.sx, crop.sy, crop.sw, crop.sh, -fw / 2, -fh / 2, fw, fh);
      ctx.restore();
    }
  }

  ctx.restore();
}

function drawTorch(side, recoil) {
  const img = images.torchSheet;
  if (!img) return;
  const base = side === 'left' ? TORCH_SPEC.leftCenter : TORCH_SPEC.rightCenter;
  const kick = recoil * 8;
  const ox = -Math.cos(TORCH_SPEC.recoilAngle) * kick;
  const oy = -Math.sin(TORCH_SPEC.recoilAngle) * kick;

  ctx.save();
  ctx.translate(base.x + ox, base.y + oy);
  ctx.rotate(TORCH_SPEC.rot);
  ctx.drawImage(
    img,
    TORCH_SRC.sx, TORCH_SRC.sy, TORCH_SRC.sw, TORCH_SRC.sh,
    -TORCH_SPEC.w / 2, -TORCH_SPEC.h / 2, TORCH_SPEC.w, TORCH_SPEC.h
  );
  ctx.restore();

  if (side === 'right' && images.youLabel) {
    ctx.save();
    ctx.translate(YOU_SPEC.cx + ox, YOU_SPEC.cy + oy);
    ctx.rotate(YOU_SPEC.rot);
    ctx.drawImage(
      images.youLabel,
      -YOU_SPEC.w / 2, -YOU_SPEC.h / 2,
      YOU_SPEC.w, YOU_SPEC.h
    );
    ctx.restore();
  }
}

function drawFlame(side, flameStage, flameColor, recoil, nowSec) {
  if (flameStage === 'none') return;
  const isBlue = flameColor === 'blue';
  const img = isBlue ? images.flameBlueSheet : images.flameSheet;
  if (!img) return;

  const spec = isBlue
    ? (flameStage === 'big' ? FLAME_BLUE_BIG : FLAME_BLUE_SMALL)
    : (flameStage === 'big' ? FLAME_BIG : FLAME_SMALL);
  const base = side === 'left' ? spec.leftCenter : spec.rightCenter;
  const kick = recoil * 8;
  const ox = -Math.cos(TORCH_SPEC.recoilAngle) * kick;
  const oy = -Math.sin(TORCH_SPEC.recoilAngle) * kick;
  const flicker = 1 + Math.sin(nowSec * 72 + (side === 'left' ? 0 : 1.7)) * 0.03;

  ctx.save();
  ctx.translate(base.x + ox, base.y + oy);
  ctx.rotate(spec.rot);
  ctx.scale(flicker, 1 + (flicker - 1) * 0.5);
  ctx.drawImage(
    img,
    spec.src.sx, spec.src.sy, spec.src.sw, spec.src.sh,
    -spec.w / 2, -spec.h / 2, spec.w, spec.h
  );
  ctx.restore();
}

function drawBubble(fish, nowSec) {
  const b = fish.bubble;
  if (!b || fish.pose !== 'on_grill') return;
  const bubbleImg = images.speechBubble;
  if (!bubbleImg) return;

  const elapsed = Math.max(0, nowSec - b.startTime);
  if (elapsed >= b.dur) return;

  const pos = fish.side === 'left' ? BUBBLE_SPEC.left : BUBBLE_SPEC.right;
  const fadeOutDur = Math.min(0.065, b.dur * 0.25);

  let scale = 1;
  let alpha = 1;
  let shakeX = 0;
  let rot = 0;

  if (elapsed < 0.055) {
    // Snappy spring pop-in (already 0.78 scale / 0.90 alpha on frame 0!)
    const u = elapsed / 0.055;
    const ease = 1 - Math.pow(1 - u, 3);
    scale = 0.78 + 0.29 * ease; // 0.78 -> 1.07 overshoot
    alpha = 0.90 + 0.10 * ease;
  } else if (elapsed < 0.115) {
    const u = (elapsed - 0.055) / 0.060;
    scale = 1.07 - 0.07 * (u * u * (3 - 2 * u)); // settle 1.07 -> 1.00
  }

  if (elapsed > b.dur - fadeOutDur) {
    const u = Math.max(0, Math.min(1, (elapsed - (b.dur - fadeOutDur)) / fadeOutDur));
    alpha *= 1 - u;
    scale *= 1 - 0.14 * u;
  }

  if (b.kind === 'shocked' && elapsed < 0.24) {
    const decay = 1 - elapsed / 0.24;
    shakeX = Math.sin(elapsed * 88) * decay * 7.5;
    rot = Math.sin(elapsed * 72) * decay * (2.6 * Math.PI / 180);
  }

  const px = BUBBLE_SPEC.pivot.x;
  const py = BUBBLE_SPEC.pivot.y;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.translate(pos.x + px + shakeX, pos.y + py);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.translate(-px, -py);

  ctx.drawImage(bubbleImg, 0, 0, BUBBLE_SPEC.w, BUBBLE_SPEC.h);

  const faceSpec = BUBBLE_SPEC.faces[b.kind] || BUBBLE_SPEC.faces.happy;
  const crop = FACE_CROPS[b.kind] || FACE_CROPS.happy;
  const faceImg = images[crop.asset];
  if (faceImg) {
    const fw = crop.sw * faceSpec.scale;
    const fh = crop.sh * faceSpec.scale;
    ctx.drawImage(
      faceImg,
      crop.sx, crop.sy, crop.sw, crop.sh,
      faceSpec.dx - fw / 2, faceSpec.dy - fh / 2, fw, fh
    );
  }

  ctx.restore();
}

function render(nowSec, beatPhase) {
  ctx.clearRect(0, 0, STAGE_W, STAGE_H);

  ctx.save();
  roundRectPath(0, 0, STAGE_W, STAGE_H, STAGE_RADIUS);
  ctx.fillStyle = BG_COLOR;
  ctx.fill();
  ctx.clip();

  // Presentation only: leave the native chart, poses and judgment coordinates
  // untouched. Raise the grill/fish assembly above the existing footer HUD.
  const grillFishOffsetY = -125;
  ctx.save();
  ctx.translate(0, grillFishOffsetY);
  if (images.grillLeft) {
    ctx.drawImage(images.grillLeft, GRILL_LEFT.x, GRILL_LEFT.y, GRILL_LEFT.w, GRILL_LEFT.h);
  }
  if (images.grillRight) {
    ctx.drawImage(images.grillRight, GRILL_RIGHT.x, GRILL_RIGHT.y, GRILL_RIGHT.w, GRILL_RIGHT.h);
  }

  drawFish(leftFish, nowSec, beatPhase);
  drawFish(rightFish, nowSec, beatPhase);
  ctx.restore();

  // Tilt each torch and its attached label/flame together, with a much smaller
  // vertical shift than the fish. Flame timing and recoil remain native.
  for (const fish of [leftFish, rightFish]) {
    const pivot = fish.side === 'left' ? TORCH_SPEC.leftCenter : TORCH_SPEC.rightCenter;
    ctx.save();
    ctx.translate(pivot.x, pivot.y - 76);
    ctx.rotate(-12 * Math.PI / 180);
    ctx.translate(-pivot.x, -pivot.y);
    const torchScale = 0.828; // A further 10% reduction from the previous 0.92.
    ctx.save();
    ctx.translate(pivot.x, pivot.y);
    ctx.scale(torchScale, torchScale);
    ctx.translate(-pivot.x, -pivot.y);
    drawTorch(fish.side, fish.torchRecoil);
    ctx.restore();
    // Keep the existing flame size; only move its origin with the smaller nozzle.
    const nozzle = fish.side === 'left' ? FLAME_SMALL.leftCenter : FLAME_SMALL.rightCenter;
    ctx.translate((nozzle.x - pivot.x) * (torchScale - 1),
      (nozzle.y - pivot.y) * (torchScale - 1));
    drawFlame(fish.side, fish.flame, fish.flameColor, fish.torchRecoil, nowSec);
    ctx.restore();
  }

  ctx.save();
  ctx.translate(0, grillFishOffsetY);
  drawBubble(leftFish, nowSec);
  drawBubble(rightFish, nowSec);
  ctx.restore();

  ctx.restore();
}

// ===========================================================================
// Main Loop & Input Listeners (Space / Click / Tap / Enter / Z / J / K)
// ===========================================================================
let lastMs = 0;
function frame(ms) {
  requestAnimationFrame(frame);
  const dt = lastMs ? Math.min(0.05, (ms - lastMs) / 1000) : 0.016;
  lastMs = ms;

  if (!assetsReady) {
    render(0, 0);
    return;
  }

  if (debugOverride) {
    render(debugOverride.nowSec || 0, 0);
    return;
  }

  if (mode === 'ready' || mode === 'booting') {
    readyTime += dt;
    if (readyTime < 0.45) {
      leftFish.pose = 'entering';
      rightFish.pose = 'entering';
      leftFish.poseProgress = (readyTime / 0.45) * 0.5;
      rightFish.poseProgress = (readyTime / 0.45) * 0.5;
    } else if (readyTime < 0.85) {
      leftFish.pose = 'entering';
      rightFish.pose = 'entering';
      const p = (readyTime - 0.45) / 0.40;
      leftFish.poseProgress = 0.5 + p * 0.5;
      rightFish.poseProgress = 0.5 + p * 0.5;
    } else {
      if (leftFish.pose !== 'on_grill') {
        leftFish.pose = 'on_grill';
        rightFish.pose = 'on_grill';
        leftFish.scaleBounce = 0.8;
        rightFish.scaleBounce = 0.8;
      }
      updateFishFX(leftFish, readyTime, dt);
      updateFishFX(rightFish, readyTime, dt);
    }
    const idlePhase = (readyTime / NOMINAL_BEAT) % 1;
    render(readyTime, idlePhase);
  } else if (mode === 'playing' || mode === 'tutorial') {
    if (!manuallyPaused) {
      const audioNowSec = getSessionSec();
      updateGame(audioNowSec, dt);
    }
    const visualSec = getVisualSessionSec();
    const beat = timeToBeat(visualSec);
    const beatPhase = ((beat % 1) + 1) % 1;
    render(visualSec, beatPhase);
  } else if (mode === 'finished') {
    render(beatToTime(BGM_END_BEAT), 0);
  }
}

function flameAt(x) {
  const {left, width} = canvas.getBoundingClientRect();
  return x < left + width / 2 ? 'red' : 'blue';
}

window.MobileGestures?.bind(canvas, {
  active: () => window.MobileGestures.isIOSApp() && mode === 'playing' && !manuallyPaused && !window.HUDConfirm?.isOpen,
  onTap: (x) => handlePlayerAction(flameAt(x)),
});
canvas.addEventListener('pointerdown', (e) => {
  if (window.MobileGestures?.isIOSApp()) return;
  if (e.button !== undefined && e.button !== 0) return;
  if (manuallyPaused) return;
  if (mode === 'tutorial' || window.RoastTutorial?.active) return;
  if (IN_SHARED_SHELL && mode !== 'playing') return;
  e.preventDefault();
  canvas.focus({ preventScroll: true });
  if (mode === 'ready') {
    startGame();
    return;
  }
  if (mode !== 'playing') return;
  handlePlayerAction(flameAt(e.clientX));
});

document.addEventListener('keydown', (e) => {
  if (e.repeat || manuallyPaused) return;
  if (mode === 'tutorial' || window.RoastTutorial?.active) return;
  if (e.target && e.target.closest && e.target.closest('button, input, a')) return;
  if (mode === 'ready') {
    if (IN_SHARED_SHELL) return;
    if (
      e.code === 'KeyA' ||
      e.code === 'KeyD' ||
      e.code === 'ArrowLeft' ||
      e.code === 'ArrowRight' ||
      e.code === 'Space' ||
      e.code === 'Enter'
    ) {
      e.preventDefault();
      startGame();
    }
    return;
  }
  if (mode !== 'playing') return;
  if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
    e.preventDefault();
    handlePlayerAction('red');
  } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
    e.preventDefault();
    handlePlayerAction('blue');
  }
});

// Cleanly pause & resume Web Audio timeline when tab loses/regains visibility
document.addEventListener('visibilitychange', async () => {
  if (mode !== 'playing' || manualSeekLock || manuallyPaused) return;
  if (document.hidden) {
    pausedAtSessionSec = getSessionSec();
    await audio.stopAll();
    await audio.suspend();
  } else if (pausedAtSessionSec !== null) {
    const resumeSec = pausedAtSessionSec;
    await audio.resume();
    sessionStartAudioTime = audio.now() - resumeSec + 0.06;
    pausedAtSessionSec = null;
    resetFutureScheduleFlags(resumeSec);

    nextPracticeBarToSchedule = Math.min(PART1_GROOVE_BARS, Math.floor(resumeSec / (4 * NOMINAL_BEAT)));
    practiceEndingScheduled = resumeSec >= PART1_GROOVE_BARS * 4 * NOMINAL_BEAT;
    if (resumeSec >= BGM_START_SESSION_SEC) {
      bgmScheduled = true;
      const bgmOffset = Math.max(0, resumeSec - BGM_START_SESSION_SEC);
      audio.scheduleBgmStart(audio.now() + 0.06, bgmOffset);
    } else {
      bgmScheduled = false;
    }
  }
});

// Preload all 12 local Figma PNG assets
Promise.all(
  Object.entries(ASSET_MANIFEST).map(
    ([key, src]) =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          images[key] = img;
          resolve();
        };
        img.onerror = () => reject(new Error('Failed to load ' + src));
        img.src = src;
      })
  )
).then(() => {
  assetsReady = true;
  mode = 'ready';
  readyTime = 0;
  resetFishForSlot(leftFish, 'salmon', 'entering', null);
  resetFishForSlot(rightFish, 'salmon', 'entering', null);
}).catch((err) => {
  assetError = err ? String(err.message || err) : 'Artwork could not load';
  console.error('[Level04 asset error]', assetError);
});

// Internal verification & shared-shell integration hook (zero visual footprint)
window.__roastGame = {
  audio,
  get state() {
    const sec = mode === 'playing' ? getSessionSec() : 0;
    const beat = mode === 'playing' ? timeToBeat(sec) : 0;
    return {
      assetsReady,
      assetError,
      mode,
      paused: manuallyPaused,
      bpm: BGM_BPM,
      part: mode === 'playing' ? getCurrentPart(beat) : 0,
      timeSec: sec,
      bgmSec: Math.max(0, sec - BGM_START_SESSION_SEC),
      beat,
      bgmBeat: beat - PART1_BEATS,
      timing: {
        audioOutputLatencyMs: Number((getAudioOutputLatencySec() * 1000).toFixed(1)),
        visualLagMs: Number((Math.max(0, getAudioOutputLatencySec() - VISUAL_ADVANCE_SEC) * 1000).toFixed(1)),
        judgeLagMs: Number((Math.max(0, getAudioOutputLatencySec() - JUDGE_ADVANCE_SEC) * 1000).toFixed(1)),
        userOffsetMs: Math.round(userInputOffsetSec * 1000),
        earlyWindowMs: Math.round(HIT_EARLY_WINDOW * 1000),
        lateWindowMs: Math.round(HIT_LATE_WINDOW * 1000),
        fastEarlyWindowMs: Math.round(FAST_EARLY_WINDOW * 1000),
        fastLateWindowMs: Math.round(FAST_LATE_WINDOW * 1000),
      },
      stats: { ...stats, results: [...stats.results] },
      audio: audio.getDebugInfo(),
      schedule,
      leftFish,
      rightFish,
    };
  },
  prepareAudio: () => audio.prepareAudio(),
  start: startGame,
  stop: stopGame,
  pause: pauseGame,
  resume: resumeGame,
  applySettings(values) {
    if (!values) return;
    if (typeof values.music === 'number' || typeof values.sfx === 'number') {
      audio.setMix({
        music: typeof values.music === 'number' ? values.music / 100 : undefined,
        sfx: typeof values.sfx === 'number' ? values.sfx / 100 : undefined,
      });
    }
    if (typeof values.offset === 'number' && Number.isFinite(values.offset)) {
      userInputOffsetSec = values.offset / 1000;
    }
    if (typeof values.motion === 'boolean') {
      reducedMotion = values.motion;
    }
  },
  setMuted(value) {
    audio.setMix({ muted: !!value });
  },
  getSnapshot() {
    const visualSec = mode === 'playing' ? getVisualSessionSec() : 0;
    const beat = mode === 'playing' ? timeToBeat(visualSec) : 0;
    return {
      score: stats.score,
      hits: stats.hits,
      total: stats.totalNotes,
      combo: stats.combo,
      results: stats.results,
      judgmentLabels: stats.judgmentLabels,
      progress: mode === 'finished' ? 1 : (mode === 'playing' ? Math.max(0, Math.min(1, beat / BGM_END_BEAT)) : 0),
      finished: mode === 'finished',
      event: stats.lastEvent,
    };
  },
  startTutorialRound,
  getTutorialState() {
    if (mode !== 'tutorial' || !tutorialRun || !schedule) return null;
    const slot = tutorialRun.phase === 'demo' ? schedule.leftSlots[0] : schedule.rightSlots[0];
    const visualSec = getVisualSessionSec();
    const beat = timeToBeat(visualSec);
    return {
      active: true,
      lesson: tutorialRun.lesson,
      phase: tutorialRun.phase,
      finished: tutorialRun.finished,
      paused: manuallyPaused,
      beat,
      endBeat: tutorialRun.endBeat,
      notes: slot
        ? slot.notes.map((n) => ({
            beat: n.beat,
            fired: !!n.fired,
            result: tutorialRun.phase === 'demo' ? (n.fired ? 'seared' : null) : n.result,
          }))
        : [],
      extra: stats.strays,
      event: stats.lastEvent,
    };
  },
  tutorialInput: (action) => handlePlayerAction(action),
  press: handlePlayerPress,
  pressA: () => handlePlayerAction('red'),
  pressD: () => handlePlayerAction('blue'),
  beatToTime,
  timeToBeat,
  seekToBeat(b) {
    if (mode !== 'playing' && mode !== 'tutorial') return;
    const t = Math.max(0, beatToTime(b));
    manualSeekLock = true;
    manualSessionSec = t;
    updateGame(t, 0.016);
  },
  setDebugPose(cfg) {
    if (!cfg) {
      debugOverride = null;
      return;
    }
    debugOverride = { nowSec: cfg.nowSec || 0 };
    const apply = (fish, s) => {
      if (!s) return;
      fish.species = s.species || 'salmon';
      fish.flameType = s.flameType || 'red';
      fish.pose = s.pose || 'on_grill';
      fish.poseProgress = s.poseProgress ?? 1;
      fish.face = s.face ?? 0;
      fish.faceState = s.faceState || ['raw', 'raw', 'raw', 'raw'];
      fish.expression = s.expression || 'neutral';
      fish.flame = s.flame || 'none';
      fish.flameColor = s.flameColor || fish.flameType;
      fish.torchRecoil = s.torchRecoil || 0;
      fish.scaleBounce = 0;
      fish.turn = null;
      fish.fx = null;
      fish.bubble = s.bubble ? { startTime: -0.14, dur: BUBBLE_HAPPY_DUR, ...s.bubble } : null;
    };
    apply(leftFish, cfg.left);
    apply(rightFish, cfg.right);
    render(debugOverride.nowSec, 0);
  },
};

requestAnimationFrame(frame);
