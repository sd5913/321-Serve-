import { RoastSuperSonicAudio } from './audio-supersonic.js';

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
    scale: { raw: 1.0536, charred: 1.0238, seared: 0.723 },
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
    scale: { raw: 1.0771, charred: 1.0771, seared: 0.7102 },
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
  grillLeft:     'assets/grill-left.png',
  grillRight:    'assets/grill-right.png',
  torchSheet:    'assets/torch-sheet.png',
  flameSheet:    'assets/flame-sheet.png',
  salmonRaw:     'assets/salmon-raw-sheet.png',
  salmonSeared:  'assets/salmon-seared-sheet.png',
  squidRaw:      'assets/squid-raw-sheet.png',
  squidSeared:   'assets/squid-seared-sheet.png',
  faceSheet:     'assets/face-sheet.png',
  faceShocked:   'assets/face-shocked-sheet.png',
  speechBubble:  'assets/speech-bubble.png',
  youLabel:      'assets/you-label.png',
};

const BGM_URL = './assets/Kitchen%20Party-90bpm.mp3';
const images = {};
let assetsReady = false;

// ===========================================================================
// Unified Continuous Clock — Exact FULL-BEAT Match to Kitchen Party-90bpm.mp3 (93.000 BPM)
//
//   Part 1 (NO main BGM — SuperSonic live 93.000 BPM kitchen groove):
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

// Gameplay timing constants (93.00 BPM -> 1 beat = 645ms; early-friendly & snappy!)
const HIT_EARLY_WINDOW = 0.265;    // 265ms early tolerance (catches natural anticipation cleanly)
const HIT_LATE_WINDOW  = 0.205;    // 205ms late tolerance (265 + 205 = 470ms < 645ms beat)
const CONSUME_MISS_WINDOW = 0.265; // off-beat presses between beats char cleanly
const BIG_FLAME_DUR = 0.110;       // Snappy big flame burst phase
const SMALL_FLAME_DUR = 0.130;     // Crisp small flame tail
const CHAR_RECOVER_DUR = 0.340;    // Charred -> recover back to raw
const BUBBLE_HAPPY_DUR = 0.320;    // Side/back happy expression bubble duration (~half beat)
const BUBBLE_SHOCKED_DUR = 0.340;  // Side/back fail expression bubble duration (matches char shake)
const TURN_LEAD_SEC = 0.280;       // Fish finishes turning before early hit window peaks
const TURN_DUR_SEC = 0.140;        // Fast crisp turn animation
const VISUAL_ADVANCE_SEC = 0.025;  // Compensates VSync/display pipeline so visuals lock to heard beats
const JUDGE_ADVANCE_SEC = 0.035;   // Compensates input dispatch + human beat anticipation (NMA)

// ===========================================================================
// STRICTLY ON-BEAT FISH GRAMMAR (ALL 3 ACTIONS START DEAD-ON INTEGER BEATS!):
//
//   SQUID  (4 beats):
//     Beat H + 0 : 跳上来 (HOP ON!)  — visual + audio start ON H.00 (220ms snappy hop), hands off!
//     Beat H + 1 : 喷火 1 (烤正面)   — HIT! (onset ON H+1.00, 285ms flame)
//     Beat H + 2 : 喷火 2 (烤背面)   — HIT! (onset ON H+2.00, 285ms flame)
//     Beat H + 3 : 跳下去 (HOP OFF!) — visual + audio start ON H+3.00 (220ms snappy hop), hands off!
//
//   SALMON (6 beats):
//     Beat H + 0 : 跳上来 (HOP ON!)  — visual + audio start ON H.00 (220ms snappy hop), hands off!
//     Beat H + 1 : 喷火 1 (烤正面)   — HIT!
//     Beat H + 2 : 喷火 2 (烤侧 1)   — HIT!
//     Beat H + 3 : 喷火 3 (烤背面)   — HIT!
//     Beat H + 4 : 喷火 4 (烤侧 2)   — HIT!
//     Beat H + 5 : 跳下去 (HOP OFF!) — visual + audio start ON H+5.00 (220ms snappy hop), hands off!
//
//   Every single action (跳上, 喷火, 跳下) has IDENTICAL 1.000-beat onset-to-onset timing
//   and IDENTICAL ~220-285ms snappy impulse length — zero early-fade timing distortion!
// ===========================================================================
const ENTER_DUR = 0.34; // snappy ~220ms hop-on starting DEAD-ON hopBeat (H.00 -> H+0.34)
const EXIT_DUR  = 0.34; // snappy ~220ms hop-off starting DEAD-ON exitBeat (E.00 -> E+0.34)
const SHOVE_DUR = 0.46; // ~297ms Frame 37-42 shove-off entrance (lands before Note 0 early window!)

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

function fishBeatLength(species) {
  return species === 'salmon' ? 6 : 4;
}

function createOnBeatSlot({
  id, side, role, part, groupId, groupLabel,
  fishIndexInGroup, groupSize, species, dir, faces, turnDirs, hopBeat,
}) {
  const isPlayer = side === 'right';
  const roastOffsets = species === 'salmon' ? [1, 2, 3, 4] : [1, 2];
  const exitBeat = hopBeat + (species === 'salmon' ? 5 : 3);

  const notes = roastOffsets.map((off, idx) => {
    const absBeat = hopBeat + off;
    return {
      beat: absBeat,
      timeSec: beatToTime(absBeat),
      face: faces[idx],
      dir: turnDirs[idx],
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
    species,
    dir,
    hopBeat,                           // EXACT integer beat of 跳上来 (onset!)
    hopTimeSec: beatToTime(hopBeat),
    enterStartBeat: hopBeat,           // Visuals start DEAD-ON hopBeat (zero early fade!)
    hopEndBeat: hopBeat + ENTER_DUR,   // Snappy 220ms hop lands cleanly by H + 0.34
    exitBeat,                          // EXACT integer beat of 跳下去 (onset!)
    exitTimeSec: beatToTime(exitBeat),
    exitEndBeat: exitBeat + EXIT_DUR,  // Snappy 220ms exit completes by E + 0.34
    notes,                             // EXACT integer beats of 喷火烤鱼 (A)!
    hasNextInGroup: fishIndexInGroup < groupSize - 1, // true => missed D triggers Frame 37-42 shove!
    // runtime flags
    phase: 'pending', // 'pending' | 'entering' | 'active' | 'exiting' | 'done'
    turnIdx: -1,
    exitResult: isPlayer ? null : undefined, // null | 'hopped' | 'missed'
    exitAnimStartSec: null,
    shoveEntrance: false,
    hopSfxScheduled: false,
    hopSfxPlayed: false,
    exitSfxScheduled: false,
    exitSfxPlayed: false,
    celebrated: false,
  };
}

function buildThreePartSchedule() {
  const leftSlots = [];
  const rightSlots = [];
  const groups = [];
  const dirState = { lastDir: Math.random() < 0.5 ? 1 : -1, streak: 0 };
  let nextSlotId = 1;
  let nextGroupId = 1;

  // Part 1 single-fish practice: Left hops on -> roasts -> hops off, THEN Right hops on -> roasts -> hops off!
  // Teaches the EXACT same on-beat "跳上(不打) -> 烤 -> 跳下(不打)" muscle memory from Fish #1!
  function addSinglePractice(barStart, species) {
    const gId = nextGroupId++;
    const d = pickDirections(species, false, dirState);
    const halfBars = species === 'salmon' ? 2 : 1; // Salmon = 2 bars (8 beats), Squid = 1 bar (4 beats)
    const demoHopBeat = barStart * 4;
    const playerHopBeat = (barStart + halfBars) * 4;

    leftSlots.push(createOnBeatSlot({
      id: nextSlotId++,
      side: 'left',
      role: 'demo',
      part: 1,
      groupId: gId,
      groupLabel: `Part 1 Practice (${species})`,
      fishIndexInGroup: 0,
      groupSize: 1,
      species,
      dir: d.dir,
      faces: d.faces,
      turnDirs: d.turnDirs,
      hopBeat: demoHopBeat,
    }));

    rightSlots.push(createOnBeatSlot({
      id: nextSlotId++,
      side: 'right',
      role: 'player',
      part: 1,
      groupId: gId,
      groupLabel: `Part 1 Practice (${species})`,
      fishIndexInGroup: 0,
      groupSize: 1,
      species,
      dir: d.dir,
      faces: d.faces,
      turnDirs: d.turnDirs,
      hopBeat: playerHopBeat,
    }));

    groups.push({
      id: gId,
      part: 1,
      kind: 'practice',
      label: `Part 1 Practice (${species})`,
      startBeat: demoHopBeat,
      playerStartBeat: playerHopBeat,
      endBeat: (barStart + halfBars * 2) * 4,
      species: [species],
    });
  }

  // Part 2 & Part 3 Group-Level Call-and-Response (halfBars = 2 or 4 bars Demo -> halfBars Player)
  function addComboGroup(part, bgmBarStart, halfBars, label, items) {
    const gId = nextGroupId++;
    const demoOriginBeat = PART1_BEATS + bgmBarStart * 4;
    const playerOriginBeat = PART1_BEATS + (bgmBarStart + halfBars) * 4;

    let offsetCursor = 0;
    const prepared = items.map((it, idx) => {
      const d = pickDirections(it.species, !!it.allowTwist, dirState);
      const localHop = offsetCursor;
      offsetCursor += fishBeatLength(it.species);
      return { ...it, idx, localHop, ...d };
    });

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
        species: it.species,
        dir: it.dir,
        faces: it.faces,
        turnDirs: it.turnDirs,
        hopBeat: demoOriginBeat + it.localHop,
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
        species: it.species,
        dir: it.dir,
        faces: it.faces,
        turnDirs: it.turnDirs,
        hopBeat: playerOriginBeat + it.localHop,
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
    });
  }

  // Part 3 Grand Finale Side-by-Side Unison Sprint (NO repeated demos! Left & Right roast in unison!)
  function addUnisonSprint(bgmBarStart, items) {
    const gId = nextGroupId++;
    const originBeat = PART1_BEATS + bgmBarStart * 4;

    let offsetCursor = 0;
    items.forEach((it, idx) => {
      const d = pickDirections(it.species, !!it.allowTwist, dirState);
      const hopBeat = originBeat + offsetCursor;
      offsetCursor += fishBeatLength(it.species);

      leftSlots.push(createOnBeatSlot({
        id: nextSlotId++,
        side: 'left',
        role: 'unison_demo',
        part: 3,
        groupId: gId,
        groupLabel: 'Part 3 Finale Unison Sprint',
        fishIndexInGroup: idx,
        groupSize: items.length,
        species: it.species,
        dir: d.dir,
        faces: d.faces,
        turnDirs: d.turnDirs,
        hopBeat,
      }));

      rightSlots.push(createOnBeatSlot({
        id: nextSlotId++,
        side: 'right',
        role: 'unison_player',
        part: 3,
        groupId: gId,
        groupLabel: 'Part 3 Finale Unison Sprint',
        fishIndexInGroup: idx,
        groupSize: items.length,
        species: it.species,
        dir: d.dir,
        faces: d.faces,
        turnDirs: d.turnDirs,
        hopBeat,
      }));
    });

    groups.push({
      id: gId,
      part: 3,
      kind: 'unison_sprint',
      label: 'Part 3 Finale Unison Sprint',
      startBeat: originBeat,
      endBeat: BGM_END_BEAT,
      species: items.map((x) => x.species),
    });
  }

  // =========================================================================
  // PART 1: SuperSonic Practice Stage (NO Main BGM, steady 92.80 BPM!)
  //   Bar  0     : 4-beat steady count-in
  //   Bars 1..4  : Salmon #1 (2 bars Demo -> 2 bars Player)
  //   Bars 5..8  : Salmon #2 (2 bars Demo -> 2 bars Player)
  //   Bars 9..10 : Squid  #1 (1 bar Demo  -> 1 bar Player)
  //   Bars 11..12: Squid  #2 (1 bar Demo  -> 1 bar Player)
  //   Bar 13     : 4-beat calm steady bridge -> seamlessly enters Kitchen Party-90bpm.mp3!
  // =========================================================================
  addSinglePractice(1,  'salmon');
  addSinglePractice(5,  'salmon');
  addSinglePractice(9,  'squid');
  addSinglePractice(11, 'squid');

  // =========================================================================
  // PART 2: Short Repeating Chord Phrases (Kitchen Party-90bpm.mp3 Bars 0..23)
  //   Bars  0.. 1 (0.05s ->  5.22s): Clean 2-bar opening musical intro (grills empty!)
  //   Bars  2.. 7 (3+3): Group 1 — S(6)+Q(4) [+2 rest]      (Salmon restored right after 2-bar intro!)
  //   Bars  8..15 (4+4): Group 2 — S(6)+Q(4)+S(6)           (Brass Chorus 1, 95% repeat!)
  //   Bars 16..23 (4+4): Group 3 — S(6)+S(6)+Q(4)           (Groove Chorus, ends on "HEY!" @ 61.95s!)
  // =========================================================================
  addComboGroup(2, 2, 3, 'Part 2 Group 1 (Post-Intro Salmon + Squid)', [
    { species: 'salmon' },
    { species: 'squid' },
  ]);

  addComboGroup(2, 8, 4, 'Part 2 Group 2 (Brass Chorus 1)', [
    { species: 'salmon' },
    { species: 'squid' },
    { species: 'salmon' },
  ]);

  addComboGroup(2, 16, 4, 'Part 2 Group 3 (Groove + HEY!)', [
    { species: 'salmon' },
    { species: 'salmon', allowTwist: true },
    { species: 'squid' },
  ]);

  // =========================================================================
  // PART 3: Combined Full Section + Grand Finale Side-by-Side Sprint (Bars 24..48)
  //   Bars 24..31 (4+4): Group 4 — Q(4)+S(6)+Q(4) [+2 rest] (Half 2 Groove)
  //   Bars 32..39 (4+4): Group 5 — S(6)+Q(4)+S(6)           (Minimal Recall Build, 92% repeat!)
  //   Bars 40..48 (34 beats continuous side-by-side unison sprint!):
  //     S(6)+Q(4)+S(6) | Q(4)+Q(4)+Q(4)+S(6)
  //     Final Salmon: Hop ON @ b=188 (quiet breath 121.94s) -> Roast @ 189,190,191,192 (FINAL BIG HIT 124.526s!) -> Hop OFF @ 193!
  // =========================================================================
  addComboGroup(3, 24, 4, 'Part 3 Group 4 (Half 2 Medley)', [
    { species: 'squid' },
    { species: 'salmon', allowTwist: true },
    { species: 'squid' },
  ]);

  addComboGroup(3, 32, 4, 'Part 3 Group 5 (Breakdown Build)', [
    { species: 'salmon', allowTwist: true },
    { species: 'squid' },
    { species: 'salmon', allowTwist: true },
  ]);

  addUnisonSprint(40, [
    { species: 'salmon' },                   // BGM beats 160..165
    { species: 'squid' },                    // BGM beats 166..169
    { species: 'salmon', allowTwist: true }, // BGM beats 170..175
    { species: 'squid' },                    // BGM beats 176..179
    { species: 'squid' },                    // BGM beats 180..183
    { species: 'squid' },                    // BGM beats 184..187
    { species: 'salmon' },                   // BGM beats 188..193 (Final Roast #4 @ beat 192 = 124.526s!)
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
    pose: 'empty', // 'empty' | 'entering' | 'on_grill' | 'exiting'
    poseProgress: 0,
    face: 0,
    faceState: ['raw', 'raw', 'raw', 'raw'],
    expression: 'neutral', // 'neutral' | 'happy' | 'shocked'
    turn: null,
    fx: null,
    bubble: null, // { kind: 'happy' | 'shocked', startTime, dur }
    flame: 'none', // 'none' | 'big' | 'small'
    torchRecoil: 0,
    scaleBounce: 0,
    activeSlotId: null,
  };
}

function resetFishForSlot(fish, species, pose, slotId) {
  fish.species = species;
  fish.pose = pose;
  fish.poseProgress = pose === 'on_grill' ? 1 : 0;
  fish.face = 0;
  fish.faceState = ['raw', 'raw', 'raw', 'raw'];
  fish.expression = 'neutral';
  fish.turn = null;
  fish.fx = null;
  fish.bubble = null;
  fish.flame = 'none';
  fish.torchRecoil = 0;
  fish.scaleBounce = 0;
  fish.activeSlotId = slotId;
}

// ===========================================================================
// SuperSonic Audio Engine + Session Clock State
// ===========================================================================
const audio = new RoastSuperSonicAudio(BGM_URL);
const IN_SHARED_SHELL =
  typeof document !== 'undefined' &&
  !!document.getElementById('levelScreen') &&
  document.body?.dataset?.standalone === 'true';

let mode = 'loading'; // 'loading' | 'ready' | 'booting' | 'playing' | 'finished'
let assetError = null;
let readyTime = 0;
let schedule = null;
let sessionStartNtp = 0;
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
  exitHits: 0,
  exitMisses: 0,
  shoveOffs: 0,
  fishCompleted: 0,
  runsCompleted: 0,
  score: 0,
  combo: 0,
  totalNotes: 0,
  results: [],
  lastEvent: null,
};

function resetRunStats(sched) {
  stats.hits = 0;
  stats.misses = 0;
  stats.strays = 0;
  stats.exitHits = 0;
  stats.exitMisses = 0;
  stats.shoveOffs = 0;
  stats.fishCompleted = 0;
  stats.score = 0;
  stats.combo = 0;
  stats.results = [];
  stats.lastEvent = null;
  stats.totalNotes = sched
    ? sched.rightSlots.reduce((sum, s) => sum + s.notes.length + 1, 0)
    : 0;
}

function recordHit(tag) {
  stats.hits++;
  stats.combo++;
  stats.score += 100 + Math.min(10, stats.combo) * 10;
  stats.results.push('hit');
  stats.lastEvent = { id: `${++eventSeq}:${tag}`, label: 'on-beat' };
}

function recordMiss(tag, label = 'too-late') {
  stats.misses++;
  stats.combo = 0;
  stats.results.push('miss');
  stats.lastEvent = { id: `${++eventSeq}:${tag}`, label };
}

function recordOffBeat(tag) {
  stats.strays++;
  stats.combo = 0;
  stats.lastEvent = { id: `${++eventSeq}:${tag}`, label: 'off-beat' };
}

const leftFish = createFishState('left');
const rightFish = createFishState('right');
// Independent transient overlay for the old fish being bumped off rightward (Frames 37-42)
let rightShovedOut = null;
let debugOverride = null;

function getSessionSec() {
  if (mode !== 'playing') return 0;
  if (manualSeekLock) return manualSessionSec;
  if (pausedAtSessionSec !== null) return pausedAtSessionSec;
  return Math.max(0, audio.nowNtp() - sessionStartNtp);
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
  const ac = audio.sonic && audio.sonic.audioContext;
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
      if (slot.exitTimeSec >= fromSec - 0.05) {
        slot.exitSfxScheduled = false;
        slot.exitSfxPlayed = false;
      }
      for (let j = 0; j < slot.notes.length; j++) {
        const note = slot.notes[j];
        if (!note.fired && note.timeSec >= fromSec - 0.05) {
          note.sfxScheduled = false;
        }
        if (note.timeSec - TURN_LEAD_SEC >= fromSec - 0.05) {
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
  mode = 'booting';
  manuallyPaused = false;

  try {
    await audio.ensureBooted();
    await audio.stopAll();
  } catch (err) {
    console.error('Failed to boot SuperSonic:', err);
    mode = 'ready';
    throw err;
  }

  schedule = buildThreePartSchedule();
  resetRunStats(schedule);
  manualSeekLock = false;
  manualSessionSec = 0;
  pausedAtSessionSec = null;
  nextPracticeBarToSchedule = 0;
  practiceEndingScheduled = false;
  bgmScheduled = false;

  resetFishForSlot(leftFish, 'salmon', 'empty', null);
  resetFishForSlot(rightFish, 'salmon', 'empty', null);
  rightShovedOut = null;

  // Anchor unified session timeline 70ms ahead on SuperSonic's audio-thread NTP clock
  sessionStartNtp = audio.nowNtp() + 0.07;
  pumpAudioLookahead(0);

  mode = 'playing';
}

async function pauseGame() {
  if (mode !== 'playing' || manuallyPaused) return;
  pausedAtSessionSec = getSessionSec();
  manuallyPaused = true;
  if (audio.ready) {
    await audio.stopAll();
    await audio.suspend();
  }
}

async function resumeGame() {
  if (mode !== 'playing' || !manuallyPaused) return;
  const resumeSec = pausedAtSessionSec !== null ? pausedAtSessionSec : getSessionSec();
  if (audio.ready) {
    await audio.resume();
    const ac = audio.sonic && audio.sonic.audioContext;
    if (ac && ac.state !== 'running') {
      throw new Error('Audio not running');
    }
  }
  manuallyPaused = false;
  pausedAtSessionSec = null;
  if (!manualSeekLock) {
    sessionStartNtp = audio.nowNtp() - resumeSec + 0.06;
    resetFutureScheduleFlags(resumeSec);
    nextPracticeBarToSchedule = Math.min(PART1_GROOVE_BARS, Math.ceil(resumeSec / (4 * NOMINAL_BEAT)));
    practiceEndingScheduled = resumeSec >= PART1_GROOVE_BARS * 4 * NOMINAL_BEAT;
    if (resumeSec >= BGM_START_SESSION_SEC) {
      bgmScheduled = true;
      const bgmOffset = Math.max(0, resumeSec - BGM_START_SESSION_SEC);
      audio.scheduleBgmStart(audio.nowNtp() + 0.06, bgmOffset);
    } else {
      bgmScheduled = false;
    }
    pumpAudioLookahead(resumeSec);
  }
}

async function stopGame() {
  manuallyPaused = false;
  pausedAtSessionSec = null;
  manualSeekLock = false;
  manualSessionSec = 0;
  rightShovedOut = null;
  mode = assetsReady ? 'ready' : 'loading';
  readyTime = 0;
  resetRunStats(null);
  if (audio.ready) {
    await audio.stopAll();
  }
  resetFishForSlot(leftFish, 'salmon', 'entering', null);
  resetFishForSlot(rightFish, 'salmon', 'entering', null);
}

async function finishLevelAndResetToReady() {
  stats.runsCompleted++;
  manuallyPaused = false;
  manualSeekLock = false;
  pausedAtSessionSec = null;
  rightShovedOut = null;
  if (IN_SHARED_SHELL) {
    mode = 'finished';
    await audio.stopAll();
    return;
  }
  mode = 'ready';
  readyTime = 0;
  await audio.stopAll();
  resetFishForSlot(leftFish, 'salmon', 'entering', null);
  resetFishForSlot(rightFish, 'salmon', 'entering', null);
}

/**
 * Sample-accurate lookahead scheduler into SuperSonic's WASM AudioWorklet queue:
 *   1) Part 1 steady 92.80 BPM kitchen drum groove bars (Bars 0..13)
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
    const barNtp = sessionStartNtp + barSessionSec;
    audio.schedulePracticeBar(barNtp, NOMINAL_BEAT, nextPracticeBarToSchedule);
    nextPracticeBarToSchedule++;
  }
  const endingChordSec = PART1_GROOVE_BARS * 4 * NOMINAL_BEAT; // Beat 52
  if (!practiceEndingScheduled && endingChordSec <= nowSec + BAR_LOOKAHEAD) {
    practiceEndingScheduled = true;
    audio.schedulePracticeEndingHit(sessionStartNtp + endingChordSec);
  }

  // 2) Seamless BGM launch right on the pickup before BGM Bar 0
  if (!bgmScheduled && BGM_START_SESSION_SEC <= nowSec + BAR_LOOKAHEAD) {
    bgmScheduled = true;
    audio.scheduleBgmStart(sessionStartNtp + BGM_START_SESSION_SEC, 0);
  }

  // 3) Sample-accurate ON-BEAT Hop-On, Hop-Off, and Demo Roast cues
  const scheduleSlotCues = (slots, isRight) => {
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      if (slot.phase === 'done') continue;
      if (slot.hopTimeSec > nowSec + 1.5) break;

      // Deduplicate simultaneous Unison Sprint hop-in/hop-out cues (let Left emit centered pan=0)
      const isUnisonRight = isRight && slot.role === 'unison_player';
      const pan = slot.role === 'unison_demo' ? 0 : (isRight ? 0.28 : -0.28);

      if (!slot.hopSfxScheduled && !isUnisonRight && !slot.shoveEntrance) {
        if (slot.hopTimeSec <= nowSec + SFX_LOOKAHEAD && slot.hopTimeSec >= nowSec - 0.05) {
          slot.hopSfxScheduled = true;
          slot.hopSfxPlayed = true;
          audio.sfxEnterHop(pan, sessionStartNtp + slot.hopTimeSec);
        }
      }

      // Only auto-schedule Exit Hop audio on Left Demo grill; Right Player triggers Exit Hop via D key!
      if (!isRight && !slot.exitSfxScheduled) {
        if (slot.exitTimeSec <= nowSec + SFX_LOOKAHEAD && slot.exitTimeSec >= nowSec - 0.05) {
          slot.exitSfxScheduled = true;
          slot.exitSfxPlayed = true;
          audio.sfxExitHop(pan, sessionStartNtp + slot.exitTimeSec);
        }
      }

      if (!isRight) {
        for (let j = 0; j < slot.notes.length; j++) {
          const note = slot.notes[j];
          if (!note.turnScheduled && j > 0) {
            const turnSec = note.timeSec - TURN_LEAD_SEC;
            if (turnSec <= nowSec + SFX_LOOKAHEAD && turnSec >= nowSec - 0.05) {
              note.turnScheduled = true;
              audio.sfxTurn(note.dir, false, sessionStartNtp + turnSec);
            }
          }
          if (!note.sfxScheduled) {
            if (note.timeSec <= nowSec + SFX_LOOKAHEAD && note.timeSec >= nowSec - 0.05) {
              note.sfxScheduled = true;
              audio.sfxTorchSear(note.idx, slot.species, false, sessionStartNtp + note.timeSec);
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
  if (fish.species === 'squid') {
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

function triggerFishSear(fish, face, nowSec) {
  fish.face = face;
  fish.turn = null;
  // Instant visual seared confirmation on the exact hit frame (zero 130ms delay!)
  fish.faceState[face] = 'seared';
  fish.fx = {
    kind: 'seared',
    face,
    startTime: nowSec,
    recoverAt: null,
  };
  fish.flame = 'big';
  fish.torchRecoil = 1;
  fish.scaleBounce = 1;
  if (face === 0) {
    fish.expression = 'happy';
    fish.bubble = null;
  } else {
    fish.bubble = {
      kind: 'happy',
      startTime: nowSec,
      dur: BUBBLE_HAPPY_DUR,
    };
  }
}

function triggerFishChar(fish, face, nowSec, maxRecoverSec) {
  fish.face = face;
  fish.turn = null;
  fish.faceState[face] = 'charred';
  const recoverDur = Math.min(CHAR_RECOVER_DUR, Math.max(0.18, maxRecoverSec || CHAR_RECOVER_DUR));
  fish.fx = {
    kind: 'charred',
    face,
    startTime: nowSec,
    recoverAt: nowSec + recoverDur,
  };
  fish.flame = 'big';
  fish.torchRecoil = 1;
  fish.scaleBounce = 1;
  if (face === 0) {
    fish.expression = 'shocked';
    fish.bubble = null;
  } else {
    fish.bubble = {
      kind: 'shocked',
      startTime: nowSec,
      dur: Math.min(BUBBLE_SHOCKED_DUR, recoverDur),
    };
  }
}

function updateFishFX(fish, nowSec, dt) {
  fish.torchRecoil = Math.max(0, fish.torchRecoil - dt * 5.8);
  fish.scaleBounce = Math.max(0, fish.scaleBounce - dt * 5.2);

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
  if (fish.fx.kind === 'seared') {
    if (elapsed < BIG_FLAME_DUR) {
      fish.flame = 'big';
    } else if (elapsed < BIG_FLAME_DUR + SMALL_FLAME_DUR) {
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
    const totalFlame = BIG_FLAME_DUR + SMALL_FLAME_DUR;
    if (elapsed < BIG_FLAME_DUR) {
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
// Dual-Key Player Input (A / Left-Half = Roast, D / Right-Half = Hop Off!)
//   Beat H       : Hop-On (hands off, protected rest beat)
//   Beats H+1..E-1 : Press A (or Left click/tap) to roast each face
//   Beat E       : Press D (or Right click/tap) to hop off the grill!
//                  Missing D (or pressing A) on non-last fish in a group triggers
//                  Frames 37-42: the next fish shoves the lingering fish off!
// ===========================================================================
function findJudgeableRightSlot(nowSec) {
  if (!schedule) return null;
  for (let i = 0; i < schedule.rightSlots.length; i++) {
    const slot = schedule.rightSlots[i];
    if (slot.phase === 'done' || slot.exitResult !== null) continue;
    const firstSec = slot.notes[0].timeSec;
    if (nowSec >= firstSec - HIT_EARLY_WINDOW && nowSec <= slot.exitTimeSec + HIT_LATE_WINDOW) {
      return { slot, index: i };
    }
  }
  return null;
}

function armNextSlotShoveIfPossible(slotIndex) {
  if (!schedule) return;
  const slot = schedule.rightSlots[slotIndex];
  if (!slot || !slot.hasNextInGroup) return;
  const nextSlot = schedule.rightSlots[slotIndex + 1];
  if (nextSlot && nextSlot.groupId === slot.groupId) {
    nextSlot.shoveEntrance = true;
  }
}

function handlePlayerAction(action = 'roast') {
  if (!assetsReady || manuallyPaused) return;
  if (mode === 'ready') {
    if (!IN_SHARED_SHELL) startGame();
    return;
  }
  if (mode !== 'playing' || !schedule) return;

  const judgeSec = getJudgeSessionSec();
  const visualSec = getVisualSessionSec();
  const found = findJudgeableRightSlot(judgeSec);
  if (!found) return; // Hop-On (Beat H) & post-exit gaps remain hands-off rest beats!
  const { slot, index: slotIndex } = found;

  // Prefer the closest unjudged roast note inside the asymmetric early-friendly hit window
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
    if (delta >= -HIT_EARLY_WINDOW && delta <= HIT_LATE_WINDOW && absDiff < hitAbsDiff) {
      hitAbsDiff = absDiff;
      hitNote = n;
    }
  }

  const exitDelta = judgeSec - slot.exitTimeSec;
  const inExitWindow =
    slot.exitResult === null &&
    exitDelta >= -HIT_EARLY_WINDOW &&
    exitDelta <= HIT_LATE_WINDOW;

  if (action === 'exit') {
    if (inExitWindow) {
      // ON-BEAT D-KEY HOP OFF!
      slot.exitResult = 'hopped';
      slot.phase = 'exiting';
      slot.exitAnimStartSec = visualSec;

      // Mark any unhit prior roast notes as missed before recording the exit hit
      for (let k = 0; k < slot.notes.length; k++) {
        if (slot.notes[k].result === null) {
          slot.notes[k].result = 'charred';
          recordMiss(`skip-${slot.id}-${k}`, 'too-late');
        }
      }

      stats.exitHits++;
      recordHit(`exit-${slot.id}`);

      const allSeared = slot.notes.every((n) => n.result === 'seared');
      rightFish.pose = 'exiting';
      rightFish.poseProgress = 0;
      rightFish.face = 0;
      rightFish.flame = 'none';
      rightFish.fx = null;
      rightFish.bubble = null;
      rightFish.turn = null;
      rightFish.expression = allSeared ? 'happy' : 'neutral';

      audio.sfxPlayerExitHop();
      if (allSeared && !slot.celebrated && !slot.hasNextInGroup && slot.groupSize > 1) {
        slot.celebrated = true;
        audio.sfxRoundComplete(true);
      }
    } else {
      // WRONG KEY: Pressed D during roast phase -> do NOT hop off; char/shock feedback!
      recordOffBeat(`wrong-d-${slot.id}`);
      let nextTimeSec = slot.exitTimeSec - 0.12;
      if (closest && minAbsDiff <= CONSUME_MISS_WINDOW) {
        closest.result = 'charred';
        recordMiss(`wrong-d-note-${slot.id}-${closest.idx}`, 'off-beat');
        if (rightFish.face !== closest.face) {
          rightFish.face = closest.face;
          rightFish.turn = null;
        }
        const nextNote = slot.notes[closest.idx + 1];
        if (nextNote) nextTimeSec = nextNote.timeSec - 0.12;
      } else if (closest && closest.timeSec > judgeSec) {
        nextTimeSec = closest.timeSec - 0.10;
      }
      const maxRecover = Math.max(0.20, nextTimeSec - judgeSec);
      audio.sfxCharred();
      triggerFishChar(rightFish, rightFish.face, visualSec, maxRecover);
    }
  } else {
    // action === 'roast' (A key / Left-half tap)
    if (hitNote) {
      // ON-BEAT A-KEY ROAST HIT! Direct zero-attack audio + instant seared visual!
      hitNote.result = 'seared';
      recordHit(`roast-${slot.id}-${hitNote.idx}`);

      if (rightFish.pose !== 'on_grill' || rightFish.activeSlotId !== slot.id) {
        resetFishForSlot(rightFish, slot.species, 'on_grill', slot.id);
      }
      if (rightFish.face !== hitNote.face) {
        rightFish.face = hitNote.face;
        rightFish.turn = null;
      }
      audio.sfxTorchSear(hitNote.idx, slot.species, true);
      triggerFishSear(rightFish, hitNote.face, visualSec);
    } else if (inExitWindow) {
      // WRONG KEY: Pressed A on Beat E (exit beat!) -> over-chars the fish & misses hop-off!
      // If another fish follows in this group, the next fish will shove this fish off (Frames 37-42)!
      slot.exitResult = 'missed';
      stats.strays++;
      stats.exitMisses++;
      recordMiss(`wrong-a-exit-${slot.id}`, 'off-beat');
      armNextSlotShoveIfPossible(slotIndex);

      if (rightFish.pose !== 'on_grill' || rightFish.activeSlotId !== slot.id) {
        resetFishForSlot(rightFish, slot.species, 'on_grill', slot.id);
      }
      rightFish.face = 0;
      rightFish.turn = null;
      const lingerDur = slot.hasNextInGroup
        ? Math.max(0.24, beatToTime(slot.exitBeat + 1) - visualSec)
        : 0.28;
      audio.sfxCharred();
      triggerFishChar(rightFish, 0, visualSec, lingerDur);
    } else {
      // OFF-BEAT A PRESS between roast notes -> CHARRED + BGM LPF duck, then recover!
      recordOffBeat(`stray-a-${slot.id}`);
      let nextTimeSec = slot.exitTimeSec - 0.12;
      if (closest && minAbsDiff <= CONSUME_MISS_WINDOW) {
        closest.result = 'charred';
        recordMiss(`stray-a-note-${slot.id}-${closest.idx}`, 'off-beat');
        if (rightFish.face !== closest.face) {
          rightFish.face = closest.face;
          rightFish.turn = null;
        }
        const nextNote = slot.notes[closest.idx + 1];
        if (nextNote) nextTimeSec = nextNote.timeSec - 0.12;
      } else if (closest && closest.timeSec > judgeSec) {
        nextTimeSec = closest.timeSec - 0.10;
      }

      const maxRecover = Math.max(0.20, nextTimeSec - judgeSec);
      audio.sfxCharred();
      triggerFishChar(rightFish, rightFish.face, visualSec, maxRecover);
    }
  }

  // Immediate synchronous render so flame, seared fish, hop-off, and recoil paint with zero extra-frame lag
  const beat = timeToBeat(visualSec);
  const beatPhase = ((beat % 1) + 1) % 1;
  render(visualSec, beatPhase);
}

// Backward-compatible alias
function handlePlayerPress(action = 'roast') {
  handlePlayerAction(action);
}

// ===========================================================================
// Per-Grill Slot Track Updater (On-Beat Hop-On / A-Roast / D-Hop-Off / Frame 37-42 Shove-Off!)
// ===========================================================================
function updateGrillTrack(slots, fish, isPlayerSide, nowSec, beat) {
  let activeSlot = null;
  let activeIndex = -1;

  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];
    if (slot.phase === 'done') continue;

    if (!isPlayerSide) {
      // LEFT DEMO GRILL: automatic perfect hop-on -> roast -> hop-off
      if (beat >= slot.exitEndBeat) {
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
    } else {
      // RIGHT PLAYER GRILL:
      //   - If D was hit ('hopped'): finish once exit animation completes (or before next beat)
      //   - If D was missed & another fish follows in group: linger until Beat E+1 (nextSlot.hopBeat),
      //     then spawn rightShovedOut so the next fish shoves this fish off (Frames 37-42)!
      //   - If D was missed on the LAST fish in the group: no shove-off; exit naturally after short grace
      const exitDurSec = EXIT_DUR * NOMINAL_BEAT;
      const hoppedDone =
        slot.exitResult === 'hopped' &&
        ((slot.exitAnimStartSec !== null && nowSec >= slot.exitAnimStartSec + exitDurSec) ||
          beat >= slot.exitBeat + 0.96);

      const missedLastDone =
        slot.exitResult === 'missed' &&
        !slot.hasNextInGroup &&
        ((slot.exitAnimStartSec !== null && nowSec >= slot.exitAnimStartSec + exitDurSec) ||
          beat >= slot.exitBeat + 0.96);

      const reachedNextBeat = beat >= slot.exitBeat + 1.0;

      if (hoppedDone || missedLastDone || reachedNextBeat) {
        for (let k = 0; k < slot.notes.length; k++) {
          if (slot.notes[k].result === null) {
            slot.notes[k].result = 'charred';
            recordMiss(`sweep-${slot.id}-${k}`, 'too-late');
          }
        }
        if (slot.exitResult === null) {
          slot.exitResult = 'missed';
          stats.exitMisses++;
          recordMiss(`sweep-exit-${slot.id}`, 'too-late');
          armNextSlotShoveIfPossible(i);
        }

        // Trigger Frame 37-42 shove-off snapshot if this fish stayed on grill into next fish's arrival!
        if (reachedNextBeat && slot.exitResult === 'missed' && slot.hasNextInGroup) {
          const nextSlot = slots[i + 1];
          if (nextSlot && nextSlot.groupId === slot.groupId) {
            nextSlot.shoveEntrance = true;
            const frontState =
              fish.activeSlotId === slot.id && fish.faceState[0]
                ? fish.faceState[0]
                : (slot.notes[0] && slot.notes[0].result === 'seared' ? 'seared' : 'raw');
            rightShovedOut = {
              species: slot.species,
              frontState,
              startTime: nextSlot.hopTimeSec,
              dur: 0.46,
            };
            stats.shoveOffs++;
          }
        }

        stats.fishCompleted++;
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
    }

    if (beat >= slot.enterStartBeat) {
      activeSlot = slot;
      activeIndex = i;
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

  // Phase 1: ENTERING (or Frame 37-42 SHOVING if previous fish in same group missed D!)
  const enterEndBeat = slot.shoveEntrance ? slot.hopBeat + SHOVE_DUR : slot.hopEndBeat;
  if (beat < enterEndBeat && (!isPlayerSide || slot.exitResult === null)) {
    if (slot.phase !== 'entering' || fish.activeSlotId !== slot.id) {
      slot.phase = 'entering';
      const initPose = slot.shoveEntrance ? 'shoving' : 'entering';
      resetFishForSlot(fish, slot.species, initPose, slot.id);
      if (slot.shoveEntrance) {
        fish.expression = 'smirk';
        if (!slot.hopSfxPlayed) {
          slot.hopSfxPlayed = true;
          audio.sfxShoveOff();
        }
      } else if (!slot.hopSfxPlayed && !(isPlayerSide && slot.role === 'unison_player')) {
        slot.hopSfxPlayed = true;
        const pan = slot.role === 'unison_demo' ? 0 : (isPlayerSide ? 0.28 : -0.28);
        audio.sfxEnterHop(pan);
      }
    }

    if (slot.shoveEntrance) {
      const u = Math.max(0, Math.min(1, (beat - slot.hopBeat) / SHOVE_DUR));
      fish.pose = 'shoving';
      fish.poseProgress = u;
      fish.expression = u < 0.86 ? 'smirk' : 'neutral';
    } else {
      const u = Math.max(0, Math.min(1, (beat - slot.hopBeat) / ENTER_DUR));
      if (u < 0.28) {
        fish.pose = 'entering';
        fish.poseProgress = (u / 0.28) * 0.5;
      } else {
        fish.pose = 'entering';
        fish.poseProgress = 0.5 + ((u - 0.28) / 0.72) * 0.5;
      }
    }
    return slot;
  }

  // Player Phase 3A: Player hit D (early or on-beat) -> joyful foreground hop-off!
  if (isPlayerSide && slot.exitResult === 'hopped') {
    if (slot.exitAnimStartSec === null) slot.exitAnimStartSec = nowSec;
    slot.phase = 'exiting';
    fish.pose = 'exiting';
    fish.face = 0;
    fish.flame = 'none';
    fish.fx = null;
    fish.bubble = null;
    fish.turn = null;
    const spanSec = Math.max(0.05, EXIT_DUR * NOMINAL_BEAT);
    fish.poseProgress = Math.max(0, Math.min(1, (nowSec - slot.exitAnimStartSec) / spanSec));
    return slot;
  }

  // Player Phase 3B: Last fish in group missed D -> natural unceremonious fade-out exit (NO shove!)
  if (isPlayerSide && slot.exitResult === 'missed' && !slot.hasNextInGroup) {
    // Let a brief wrong-key char flash finish (~220ms) before gliding off
    const waitUntil = slot.exitTimeSec + HIT_LATE_WINDOW;
    if (nowSec >= waitUntil) {
      if (slot.exitAnimStartSec === null) slot.exitAnimStartSec = nowSec;
      slot.phase = 'exiting';
      fish.pose = 'exiting';
      fish.face = 0;
      fish.flame = 'none';
      fish.fx = null;
      fish.bubble = null;
      fish.turn = null;
      fish.expression = 'neutral';
      const spanSec = Math.max(0.05, EXIT_DUR * NOMINAL_BEAT);
      fish.poseProgress = Math.max(0, Math.min(1, (nowSec - slot.exitAnimStartSec) / spanSec));
      return slot;
    }
  }

  // Phase 2: ON GRILL
  //   - Demo side: Beats H+0.34 .. E.00
  //   - Player side: stays on grill until D is pressed OR (if missed on last fish) until exit starts,
  //     OR (if missed with next fish in group) lingers right on the grill until Beat E+1 shove!
  if (!isPlayerSide ? beat < slot.exitBeat : true) {
    if (slot.phase !== 'active' || fish.activeSlotId !== slot.id) {
      slot.phase = 'active';
      if (fish.activeSlotId !== slot.id) {
        resetFishForSlot(fish, slot.species, 'on_grill', slot.id);
      } else {
        fish.pose = 'on_grill';
        fish.poseProgress = 1;
        if (fish.expression === 'smirk') fish.expression = 'neutral';
      }
      fish.scaleBounce = 0.75;
    }

    if (!isPlayerSide) {
      // LEFT GRILL (Demo or Unison Partner): auto-turn before beat & auto-sear ON exact beat!
      for (let j = 0; j < slot.notes.length; j++) {
        const note = slot.notes[j];
        if (j > 0 && slot.turnIdx < j && nowSec >= note.timeSec - TURN_LEAD_SEC) {
          slot.turnIdx = j;
          triggerFishTurn(fish, note.face, note.dir, nowSec, TURN_DUR_SEC);
          if (!note.turnScheduled) {
            note.turnScheduled = true;
            audio.sfxTurn(note.dir, false);
          }
        }
        if (!note.fired && nowSec >= note.timeSec) {
          note.fired = true;
          triggerFishSear(fish, note.face, nowSec);
          if (!note.sfxScheduled) {
            note.sfxScheduled = true;
            audio.sfxTorchSear(note.idx, slot.species, false);
          }
        }
      }

      // After last roast finishes searing, turn happily back to Front right before Exit Beat E
      const lastNote = slot.notes[slot.notes.length - 1];
      if (lastNote.fired && nowSec > lastNote.timeSec + BIG_FLAME_DUR + SMALL_FLAME_DUR + 0.06 && !fish.fx) {
        if (fish.face !== 0) {
          triggerFishTurn(fish, 0, -slot.dir, nowSec, 0.14);
        }
        fish.faceState[0] = 'seared';
        fish.expression = 'happy';
      }
    } else {
      // RIGHT GRILL (Player): auto-turns early before each roast beat; misses beyond HIT_LATE_WINDOW char & recover!
      for (let j = 0; j < slot.notes.length; j++) {
        const note = slot.notes[j];
        if (j > 0 && slot.turnIdx < j && nowSec >= note.timeSec - TURN_LEAD_SEC) {
          slot.turnIdx = j;
          if (note.result === null) {
            triggerFishTurn(fish, note.face, note.dir, nowSec, TURN_DUR_SEC);
            audio.sfxTurn(note.dir, true);
          }
        }
        if (note.result === null && nowSec > note.timeSec + HIT_LATE_WINDOW) {
          note.result = 'charred';
          recordMiss(`late-${slot.id}-${j}`, 'too-late');
          const nextNote = slot.notes[j + 1];
          const nextTimeSec = nextNote ? nextNote.timeSec - 0.12 : slot.exitTimeSec - 0.08;
          const maxRecover = Math.max(0.18, nextTimeSec - nowSec);
          triggerFishChar(fish, note.face, nowSec, maxRecover);
          audio.sfxCharred();
        }
      }

      // After player finishes last roast cleanly, turn back to Front before Exit Beat E (ready to press D!)
      const lastNote = slot.notes[slot.notes.length - 1];
      if (lastNote.result !== null && nowSec > lastNote.timeSec + BIG_FLAME_DUR + SMALL_FLAME_DUR + 0.06 && !fish.fx) {
        if (fish.face !== 0) {
          triggerFishTurn(fish, 0, -slot.dir, nowSec, 0.14);
        }
        if (slot.notes[0].result === 'seared') {
          fish.faceState[0] = 'seared';
          if (slot.exitResult !== 'missed') fish.expression = 'happy';
        }
      }

      // Check missed D-key exit after Beat E + HIT_LATE_WINDOW!
      if (slot.exitResult === null && nowSec > slot.exitTimeSec + HIT_LATE_WINDOW) {
        slot.exitResult = 'missed';
        stats.exitMisses++;
        recordMiss(`late-exit-${slot.id}`, 'too-late');
        if (slot.hasNextInGroup) {
          // Arm next fish to barge in and shove this lingering fish off at Beat E+1 (Frames 37-42)!
          armNextSlotShoveIfPossible(activeIndex);
          fish.face = 0;
          fish.turn = null;
        } else {
          // Last fish in group: no shove-off; exit naturally!
          slot.exitAnimStartSec = nowSec;
          slot.phase = 'exiting';
          fish.pose = 'exiting';
          fish.poseProgress = 0;
          fish.face = 0;
          fish.flame = 'none';
          fish.fx = null;
          fish.bubble = null;
          fish.turn = null;
          fish.expression = 'neutral';
        }
      }
    }
    return slot;
  }

  // Left Demo Phase 3: EXITING FOREGROUND — starts DEAD-ON EXACT INTEGER BEAT `slot.exitBeat`!
  if (slot.phase !== 'exiting') {
    slot.phase = 'exiting';
    fish.pose = 'exiting';
    fish.face = 0;
    fish.flame = 'none';
    fish.fx = null;
    fish.bubble = null;
    fish.turn = null;
    fish.expression = 'happy';
    if (!slot.exitSfxPlayed) {
      slot.exitSfxPlayed = true;
      const pan = slot.role === 'unison_demo' ? 0 : -0.28;
      audio.sfxExitHop(pan);
    }
  }
  const span = Math.max(0.05, slot.exitEndBeat - slot.exitBeat);
  fish.poseProgress = Math.max(0, Math.min(1, (beat - slot.exitBeat) / span));
  return slot;
}

function updateGame(audioNowSec, dt) {
  if (!schedule) return;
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

  if (rightShovedOut) {
    const shElapsed = visualSec - rightShovedOut.startTime;
    if (shElapsed >= rightShovedOut.dur || shElapsed < -0.5) {
      rightShovedOut = null;
    }
  }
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

function getFishSheet(species, state) {
  if (species === 'salmon') {
    return state === 'seared' ? images.salmonSeared : images.salmonRaw;
  }
  return state === 'seared' ? images.squidSeared : images.squidRaw;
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
  } else if (fish.pose === 'shoving') {
    // Figma Frames 37 / 40 -> 42 / 41 -> 39 / 38: incoming fish lunges in from left with cheeky > ‿ < smirk!
    const p = Math.max(0, Math.min(1, fish.poseProgress));
    const startDx = fish.species === 'squid' ? -295 : -320;
    const leanDeg = fish.species === 'squid' ? 16.5 : 3.5;
    const lunge = 1 - Math.pow(1 - p, 2.4);
    anchorX = (isLeft ? spec.anchor.leftX : spec.anchor.rightX) + startDx * (1 - lunge);
    hopY = -Math.sin(p * Math.PI) * 44;
    const leanFactor = p < 0.65 ? 1 : Math.max(0, 1 - (p - 0.65) / 0.35);
    tilt = (leanDeg * Math.PI / 180) * leanFactor;
    alpha = p < 0.36 ? 0.66 + 0.34 * (p / 0.36) : 1;
    faceAlpha = alpha;
    // Keep Figma's horizontal cheeky > ‿ < smirk level (~3.5 deg) instead of stacking Squid's lean + face tilt
    if (fish.expression === 'smirk') {
      enterFaceRot = -tilt - spec.faces.smirk.rot + (3.47 * Math.PI / 180);
    }
    drawFace = 0;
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

  const sheet = getFishSheet(fish.species, drawState);
  const cell = spec[drawState][drawFace];
  if (!sheet || !cell) return;

  const baseScale = spec.scale[drawState] * sizeMul;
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

/**
 * Draw the lingering old fish being body-checked off the right side of the grill (Figma Frames 37/40 -> 42/41).
 */
function drawShovedOutFish(shoved, nowSec) {
  if (!shoved) return;
  const elapsed = nowSec - shoved.startTime;
  if (elapsed < 0 || elapsed >= shoved.dur) return;

  const spec = SPRITES[shoved.species];
  const drawState = shoved.frontState || 'raw';
  const sheet = getFishSheet(shoved.species, drawState);
  const cell = spec[drawState][0];
  if (!sheet || !cell) return;

  const u = Math.max(0, Math.min(1, elapsed / shoved.dur));
  let dx = 0;
  let dy = 0;
  let tiltDeg = 0;
  let extraFaceRotDeg = 0;
  let alpha = 1;

  if (u < 0.10) {
    // Impact instant (Frame 37 / Frame 40): shocked jolt at grill center
    const t = u / 0.10;
    dx = 22 * t;
    tiltDeg = 5 * t;
    alpha = 1;
  } else {
    // Launched rightward off the grill (Frame 42 / Frame 41): tilts +26..+36 deg, face spins +55 deg & fades out
    const k = (u - 0.10) / 0.90;
    const easeOut = 1 - Math.pow(1 - k, 2.4);
    dx = 22 + 455 * easeOut;
    dy = -Math.sin(Math.min(1, k * 1.15) * Math.PI) * 58 + k * k * 46;
    tiltDeg = 5 + 31 * easeOut;
    extraFaceRotDeg = 32 * easeOut;
    alpha = k < 0.48 ? 1 - 0.24 * (k / 0.48) : Math.max(0, 0.76 * (1 - (k - 0.48) / 0.52));
  }

  const baseScale = spec.scale[drawState];
  const dw = cell.sw * baseScale;
  const dh = cell.sh * baseScale;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.translate(spec.anchor.rightX + dx, spec.anchor.footY + dy);
  ctx.rotate((tiltDeg * Math.PI) / 180);
  ctx.drawImage(sheet, cell.sx, cell.sy, cell.sw, cell.sh, -dw / 2, -dh, dw, dh);

  // Startled shocked o ▽ o expression spinning slightly as fish tumbles off right
  const faceSpec = spec.faces.shocked;
  const crop = FACE_CROPS.shocked;
  const faceImg = images[crop.asset];
  if (faceImg && faceSpec) {
    const fw = crop.sw * faceSpec.scale;
    const fh = crop.sh * faceSpec.scale;
    ctx.save();
    ctx.translate(faceSpec.dx, faceSpec.dy);
    ctx.rotate(faceSpec.rot + (extraFaceRotDeg * Math.PI) / 180);
    ctx.drawImage(faceImg, crop.sx, crop.sy, crop.sw, crop.sh, -fw / 2, -fh / 2, fw, fh);
    ctx.restore();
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

function drawFlame(side, flameType, recoil, nowSec) {
  if (flameType === 'none') return;
  const img = images.flameSheet;
  if (!img) return;

  const spec = flameType === 'big' ? FLAME_BIG : FLAME_SMALL;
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

  if (images.grillLeft) {
    ctx.drawImage(images.grillLeft, GRILL_LEFT.x, GRILL_LEFT.y, GRILL_LEFT.w, GRILL_LEFT.h);
  }
  if (images.grillRight) {
    ctx.drawImage(images.grillRight, GRILL_RIGHT.x, GRILL_RIGHT.y, GRILL_RIGHT.w, GRILL_RIGHT.h);
  }

  drawFish(leftFish, nowSec, beatPhase);
  drawShovedOutFish(rightShovedOut, nowSec);
  drawFish(rightFish, nowSec, beatPhase);

  drawTorch('left', leftFish.torchRecoil);
  drawTorch('right', rightFish.torchRecoil);

  drawFlame('left', leftFish.flame, leftFish.torchRecoil, nowSec);
  drawFlame('right', rightFish.flame, rightFish.torchRecoil, nowSec);

  drawBubble(leftFish, nowSec);
  drawBubble(rightFish, nowSec);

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
  } else if (mode === 'playing') {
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

canvas.addEventListener('pointerdown', (e) => {
  if (e.button !== undefined && e.button !== 0) return;
  if (manuallyPaused) return;
  if (IN_SHARED_SHELL && mode !== 'playing') return;
  e.preventDefault();
  canvas.focus({ preventScroll: true });
  if (mode === 'ready') {
    startGame();
    return;
  }
  if (mode !== 'playing') return;
  const rect = canvas.getBoundingClientRect();
  const relX = rect.width > 0 ? (e.clientX - rect.left) / rect.width : 0;
  handlePlayerAction(relX < 0.5 ? 'roast' : 'exit');
});

document.addEventListener('keydown', (e) => {
  if (e.repeat || manuallyPaused) return;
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
    handlePlayerAction('roast');
  } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
    e.preventDefault();
    handlePlayerAction('exit');
  }
});

// Cleanly pause & resume SuperSonic timeline when tab loses/regains visibility
document.addEventListener('visibilitychange', async () => {
  if (mode !== 'playing' || manualSeekLock || manuallyPaused) return;
  if (document.hidden) {
    pausedAtSessionSec = getSessionSec();
    await audio.stopAll();
    await audio.suspend();
  } else if (pausedAtSessionSec !== null) {
    const resumeSec = pausedAtSessionSec;
    await audio.resume();
    sessionStartNtp = audio.nowNtp() - resumeSec + 0.06;
    pausedAtSessionSec = null;
    resetFutureScheduleFlags(resumeSec);

    nextPracticeBarToSchedule = Math.min(PART1_GROOVE_BARS, Math.ceil(resumeSec / (4 * NOMINAL_BEAT)));
    practiceEndingScheduled = resumeSec >= PART1_GROOVE_BARS * 4 * NOMINAL_BEAT;
    if (resumeSec >= BGM_START_SESSION_SEC) {
      bgmScheduled = true;
      const bgmOffset = Math.max(0, resumeSec - BGM_START_SESSION_SEC);
      audio.scheduleBgmStart(audio.nowNtp() + 0.06, bgmOffset);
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
      },
      stats: { ...stats, results: [...stats.results] },
      audio: audio.getDebugInfo(),
      schedule,
      leftFish,
      rightFish,
      rightShovedOut,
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
      progress: mode === 'finished' ? 1 : (mode === 'playing' ? Math.max(0, Math.min(1, beat / BGM_END_BEAT)) : 0),
      finished: mode === 'finished',
      event: stats.lastEvent,
    };
  },
  press: handlePlayerPress,
  pressA: () => handlePlayerAction('roast'),
  pressD: () => handlePlayerAction('exit'),
  beatToTime,
  timeToBeat,
  seekToBeat(b) {
    if (mode !== 'playing') return;
    const t = Math.max(0, beatToTime(b));
    manualSeekLock = true;
    manualSessionSec = t;
    updateGame(t, 0.016);
  },
  setDebugPose(cfg) {
    if (!cfg) {
      debugOverride = null;
      rightShovedOut = null;
      return;
    }
    debugOverride = { nowSec: cfg.nowSec || 0 };
    const apply = (fish, s) => {
      if (!s) return;
      fish.species = s.species || 'salmon';
      fish.pose = s.pose || 'on_grill';
      fish.poseProgress = s.poseProgress ?? 1;
      fish.face = s.face ?? 0;
      fish.faceState = s.faceState || ['raw', 'raw', 'raw', 'raw'];
      fish.expression = s.expression || 'neutral';
      fish.flame = s.flame || 'none';
      fish.torchRecoil = s.torchRecoil || 0;
      fish.scaleBounce = 0;
      fish.turn = null;
      fish.fx = null;
      fish.bubble = s.bubble ? { startTime: -0.14, dur: BUBBLE_HAPPY_DUR, ...s.bubble } : null;
    };
    apply(leftFish, cfg.left);
    apply(rightFish, cfg.right);
    rightShovedOut = cfg.shovedOut ? { startTime: 0, dur: 0.46, ...cfg.shovedOut } : null;
    render(debugOverride.nowSec, 0);
  },
};

requestAnimationFrame(frame);
