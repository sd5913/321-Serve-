'use strict';

const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const entry = pathToFileURL(resolve(__dirname, '../index.html')).href;
const localGame = 'http://127.0.0.1:4104/level04/index.html';

async function selectLevelFour(page, url) {
  await page.goto(url);
  await page.click('#start');
  await page.click('[data-level-dot="4"]');
  await page.click('#playLevel');
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH });
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await selectLevelFour(page, entry);
    await page.waitForURL(localGame + '?*', { timeout: 6000 });
    await page.waitForFunction(() => window.RoastTutorial?.active && RoastTutorial.phase === 'intro');
    await page.click('#roastLessonNext');
    await page.click('#roastLessonNext');
    await page.waitForFunction(() => window.__roastGame?.getTutorialState()?.phase === 'demo');
    await page.click('#roastLessonSkip');
    await page.waitForFunction(() => document.getElementById('levelScreen').dataset.entryState === 'playing');
    const state = await page.evaluate(() => ({ mode: __roastGame.state.mode, audio: __roastGame.state.audio.ready }));
    assert.deepEqual(state, { mode: 'playing', audio: true });
    assert.deepEqual(errors, []);
    await page.close();

    const offline = await browser.newPage({ reducedMotion: 'reduce' });
    await offline.route('**/level04/_ready', route => route.abort());
    await selectLevelFour(offline, entry);
    await offline.waitForFunction(() => document.getElementById('levelScreen').dataset.entryState === 'local-server-required');
    assert.equal(await offline.getByRole('link', { name: 'Open local Level 4' }).getAttribute('href').then(url => url.split('?')[0]), localGame);
    assert.match(await offline.locator('#uiEntryMessage').innerText(), /node level04\/server\.cjs/);
    await offline.close();

    const broken = await browser.newPage();
    await broken.route('**/level04/game.js?*', route => route.abort());
    await broken.goto(localGame);
    await broken.waitForFunction(() => document.getElementById('levelScreen').dataset.entryState === 'error');
    assert.match(await broken.locator('#uiEntryMessage').innerText(), /could not load/i);
    console.log('PASS: file-menu entry opens the local Level 4 with audio; offline and module failures show recovery instead of waiting.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
