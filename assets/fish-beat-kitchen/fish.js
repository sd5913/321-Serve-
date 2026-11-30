'use strict';

const { goodWindow, keys, createRun, sampleMotion } = FishRhythm;
const byId = id => document.getElementById(id);
const scene = byId('scene');
const ctx = scene.getContext('2d');
const status = byId('status');
const start = byId('start');
const judgment = byId('judgment');
const points = [...document.querySelectorAll('[data-direction]')];
const pips = [0, 1, 2].map(() => byId('pips').appendChild(document.createElement('i')));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const art = {};
const files = {
  tvTitle: 'tv-title',
  wall: 'environment-wall-layer',
  floor: 'environment-floor-layer',
  decor: 'environment-decorations-overlay-clean',
  board: 'environment-foreground-counter',
  tv: 'tv-frame',
  broadcast: 'tv-screen-background-abstract',
  rest: 'fish-side-single-eye-wide-cream-belly',
  flinch: 'fish-side-single-eye-expression-04',
  bend: 'fish-curved-jump-three-tone-01',
  upright: 'fish-upright-jump-two-eyes-03',
  reach: 'hand-reaching-01',
  grab: 'hand-grabbing-down-02',
  net: 'net-reaching-long-01'
};
const ready = Promise.all(Object.entries(files).map(async ([key, file]) => {
  const image = new Image();
  image.src = '../level2/' + file + (key === 'tvTitle' ? '.svg' : '.png');
  await image.decode();
  art[key] = image;
}));

const noise = document.createElement('canvas');
noise.width = 180;
noise.height = 85;
const noiseCtx = noise.getContext('2d');
const bendSurface = document.createElement('canvas');
bendSurface.width = 480;
bendSurface.height = 304;
const bendCtx = bendSurface.getContext('2d');
let audio, master, audioOrigin, clockOrigin, run, frame, introFrame;
let titleVoicePromise;
let gameAudioPromise;
let attemptAt = -Infinity;
let playVersion = 0;
let muted = false;
let attackBeats = [];
const width = scene.width;
const height = scene.height;
const screen = { x: 676, y: 128, w: 493, h: 235 };
const staticDuration = 0.72;
const staticPeaks = [0.11, 0.45];
const titleHold = 0.8;
const titleFade = 0.67;

function sprite(key, x, y, w, h, angle = 0, opacity = 1, flip = false, curl = 0) {
  if (opacity <= 0) return;
  const image = art[key];
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (flip) ctx.scale(-1, 1);
  ctx.globalAlpha = opacity;
  const sourceWidth = image.width - 32;
  const sourceHeight = image.height - 32;
  if (curl > 0.15) {
    // Compose the bend before rotating it so the slices share pixel-aligned edges.
    const { width, height } = bendSurface;
    const bodyHeight = 240;
    const stripWidth = 10;
    bendCtx.clearRect(0, 0, width, height);
    for (let left = 0; left < width; left += stripWidth) {
      const sag = curl * bodyHeight / h * Math.sin(Math.PI * (left + stripWidth / 2) / width);
      bendCtx.drawImage(image, 16 + sourceWidth * left / width, 16, sourceWidth * stripWidth / width, sourceHeight,
        left, sag, stripWidth, bodyHeight);
    }
    ctx.drawImage(bendSurface, -w / 2, -h / 2, w, h * height / bodyHeight);
  } else {
    ctx.drawImage(image, 16, 16, sourceWidth, sourceHeight, -w / 2, -h / 2, w, h);
  }
  ctx.restore();
}

function fishGroup(motion, broadcast, middle = motion, attemptElapsed = Infinity) {
  ctx.save();
  if (broadcast) {
    ctx.translate(screen.x + screen.w / 2, screen.y + 168);
    ctx.scale(0.26, 0.26);
    ctx.translate(-width / 2, -808);
  }
  const centers = [536, 898, 1260];
  const trailing = motion.direction === 'left' ? 2 : 0;
  const shove = motion.direction === 'left' ? -1 : 1;
  const rise = Math.max(0, Math.min(1, (attemptElapsed - 0.045) / 0.135));
  const smallHop = 4 * rise * (1 - rise);
  const tuck = Math.max(0, 1 - Math.abs(attemptElapsed - 0.023) / 0.023,
    0.65 - Math.abs(attemptElapsed - 0.199) / 0.032);
  for (const i of [0, 1, 2]) {
    const current = i === 1 ? middle : motion;
    const { x, lift, pose, crouch, direction, failed, stumble = 0 } = current;
    const high = direction === 'up';
    const contact = i === trailing ? (middle.bump || 0) : 0;
    const fishX = centers[i] + x + shove * contact * 87;
    const hop = i === 1 ? smallHop : 0;
    const squash = i === 1 ? tuck : 0;
    const ground = 786 - lift * (high ? 161 : 121) + contact * 28 - hop * (23 - lift * 13);
    const tilt = stumble * 0.44 + (current.bump || 0) * shove * 0.21 - contact * shove * 0.12
      + hop * 0.07;
    if (failed || pose < 0.53) {
      const turning = failed ? 0 : pose;
      const key = (failed && lift > 0.035) || turning > 0.24 ? 'flinch' : 'rest';
      sprite(key, fishX, ground - 81 - turning * (high ? 104 : 32) + squash * 9 - crouch * 13,
        464 - turning * (high ? 102 : 65) - stumble * 18 + squash * 16 - crouch * 20,
        222 + turning * 32 - squash * 18 - crouch * 38,
        -0.25 + turning * (high ? 2.24 : -0.31) + tilt - crouch * 0.26, 1, false, crouch * 36);
    } else if (high) {
      sprite('upright', fishX, ground - 81 - pose * 104,
        237 + (1 - pose) * 60, 457 - (1 - pose) * 109, (1 - pose) * -0.62 + tilt);
    } else {
      sprite('bend', fishX + 9, ground - 81 - pose * 32,
        369 + (1 - pose) * 85, 306 - (1 - pose) * 47, (1 - pose) * 0.26 + tilt);
    }
  }
  if (middle.bump > 0) {
    ctx.translate(centers[1] + middle.x - shove * 178, 622);
    ctx.scale(-shove, 1);
    ctx.globalAlpha = middle.bump;
    ctx.strokeStyle = '#fff0b6';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(8, 0); ctx.lineTo(43, -22);
    ctx.moveTo(0, -14); ctx.lineTo(12, -51);
    ctx.moveTo(-12, -8); ctx.lineTo(-35, -30);
    ctx.stroke();
  }
  ctx.restore();
}

function setNoise(tick) {
  const pixels = noiseCtx.createImageData(noise.width, noise.height);
  let seed = 1 + tick * 217;
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const shade = seed >>> 24;
    pixels.data[i] = shade;
    pixels.data[i + 1] = shade;
    pixels.data[i + 2] = shade;
    pixels.data[i + 3] = 255;
  }
  noiseCtx.putImageData(pixels, 0, 0);
}

let lastNoiseTick = -1;
function televisionNoise(tick) {
  if (tick === lastNoiseTick) return;
  lastNoiseTick = tick;
  setNoise(tick);
}

function tuningStatic(now) {
  const { x, y, w, h } = screen;
  const animate = !reducedMotion.matches;
  const tick = animate ? Math.floor(now * 36) : 0;
  const surge = animate ? Math.max(0, ...staticPeaks.map(at => 1 - Math.abs(at - now) / 0.115)) : 0;
  televisionNoise(tick);
  ctx.fillStyle = '#20364d';
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = 0.69 + surge * 0.24;
  ctx.drawImage(noise, x, y, w, h);
  if (animate) {
    // Let narrow bands lose horizontal sync while the rest of the scene stays steady.
    for (let i = 0; i < 3; i++) {
      const line = (h + 53 * i - (tick * (9 + i * 3)) % h) % h;
      const shift = Math.sin(tick * 2 + i) * (14 + surge * 32);
      ctx.globalAlpha = 0.88;
      ctx.drawImage(noise, 0, Math.floor(line / h * 79), 180, 5,
        x + shift - 52, y + line, w + 104, 10 + surge * 13);
      ctx.fillStyle = i % 2 ? '#9cbedc65' : '#081b32a8';
      ctx.fillRect(x, y + line, w, 3 + surge * 4);
    }
  }
  ctx.globalAlpha = 1;
}

function television(now, intro) {
  const { x, y, w, h } = screen;
  ctx.fillStyle = '#143d77';
  ctx.beginPath();
  ctx.roundRect(663, 119, 556, 305, 21);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x - 3, y - 3, w + 6, h + 6, 13);
  ctx.clip();
  if (intro || now < 0) {
    ctx.fillStyle = '#182e4e';
    ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  } else if (now < staticDuration) {
    tuningStatic(now);
  } else {
    broadcast(now);
  }
  ctx.restore();
  sprite('tv', 923, 257, 541, 301);
}

function broadcast(now) {
  const { x, y, w, h } = screen;
  ctx.fillStyle = '#5f99d7';
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  sprite('broadcast', x + w / 2, y + h / 2, w + 5, h + 5, 0, 0.58);
  ctx.fillStyle = '#3977c44f';
  ctx.fillRect(x, y, w, h);
  if (now < run.musicAt) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (run.musicAt - now) / titleFade);
    // Original custom title artwork, reflowed into two centered lines.
    const titleWidth = w - 29;
    const titleHeight = titleWidth * art.tvTitle.naturalHeight / art.tvTitle.naturalWidth;
    ctx.drawImage(art.tvTitle, x + (w - titleWidth) / 2, y + 52, titleWidth, titleHeight);
    ctx.restore();
  } else {
    fishGroup(sampleMotion(run.tv, now), true);
  }
  const tick = reducedMotion.matches ? 0 : Math.floor(Math.max(0, now) * 8);
  televisionNoise(tick);
  const flicker = now >= run.musicAt && !reducedMotion.matches && ((now + 0.73) % 5.3 < 0.14);
  ctx.globalAlpha = flicker ? 0.34 : 0.15;
  ctx.drawImage(noise, x, y, w, h);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#112d5827';
  for (let line = y; line < y + h; line += 6) ctx.fillRect(x, line, w, 1.5);
  if (flicker) {
    ctx.fillStyle = '#d3ecff38';
    ctx.fillRect(x, y + 68, w, 11);
  }
}

function attack(now, motion) {
  const note = attackBeats.findLast(event => event.at <= now);
  if (!note) return;
  const progress = (now - note.at) / (note.direction === 'up' ? 0.47 : 0.41);
  if (progress >= 1) return;
  const reach = Math.sin(Math.PI * progress);
  if (note.direction === 'up') {
    sprite('net', -208 + reach * 378 + motion.x * 0.85, 151 + reach * 342, 660, 394,
      0.12 - reach * 0.15, Math.min(1, reach * 4), true);
  } else {
    const rightSide = note.direction === 'left';
    const side = rightSide ? 1 : -1;
    const x = width / 2 + side * (915 - reach * 342) + motion.x * 0.53;
    const y = 107 + reach * 278;
    const close = Math.max(0, Math.min(1, (progress - 0.43) / 0.055, (0.71 - progress) / 0.055));
    const opacity = Math.min(1, reach * 5);
    const angle = side * (-0.17 + reach * 0.32 + close * 0.19);
    sprite('reach', x, y, 400 - close * 30, 369, angle, opacity * (1 - close), !rightSide);
    sprite('grab', x, y + 5, 367, 369, angle, opacity * close, !rightSide);
  }
}

function draw(now, intro) {
  ctx.fillStyle = '#277cf1';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(art.wall, 0, 0, width, 460, 0, 0, width, 553);
  ctx.drawImage(art.floor, 0, 460, width, 392, 0, 547, width, 305);
  ctx.drawImage(art.decor, 0, 0);
  // Four individual legs; rear pair recedes in perspective.
  ctx.save();
  ctx.strokeStyle = '#001b3c';
  ctx.lineWidth = 7;
  ctx.lineJoin = 'round';
  for (const [x, top, bottom, rear] of [[320, 490, 762, true], [1480, 490, 762, true], [109, 640, 875, false], [1691, 640, 875, false]]) {
    ctx.fillStyle = rear ? '#607894' : '#8497b0';
    ctx.beginPath();
    ctx.roundRect(x, top, 38, bottom - top, 7);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = rear ? '#405b7a' : '#607894';
    ctx.fillRect(x + 25, top + 5, 9, bottom - top - 10);
  }
  ctx.restore();
  sprite('board', width / 2, 544, 1698, 249);
  ctx.save();
  ctx.translate(923, 106.5);
  ctx.scale(0.92, 0.92);
  ctx.translate(-923, -106.5);
  television(now, intro);
  ctx.restore();
  const motion = sampleMotion(run?.player ?? [], now);
  ctx.save();
  ctx.translate(0, -175);
  if (!intro) attack(now, motion);
  const middle = sampleMotion(run?.player ?? [], now, true);
  fishGroup(motion, false, middle, now - attemptAt);
  ctx.restore();
}

function scheduleStatic() {
  const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * staticDuration), audio.sampleRate);
  const samples = buffer.getChannelData(0);
  let seed = 73811;
  for (let i = 0; i < samples.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    samples[i] = seed / 2147483648 - 1;
  }
  const source = audio.createBufferSource();
  source.buffer = buffer;
  const filter = audio.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1780;
  filter.Q.value = 0.4;
  const envelope = audio.createGain();
  const gain = envelope.gain;
  gain.setValueAtTime(0, audioOrigin);
  gain.linearRampToValueAtTime(0.22, audioOrigin + 0.035);
  for (const peak of staticPeaks) {
    gain.linearRampToValueAtTime(0.51, audioOrigin + peak);
    gain.linearRampToValueAtTime(0.18, audioOrigin + peak + 0.12);
  }
  gain.linearRampToValueAtTime(0, audioOrigin + staticDuration);
  source.connect(filter).connect(envelope).connect(master);
  source.start(audioOrigin);
}

function scheduleClip(buffer, at, volume = 1) {
  if (!buffer) return;
  const source = audio.createBufferSource();
  source.buffer = buffer;
  const gain = audio.createGain();
  gain.gain.value = volume;
  source.connect(gain).connect(master);
  source.start(audioOrigin + at);
}

function decodeClip(base64) {
  return audio.decodeAudioData(Uint8Array.from(atob(base64), char => char.charCodeAt(0)).buffer);
}

function loadGameAudio() {
  gameAudioPromise ??= Promise.all(Object.entries(FishGameAudio).map(async ([key, mp3]) =>
    [key, await decodeClip(mp3).catch(() => null)])).then(Object.fromEntries);
  return gameAudioPromise;
}

function nowInRun() {
  return audioOrigin === undefined ? (performance.now() - clockOrigin) / 1000 : audio.currentTime - audioOrigin;
}

function say(text) {
  if (status.textContent !== text) status.textContent = text;
}

function renderJudgment(now) {
  const note = run.responses.findLast(note => note.result);
  const remaining = note ? (note.hitAt ?? (note.at + goodWindow)) + 0.4 - now : 0;
  const result = remaining > 0 ? note.result : null;
  judgment.hidden = !result || result === 'good';
  if (judgment.hidden) return result === 'good' ? 'Good!' : '';
  const label = result === 'perfect' ? 'perfect' : 'miss';
  judgment.dataset.result = label;
  judgment.style.opacity = Math.min(1, remaining / 0.1);
  return label === 'perfect' ? 'Perfect!' : 'Miss!';
}

function renderBeat(now) {
  if (now < run.tv[0].at) {
    if (now >= staticDuration) say('Watch the TV.');
    return;
  }
  byId('beat-status').hidden = false;
  const phrase = run.phrases.findLast(({ demo }) => demo[0].at <= now);
  const responding = now >= phrase.response[0].at - goodWindow;
  byId('phase').textContent = responding ? 'Your turn' : 'Watch the TV';
  const round = 'Round ' + (run.phrases.indexOf(phrase) + 1) + ' / ' + run.phrases.length;
  if (byId('round').textContent !== round) byId('round').textContent = round;
  const notes = responding ? phrase.response : phrase.demo;
  const current = notes.findLastIndex(note => note.at <= now);
  pips.forEach((pip, index) => {
    const note = notes[index];
    pip.hidden = !note;
    pip.className = ['miss', 'wrong'].includes(note?.result) ? 'miss' :
      note?.result ? 'hit' : index === current ? 'current' : '';
  });
  say(renderJudgment(now) || (responding ? 'Jump on the beat with the middle fish.' : 'Watch the TV.'));
}

function loop() {
  const now = nowInRun();
  run.advance(now);
  draw(now, false);
  if (now < run.end) {
    renderBeat(now);
    frame = requestAnimationFrame(loop);
    return;
  }
  stop();
  say(run.score + ' / ' + run.responses.length + ' jumps on beat');
  byId('phase').textContent = 'Show complete';
  pips.forEach(pip => { pip.hidden = true; });
  start.hidden = false;
  start.textContent = 'Play again';
}

function stop() {
  cancelAnimationFrame(frame);
  cancelAnimationFrame(introFrame);
  judgment.hidden = true;
  master?.disconnect();
  master = undefined;
}

async function play() {
  stop();
  start.disabled = true;
  const version = ++playVersion;
  const Audio = window.AudioContext || window.webkitAudioContext;
  audioOrigin = undefined;
  let voice;
  let tracks = {};
  if (Audio) {
    try {
      audio ??= new Audio();
      const resume = audio.resume();
      titleVoicePromise ??= decodeClip(FishTitleVoice.wav).catch(() => null);
      [, voice, tracks] = await Promise.all([resume, titleVoicePromise, loadGameAudio()]);
      if (version !== playVersion) return;
      if (audio.state !== 'running') throw new Error('Audio unavailable');
      master = audio.createGain();
      master.gain.value = muted ? 0 : 0.55;
      master.connect(audio.destination);
      audioOrigin = audio.currentTime + 0.085;
    } catch {
      // Timing remains playable when the browser cannot start audio.
    }
  }
  if (version !== playVersion) return;
  const voiceDuration = voice?.duration ?? FishTitleVoice.duration;
  run = createRun(staticDuration + voiceDuration + titleHold + titleFade, tracks.music?.duration);
  attackBeats = [...run.responses];
  clockOrigin = performance.now() + 85;
  attemptAt = -Infinity;
  start.disabled = false;
  start.hidden = true;
  byId('round').textContent = 'Level 2';
  byId('beat-status').hidden = true;
  say('Tuning the TV…');
  if (master) {
    scheduleStatic();
    scheduleClip(voice, staticDuration);
    for (const clip of run.clips) scheduleClip(tracks[clip.key], clip.at, clip.gain);
  }
  loop();
}

function input(direction) {
  const button = points.find(point => point.dataset.direction === direction);
  button.classList.add('pressed');
  clearTimeout(button.release);
  button.release = setTimeout(() => button.classList.remove('pressed'), 115);
  if (!run) {
    attemptAt = performance.now() / 1000;
    return;
  }
  if (!start.hidden) return;
  const now = nowInRun();
  const hit = run.hit(direction, now);
  attemptAt = !hit || hit.result === 'wrong' ? now : -Infinity;
}

for (const point of points) {
  point.addEventListener('pointerdown', event => {
    if (event.button === 0) {
      event.preventDefault();
      input(point.dataset.direction);
    }
  });
  point.addEventListener('click', event => {
    if (event.detail === 0) input(point.dataset.direction);
  });
}
document.addEventListener('keydown', event => {
  if (event.code === 'Escape') {
    window.location.assign(document.querySelector('header a').href);
  }
  const direction = keys[event.code];
  if (!direction || event.repeat || event.altKey || event.metaKey || event.ctrlKey) return;
  event.preventDefault();
  input(direction);
});

start.addEventListener('click', play);
byId('sound').addEventListener('click', event => {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.55;
  event.currentTarget.textContent = muted ? 'Unmute' : 'Mute';
  event.currentTarget.setAttribute('aria-pressed', String(muted));
});
window.addEventListener('pagehide', () => {
  playVersion++;
  stop();
});
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  run = undefined;
  attemptAt = -Infinity;
  start.hidden = false;
  start.disabled = !art.net;
  start.textContent = 'Start';
  byId('round').textContent = 'Level 2';
  byId('beat-status').hidden = true;
  say('Watch the TV, then jump with the middle fish.');
  if (!start.disabled) introFrame = requestAnimationFrame(intro);
});

function intro(now) {
  if (run) return;
  draw(now / 1000, true);
  introFrame = requestAnimationFrame(intro);
}
ready.then(() => {
  start.disabled = false;
  introFrame = requestAnimationFrame(intro);
}).catch(() => say('Could not load the kitchen artwork. Reload to try again.'));
