(function (root) {
  'use strict';

  // Rice Rice Baby judges against 24% and 40% of its 140 BPM beat.
  const riceBeat = 60 / 140;
  const perfectWindow = 0.24 * riceBeat;
  const goodWindow = 0.4 * riceBeat;
  const jumpDuration = 0.36;
  const upWindup = 0.30;
  const upHold = 0.085;
  const upRelease = 0.055;
  const keys = { KeyA: 'left', KeyD: 'right', KeyW: 'up' };
  const musicDuration = 68.414694;
  // Clip starts measured by matching the supplied cues against the full mix minus the backing track.
  // The three columns are TV start, board start, and the TV clip's gain in the reference.
  const tripleClips = [
    [1.766667, 3.566667, 0.933], [5.200000, 6.966644, 0.836],
    [15.499977, 17.266621, 0.871], [18.899955, 20.666621, 0.867],
    [25.799955, 27.566621, 0.907], [29.199932, 30.966599, 0.907],
    [36.099932, 37.866599, 0.920], [39.533265, 41.299909, 0.930],
    [42.899909, 44.666576, 0.856], [46.366576, 48.133243, 0.870],
    [60.066553, 61.866553, 0.856], [63.499887, 65.299864, 0.873]
  ];
  const singleClips = [
    8.766644, 10.466644, 12.166644, 13.933311, 22.433288, 24.133288,
    32.733265, 34.466599, 49.899909, 51.599909, 53.333220, 55.033220, 56.733220, 58.466553
  ];
  // Each supplied clip contains some lead-in; these are the audible transients within it.
  const tvOnsets = [0.0900, 0.5234, 0.9567];
  const boardOnsets = [0.0362, 0.4710, 0.9051];
  const singleOnsets = [0.0236, 0.8591];
  const step = { left: -1, right: 1, up: 0 };
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const groups = tripleClips.map(([tvAt, boardAt, gain], i) => ({
    direction: i % 2 ? 'right' : 'left', at: tvAt,
    demoTimes: tvOnsets.map(onset => tvAt + onset),
    responseTimes: boardOnsets.map(onset => boardAt + onset),
    clips: [{ key: 'tvTriple', at: tvAt, gain }, { key: 'boardTriple', at: boardAt }]
  })).concat(singleClips.map(at => ({
    direction: 'up', at,
    demoTimes: [at + singleOnsets[0]], responseTimes: [at + singleOnsets[1]],
    clips: [{ key: 'singlePair', at }]
  }))).sort((a, b) => a.at - b.at);

  function jump(track, direction, at, note) {
    const from = track.at(-1)?.to ?? 0;
    const to = from + step[direction] * 68;
    track.push({ direction, at, from, to, note });
  }

  function makeTracks(phrasesOnScore, offset) {
    const tv = [];
    const player = [];
    const responses = [];
    const phrases = phrasesOnScore.map(({ direction, demoTimes, responseTimes }) => {
      const demo = demoTimes.map(at => ({ at: at + offset, direction }));
      const response = responseTimes.map(at => ({ at: at + offset, direction, result: null }));
      for (const note of demo) jump(tv, direction, note.at);
      for (const note of response) jump(player, direction, note.at, note);
      responses.push(...response);
      return { demo, response };
    });
    const clips = phrasesOnScore.flatMap(group => group.clips.map(clip => ({ ...clip, at: clip.at + offset })));
    return { clips, phrases, responses, tv, player };
  }

  function createTutorialRun(lesson) {
    const directionMatches = lesson === 0 ? group => group.direction !== 'up' : group => group.direction === 'up';
    const excerpt = groups.filter(directionMatches).slice(0, 2);
    // Leave enough lead-in for TV static and the windup before an upward jump.
    const musicOffset = excerpt[0].at - 1.15;
    const tracks = makeTracks(excerpt, -musicOffset);
    return { ...tracks, musicAt: 0, musicOffset, end: tracks.responses.at(-1).at + 1 };
  }

  function createRun(musicAt = 0, duration = musicDuration) {
    const tracks = makeTracks(groups, musicAt);
    const { responses } = tracks;
    let score = 0;

    function advance(now) {
      for (const note of responses) {
        if (note.at + goodWindow >= now) break;
        note.result ??= 'miss';
      }
    }

    function hit(direction, now) {
      advance(now);
      const note = responses.find(note => !note.result && Math.abs(now - note.at) <= goodWindow);
      if (!note) return null;
      note.hitAt = now;
      if (note.direction === direction) {
        note.result = Math.abs(now - note.at) <= perfectWindow ? 'perfect' : 'good';
        score++;
      } else {
        note.result = 'wrong';
      }
      return note;
    }

    const clips = [{ key: 'music', at: musicAt }, ...tracks.clips];
    return { ...tracks, musicAt, clips, advance, hit,
      end: musicAt + duration, get score() { return score; } };
  }

  function sampleMotion(track, now, controlled = false) {
    const next = track.find(event => event.at > now);
    const windingUp = next?.direction === 'up'
      ? clamp((now - (next.at - upWindup)) / (upWindup - upHold), 0, 1) : 0;
    const windup = windingUp * windingUp * (3 - 2 * windingUp);
    const move = track.findLast(event => event.at <= now);
    if (!move) return { x: 0, lift: 0, pose: 0, crouch: windup };
    const { direction, note } = move;
    const hit = controlled && (note.result === 'perfect' || note.result === 'good');
    const failed = controlled && !hit && now >= move.at + goodWindow;
    const start = hit ? Math.max(move.at, note.hitAt) : controlled ? move.at + goodWindow : move.at;
    const duration = Math.min(failed ? 0.31 : jumpDuration, (next?.at ?? Infinity) - start);
    const progress = clamp((now - start) / duration, 0, 1);
    const release = direction === 'up' ? clamp(1 - (now - start) / upRelease, 0, 1) : 0;
    const travel = failed ? 1 - (1 - progress) ** 3 : progress * progress * (3 - 2 * progress);
    const arc = 4 * progress * (1 - progress);
    const stumble = failed && direction === 'up' ? arc : 0;
    const bump = failed && direction !== 'up' ? Math.max(0, 1 - Math.abs(progress - 0.17) * 5) : 0;
    return {
      x: move.from + (move.to - move.from) * travel,
      lift: arc * (stumble ? 0.18 : failed ? 0.48 : 1),
      pose: Math.min(1, arc * (stumble ? 0.3 : failed ? 0.72 : 1.38)),
      crouch: Math.max(windup, release * release),
      failed,
      bump,
      stumble,
      direction
    };
  }

  const api = { perfectWindow, goodWindow, keys, createRun, createTutorialRun, sampleMotion };
  root.FishRhythm = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
