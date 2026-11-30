const { test } = require('node:test');
const assert = require('node:assert/strict');
const { perfectWindow, goodWindow, keys, createRun, createTutorialRun, sampleMotion } =
  require('../assets/fish-beat-kitchen/rhythm.js');

test('the score follows the measured audio cues on the music clock', () => {
  const musicAt = 2.62;
  const run = createRun(musicAt);
  assert.equal(run.phrases.filter(phrase => phrase.demo.length === 3).length, 12);
  assert.equal(run.phrases.filter(phrase => phrase.demo.length === 1).length, 14);
  assert.equal(run.tv.length, 50);
  assert.equal(run.responses.length, 50);
  assert.ok(Math.abs(run.end - musicAt - 68.414694) < 0.001);
  assert.ok(Math.abs(run.tv[0].at - musicAt - 1.856667) < 0.001);
  assert.ok(Math.abs(run.responses[0].at - musicAt - 3.602867) < 0.001);
  const up = run.phrases.find(({ demo }) => demo[0].direction === 'up');
  assert.ok(Math.abs(up.demo[0].at - musicAt - 8.790244) < 0.001);
  assert.ok(Math.abs(up.response[0].at - musicAt - 9.625744) < 0.001);
  assert.ok(Math.abs(run.responses.at(-1).at - musicAt - 66.204964) < 0.001);
  for (const { demo, response } of run.phrases) {
    assert.ok(response[0].at > demo.at(-1).at);
    assert.deepEqual(response.map(note => note.direction), demo.map(note => note.direction));
  }
  assert.deepEqual(keys, { KeyA: 'left', KeyD: 'right', KeyW: 'up' });
});

test('tutorial excerpts keep the formal chart offsets for every jump and effect', () => {
  const full = createRun();
  for (const [lesson, indexes] of [[0, [0, 1]], [1, [2, 3]]]) {
    const tutorial = createTutorialRun(lesson);
    const phrases = indexes.map(i => full.phrases[i]);
    const compare = (actual, expected) => {
      assert.equal(actual.length, expected.length);
      actual.forEach((note, i) => {
        assert.equal(note.direction, expected[i].direction);
        assert.ok(Math.abs(note.at + tutorial.musicOffset - expected[i].at) < 1e-8);
      });
    };
    compare(tutorial.tv, phrases.flatMap(phrase => phrase.demo));
    compare(tutorial.responses, phrases.flatMap(phrase => phrase.response));
    const clips = lesson === 0 ? full.clips.slice(1, 5) : full.clips.slice(5, 7);
    assert.equal(tutorial.clips.length, clips.length);
    tutorial.clips.forEach((clip, i) => {
      assert.equal(clip.key, clips[i].key);
      assert.equal(clip.gain, clips[i].gain);
      assert.ok(Math.abs(clip.at + tutorial.musicOffset - clips[i].at) < 1e-8);
    });
    assert.ok(tutorial.tv[0].at >= 1.15 && tutorial.end > tutorial.responses.at(-1).at);
    tutorial.responses[0].result = 'miss';
    assert.equal(createTutorialRun(lesson).responses[0].result, null);
  }
});

test('a late valid tap lands at its target by the next triple cue', () => {
  const run = createRun();
  const [first, second] = run.responses;
  run.hit('left', first.at + goodWindow - 0.001);
  const landing = sampleMotion(run.player, second.at - 0.001, true);
  assert.ok(Math.abs(landing.x + 68) < 0.01);
  assert.ok(landing.lift < 0.02);
});

test('the player uses the previous level’s absolute timing windows', () => {
  assert.equal(perfectWindow, 0.24 * (60 / 140));
  assert.equal(goodWindow, 0.4 * (60 / 140));
  for (const [delta, result] of [
    [-perfectWindow + 0.001, 'perfect'],
    [perfectWindow + 0.001, 'good'],
    [-goodWindow + 0.001, 'good'],
    [goodWindow + 0.001, undefined]
  ]) {
    const run = createRun();
    const first = run.responses[0];
    assert.equal(run.hit('left', first.at + delta)?.result, result);
  }
});

test('only the middle fish waits for input and both sides still jump on the beat', () => {
  const run = createRun();
  const [first] = run.responses;
  const now = first.at + 0.1;
  assert.ok(sampleMotion(run.player, now).lift > 0.5);
  assert.equal(sampleMotion(run.player, now, true).lift, 0);
  const hit = run.hit('left', now);
  assert.equal(hit.result, 'perfect');
  assert.ok(sampleMotion(run.player, now + 0.08, true).lift > 0.5);
});

test('an incorrect lateral jump collides and lands at the same target before the next jump', () => {
  const run = createRun();
  const [first, second] = run.responses;
  assert.equal(run.hit('up', first.at).result, 'wrong');
  assert.equal(run.score, 0);
  const collision = sampleMotion(run.player, first.at + goodWindow + 0.04, true);
  assert.ok(collision.bump > 0);
  assert.equal(collision.direction, 'left');
  assert.equal(sampleMotion(run.player, first.at + 0.52, true).x, -68);
  assert.equal(sampleMotion(run.player, second.at, true).x, -68);
  assert.equal(run.hit('left', second.at).result, 'perfect');
  assert.equal(sampleMotion(run.player, second.at + 0.48, true).x, -136);

  const right = run.responses.find(note => note.direction === 'right');
  run.advance(right.at + goodWindow + 0.04);
  const rightBump = sampleMotion(run.player, right.at + goodWindow + 0.04, true);
  assert.equal(rightBump.direction, 'right');
  assert.ok(rightBump.bump > 0);
});

test('a missed up jump stumbles below the two other fish and keeps its lateral position', () => {
  const run = createRun();
  const up = run.responses.find(note => note.direction === 'up');
  const apex = up.at + goodWindow + 0.08;
  run.advance(apex);
  const center = sampleMotion(run.player, apex, true);
  const sides = sampleMotion(run.player, apex);
  assert.equal(up.result, 'miss');
  assert.ok(center.stumble > 0);
  assert.ok(center.lift > 0 && center.lift < sides.lift);
  assert.equal(center.x, sides.x);
  assert.equal(sampleMotion(run.player, up.at + 0.52, true).x, center.x);
});

test('vertical jumps bend down before takeoff on the television and on the board', () => {
  const run = createRun();
  const up = run.responses.find(note => note.direction === 'up');
  assert.equal(run.hit('up', up.at - 0.02).result, 'perfect');
  const demo = run.tv.find(note => note.direction === 'up');
  for (const [track, at, controlled] of [
    [run.tv, demo.at, false], [run.player, up.at, false], [run.player, up.at, true]
  ]) {
    const rest = sampleMotion(track, at - 0.32, controlled);
    const starting = sampleMotion(track, at - 0.25, controlled);
    const crouching = sampleMotion(track, at - 0.14, controlled);
    assert.equal(rest.crouch, 0);
    assert.ok(starting.crouch > 0.1 && starting.crouch < 0.35);
    assert.ok(crouching.crouch > 0.65 && crouching.crouch < 1);
    assert.equal(crouching.lift, 0);
    assert.equal(crouching.x, rest.x);
    for (const time of [at - 0.075, at - 0.025, at]) {
      const planted = sampleMotion(track, time, controlled);
      assert.equal(planted.crouch, 1);
      assert.equal(planted.lift, 0);
    }
    const jumping = sampleMotion(track, at + 0.10, controlled);
    assert.equal(jumping.crouch, 0);
    assert.ok(jumping.lift > 0.5);
    assert.equal(jumping.x, rest.x);
  }
  assert.equal(sampleMotion(run.tv, run.tv[0].at - 0.04).crouch, 0);
});
