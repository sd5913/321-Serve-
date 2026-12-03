'use strict';

const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.ENTRY_URL || 'http://127.0.0.1:8907/';
const entries = [
  ['index.html', '#tutorialContinue', 2],
  ['assets/fish-beat-kitchen/index.html', '#fishLessonNext', 2],
  ['assets/sushi-making/index.html', '#sushiLessonNext', 1],
  ['level04/index.html', '#roastLessonNext', 2]
];

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_PATH, args: ['--autoplay-policy=no-user-gesture-required']
  });
  try {
    for (const [index, [url, next, clicks]] of entries.entries()) {
      const level = index + 1;
      const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(() => {
        window.animationCues = [];
        const play = HTMLMediaElement.prototype.play;
        let contact, print;
        window.addEventListener('demo-stamp-impact', () => { contact = performance.now(); });
        document.addEventListener('animationstart', event => {
          if (event.animationName === 'print' && event.target.matches('.rcp-paper')) print = performance.now();
        }, true);
        HTMLMediaElement.prototype.play = function (...args) {
          const cue = this.src.match(/\/audio\/ui-sounds\/(stamp|print)\.wav$/)?.[1];
          if (cue) animationCues.push({ cue, elapsed: performance.now() - (cue === 'stamp' ? contact : print), media: this });
          return play.apply(this, args);
        };
      });
      await page.goto(base + url);
      if (level === 1) {
        await page.click('#start');
        await page.evaluate(() => ServeSelectLevel(3));
        await page.click('#playLevel');
      }
      for (let click = 0; click < clicks; click++) await page.click(next);
      await page.waitForFunction(() => window.DemoStamp?.state.impact);
      assert.equal(await page.evaluate(() => animationCues.filter(item => item.cue === 'stamp').length), 1);
      const result = level === 1 ? '#results' : '#uiResults';
      await page.evaluate(({ result, level }) => {
        const panel = document.querySelector(result);
        panel.hidden = false;
        ReceiptResults.show(panel, { level, accuracy: 50, labels: ['on-beat', 'too-late'] });
      }, { result, level });
      await page.waitForFunction(() => animationCues.some(item => item.cue === 'print'), null, { timeout: 4000 });
      const cues = await page.evaluate(() => animationCues.map(({ cue, elapsed, media }) => ({ cue, elapsed, duration: media.duration })));
      assert.deepEqual(cues.map(({ cue }) => cue), ['stamp', 'print']);
      assert.ok(cues.every(({ elapsed }) => elapsed >= 0 && elapsed < 20), JSON.stringify(cues));
      assert.ok(cues[0].duration < 0.21 && cues[1].duration < 3.13, JSON.stringify(cues));
      await page.locator(result).evaluate(panel => { panel.hidden = true; });
      await page.waitForFunction(() => animationCues.find(item => item.cue === 'print').media.paused);
      assert.deepEqual(errors, []);
      console.log('PASS level ' + level + ': stamp contact and receipt animation trigger the trimmed cues once.');
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

