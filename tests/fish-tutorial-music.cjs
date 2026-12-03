'use strict';

const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.ENTRY_URL || 'http://127.0.0.1:8893/';

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_PATH, args: ['--autoplay-policy=no-user-gesture-required']
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => {
      window.tutorialSources = [];
      window.gainRamps = [];
      window.stoppedSources = [];
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (at, offset = 0, ...args) {
        tutorialSources.push({ at, offset, loop: this.loop, duration: this.buffer?.duration, node: this });
        return start.call(this, at, offset, ...args);
      };
      const stop = AudioBufferSourceNode.prototype.stop;
      AudioBufferSourceNode.prototype.stop = function (at, ...args) {
        stoppedSources.push({ at, node: this });
        return stop.call(this, at, ...args);
      };
      const ramp = AudioParam.prototype.linearRampToValueAtTime;
      AudioParam.prototype.linearRampToValueAtTime = function (value, at) {
        gainRamps.push({ value, at, param: this });
        return ramp.call(this, value, at);
      };
    });
    await page.goto(base + 'assets/fish-beat-kitchen/index.html');
    await page.waitForFunction(() => window.FishTutorial?.phase === 'intro' && FishTutorial.active);
    await page.click('#fishLessonNext');
    await page.waitForFunction(() => tutorialSources.some(({ loop }) => loop), null, { timeout: 4000 });
    const loopRamps = await page.evaluate(() => {
      const music = tutorialSources.find(({ loop }) => loop);
      return {
        duration: music.duration,
        wraps: gainRamps.some(({ value, at, param }) =>
          value === 0 && Math.abs(at - music.at - music.duration) < 0.001 &&
          gainRamps.some(next => next.param === param && next.value > 0 && next.at > at && next.at < at + 0.8))
      };
    });
    assert.ok(loopRamps.duration >= 68 && loopRamps.wraps);
    const assertSynced = async () => {
      const result = await page.evaluate(() => {
        const close = (a, b) => Math.abs(a - b) < 0.001;
        const excerpt = tutorialSources.filter(({ loop }) => loop).at(-1);
        const whole = FishRhythm.createRun();
        const selected = FishTutorial.lesson === 0 ? whole.phrases.slice(0, 2) : whole.phrases.slice(2, 4);
        const matches = (local, full) => local.length === full.length &&
          local.every((note, i) => close(note.at + excerpt.offset, full[i].at));
        return {
          sameClock: close(excerpt.at, audioOrigin),
          sameSection: close(excerpt.offset, run.musicOffset) &&
            close(excerpt.node.loopStart, excerpt.offset) &&
            close(excerpt.node.loopEnd, excerpt.offset + run.end),
          tv: matches(run.tv, selected.flatMap(phrase => phrase.demo)),
          board: matches(run.responses, selected.flatMap(phrase => phrase.response)),
          cues: run.clips.every(({ at }) => tutorialSources.some(clip => !clip.loop && close(clip.at, excerpt.at + at))),
          staticAtStart: tutorialSources.some(clip => !clip.loop && close(clip.duration, 0.72) && close(clip.at, excerpt.at)),
          fadeAtWrap: gainRamps.some(({ value, at }) => value === 0 && close(at, excerpt.at + run.end))
        };
      });
      assert.ok(Object.values(result).every(Boolean), JSON.stringify(result));
    };
    await page.click('#fishLessonNext');
    await page.waitForFunction(() => FishTutorial.phase === 'demo' && !document.getElementById('fishLessonPause').hidden);
    await assertSynced();
    await page.click('#fishLessonPause');
    await page.waitForFunction(() => audio.state === 'suspended');
    await page.click('#fishLessonResume');
    await page.waitForFunction(() => audio.state === 'running');
    await page.click('#fishLessonPause');
    await page.click('#fishLessonRestart');
    await page.waitForFunction(() => FishTutorial.phase === 'demo' && !document.getElementById('fishLessonPause').hidden);
    await assertSynced();
    await page.waitForFunction(() => FishTutorial.phase === 'practice');
    await page.waitForFunction(() => !document.getElementById('fishLessonPause').hidden);
    await assertSynced();
    const responses = await page.evaluate(() => FishTutorial.notes.map(({ at, direction }) => ({ at, direction })));
    for (const { at, direction } of responses) {
      await page.waitForFunction(t => FishTutorial.elapsed >= t - 0.03, at, { polling: 5 });
      await page.keyboard.press(direction === 'left' ? 'a' : 'd');
    }
    await page.waitForFunction(() => FishTutorial.phase === 'explain' && FishTutorial.lesson === 1);
    await page.click('#fishLessonNext');
    await page.waitForFunction(() => FishTutorial.phase === 'demo' && !document.getElementById('fishLessonPause').hidden);
    await assertSynced();
    await page.evaluate(() => { window.finalExcerpt = tutorialSources.filter(({ loop }) => loop).at(-1).node; });
    await page.click('#fishLessonSkip');
    await page.waitForFunction(() => stoppedSources.some(({ node }) => node === window.finalExcerpt));
    await page.waitForFunction(() => document.getElementById('levelScreen').dataset.entryState === 'playing');
    assert.deepEqual(errors, []);
    console.log('PASS: both lessons match the formal chart; audio, visual cues, restart, practice, fades and tutorial exit verified.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
