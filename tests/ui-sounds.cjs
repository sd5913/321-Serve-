'use strict';

const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.ENTRY_URL || 'http://127.0.0.1:8893/';
const countSounds = [['count', '3'], ['count', '2'], ['count', '1'], ['go', 'GO!']];

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_PATH, args: ['--autoplay-policy=no-user-gesture-required']
  });
  try {
    const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 760 } });
    await context.addInitScript(() => {
      window.uiCues = [];
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        const name = new URL(this.src || location.href).pathname.match(/\/audio\/ui-sounds\/([a-z]+)\.wav$/)?.[1];
        if (name) {
          const count = document.querySelector('#tutorialCount:not([hidden]), #uiCount:not([hidden])');
          uiCues.push([name, count?.alt ?? '', this.currentTime]);
        }
        return play.call(this);
      };
    });
    const read = page => page.evaluate(() => uiCues.map(item => item.slice(0, 2)));
    const countdown = async page => (await read(page)).filter(([name]) => name === 'count' || name === 'go');
    const latest = async page => (await read(page)).at(-1)?.[0];

    const main = await context.newPage();
    await main.goto(base + 'index.html');
    await main.click('#start');
    assert.equal(await latest(main), 'button');
    await main.keyboard.press('ArrowRight');
    assert.equal(await latest(main), 'switch');
    await main.click('#previousLevel');
    assert.equal(await latest(main), 'switch');
    await main.click('#playLevel');
    assert.equal(await latest(main), 'start');
    await main.click('#skipTutorial');
    await main.waitForFunction(() => state === 'playing');
    assert.deepEqual(await countdown(main), countSounds);
    await main.keyboard.press('Escape');
    assert.equal(await latest(main), 'pause');
    await main.click('#pauseHome');
    assert.equal(await latest(main), 'pause');
    await main.click('#cancelQuit');
    assert.equal(await latest(main), 'button');
    await main.click('#resume');
    await main.click('#sound');
    const mutedCues = (await read(main)).length;
    await main.click('#pause');
    assert.equal((await read(main)).length, mutedCues);

    for (const folder of ['fish-beat-kitchen', 'sushi-making']) {
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(base + 'assets/' + folder + '/index.html');
      if (folder === 'fish-beat-kitchen') await page.click('#fishLessonSkip');
      await page.waitForFunction(() => document.getElementById('levelScreen').dataset.entryState === 'playing');
      assert.deepEqual(await countdown(page), countSounds);
      await page.click('#uiPause');
      assert.equal(await latest(page), 'pause');
      await page.click('#uiSettings');
      assert.equal(await latest(page), 'button');
      assert.deepEqual(errors, []);
      await page.close();
    }
    console.log('PASS: selector, start, pause/exit, buttons, mute, and 3/2/1/GO synchronization in levels 1–3.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
