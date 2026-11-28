'use strict';
const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = resolve(__dirname, '..');
const key = { left: 'a', right: 'd', up: 'w' };

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH });
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 720 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(process.env.ENTRY_URL || pathToFileURL(resolve(root, 'index.html')).href);
    await page.click('#start');
    const riceWindows = await page.evaluate(() => [perfectWindow, goodWindow]);
    await page.click('[data-level-dot="2"]');
    assert.equal(await page.locator('#selectedLevelTitle').getAttribute('alt'), 'How to Catch a Fish');
    assert.ok(await page.locator('#selectedLevelTitle').evaluate(img => img.decode().then(() => img.naturalWidth)));
    await page.click('#playLevel');
    await page.waitForURL('**/assets/fish-beat-kitchen/index.html*');
    // This suite exercises the preserved native engine; shared UI is covered separately.
    await page.goto(new URL('index.game.html',page.url()).href);
    await page.waitForFunction(() => !document.getElementById('start').disabled);
    await page.locator('#judgment img').evaluateAll(images => Promise.all(images.map(img => img.decode())));
    assert.deepEqual(await page.evaluate(() => [FishRhythm.perfectWindow, FishRhythm.goodWindow]), riceWindows);
    assert.ok(await page.evaluate(() => art.net.src.endsWith('/net-reaching-long-01.png')));
    await page.evaluate(() => {
      window.AudioContext = undefined;
      window.webkitAudioContext = undefined;
    });
    await page.clock.install();
    await page.clock.pauseAt(new Date(Date.now() + 500));
    if (process.env.FISH_SCREENSHOTS) {
      await page.locator('.stage').screenshot({ path: resolve(root, 'test-output/fish-intro.png') });
    }
    await page.click('#start');
    await page.waitForFunction(() => document.getElementById('start').hidden, null, { polling: 5 });
    const { notes, end } = await page.evaluate(() => ({
      notes: run.responses.map(({ at, direction }) => ({ at, direction })),
      end: run.end
    }));
    let visualTime = 0;
    const advanceTo = async target => {
      const ms = Math.round((target - visualTime) * 1000);
      await page.clock.fastForward(ms);
      visualTime += ms / 1000;
    };
    const tvContent = () => page.evaluate(() => {
      const title = [];
      let fish = false;
      const drawText = ctx.fillText.bind(ctx);
      const drawFish = fishGroup;
      ctx.fillText = (text, ...args) => {
        title.push([text, ctx.globalAlpha]);
        drawText(text, ...args);
      };
      fishGroup = (motion, broadcast, ...args) => {
        if (broadcast) fish = true;
        drawFish(motion, broadcast, ...args);
      };
      try {
        draw(nowInRun(), false);
      } finally {
        delete ctx.fillText;
        fishGroup = drawFish;
      }
      return { title, fish };
    });
    await advanceTo(0.4);
    assert.deepEqual(await tvContent(), { title: [], fish: false }, 'static plays before the title appears');
    if (process.env.FISH_SCREENSHOTS) {
      await page.locator('.stage').screenshot({ path: resolve(root, 'test-output/fish-tv-static.png') });
    }
    await advanceTo(0.93);
    assert.deepEqual(await tvContent(), {
      title: [['HOW TO', 1], ['CATCH A FISH', 1]], fish: false
    });
    if (process.env.FISH_SCREENSHOTS) {
      await page.locator('.stage').screenshot({ path: resolve(root, 'test-output/fish-tv-title.png') });
    }
    await advanceTo(2.01);
    const held = await tvContent();
    assert.deepEqual(held, { title: [['HOW TO', 1], ['CATCH A FISH', 1]], fish: false });
    await advanceTo(2.22);
    const fading = await tvContent();
    assert.ok(fading.title[0][1] > 0 && fading.title[0][1] < 1);
    assert.equal(fading.fish, false);
    await advanceTo(2.76);
    assert.deepEqual(await tvContent(), { title: [], fish: true });
    assert.equal(await page.evaluate(() => sampleMotion(run.tv, nowInRun()).lift), 0);

    const fishSprites = () => page.evaluate(() => {
      const poses = [];
      const drawImage = ctx.drawImage.bind(ctx);
      ctx.drawImage = (image, ...args) => {
        const transform = ctx.getTransform();
        if ((image === art.rest || image === bendSurface) && Math.hypot(transform.a, transform.b) > 0.9) {
          poses.push([transform.e, transform.f, image === bendSurface, transform.b]);
        }
        drawImage(image, ...args);
      };
      try {
        draw(nowInRun(), false);
      } finally {
        delete ctx.drawImage;
      }
      return poses;
    });
    for (const [at, input] of [[2.8, 'a'], [3.25, 'd'], [3.7, 'w']]) {
      await advanceTo(at);
      const before = await fishSprites();
      assert.equal(before.length, 3);
      await page.keyboard.press(input);
      await advanceTo(at + 0.11);
      const hop = await fishSprites();
      assert.equal(hop[1][0], before[1][0], 'the hop has no lateral travel');
      assert.ok(hop[1][1] < before[1][1], 'the middle fish lifts on an empty beat');
      assert.deepEqual([hop[0], hop[2]], [before[0], before[2]]);
      await advanceTo(at + 0.26);
      assert.deepEqual(await fishSprites(), before, 'the middle fish settles in place');
      assert.equal(await page.evaluate(() => run.score), 0);
      assert.equal(await page.locator('#judgment img:visible').count(), 0);
    }
    let checkedWindup = false;
    for (const [index, note] of notes.entries()) {
      if (note.direction === 'up' && !checkedWindup) {
        checkedWindup = true;
        await advanceTo(note.at + 0.085 - 0.24);
        assert.ok((await fishSprites()).every(([, , bent, lean]) => bent && lean < -0.28 && lean > -0.4));
        await advanceTo(note.at + 0.085 - 0.07);
        const poses = await fishSprites();
        assert.equal(poses.length, 3);
        assert.ok(poses.every(([, , bent, lean]) => bent && lean < -0.45),
          'all three fish hold a clear downward tilt before takeoff');
        if (process.env.FISH_SCREENSHOTS) {
          await page.locator('.stage').screenshot({ path: resolve(root, 'test-output/fish-up-windup.png') });
        }
      }
      await advanceTo(note.at + 0.085);
      if (index === 1) {
        await page.getByRole('button', { name: 'A, jump left' }).tap();
      } else {
        await page.keyboard.press(key[note.direction]);
      }
      assert.equal(await page.evaluate(() => run.score), index + 1);
      if (index === 0) {
        await advanceTo(note.at + 0.12);
        assert.equal(await page.locator('#judgment img:visible').getAttribute('alt'), 'Perfect!');
        assert.equal(await page.locator('#status').innerText(), 'Perfect!');
        if (process.env.FISH_SCREENSHOTS) {
          await page.locator('.stage').screenshot({ path: resolve(root, 'test-output/fish-perfect.png') });
        }
      }
      if (process.env.FISH_SCREENSHOTS && [0, 6].includes(index)) {
        await advanceTo(note.at + 0.265);
        await page.locator('.stage').screenshot({
          path: resolve(root, 'test-output/fish-' + note.direction + '.png')
        });
      }
    }
    await advanceTo(end + 0.2);
    assert.equal(await page.locator('#status').innerText(), notes.length + ' / ' + notes.length + ' jumps on beat');
    await page.click('#start');
    assert.equal(await page.evaluate(() => run.score), 0);
    assert.equal(await page.locator('#judgment img:visible').count(), 0);
    visualTime = 0;
    for (const [index, direction, effect] of [[0, 'left', 'bump'], [3, 'right', 'bump'], [6, 'up', 'stumble']]) {
      const note = notes[index];
      await advanceTo(note.at + 0.085 + 0.23);
      const outcome = await page.evaluate(index => {
        const note = run.responses[index];
        const middle = sampleMotion(run.player, nowInRun(), true);
        const sides = sampleMotion(run.player, nowInRun());
        return { result: note.result, middle, sides };
      }, index);
      assert.equal(outcome.result, 'miss');
      assert.ok(outcome.middle[effect] > 0);
      assert.ok(outcome.middle.lift < outcome.sides.lift);
      assert.equal(await page.locator('#judgment img:visible').getAttribute('alt'), 'Miss!');
      assert.equal(await page.locator('#status').innerText(), 'Miss!');
      if (process.env.FISH_SCREENSHOTS) {
        await page.locator('.stage').screenshot({ path: resolve(root, 'test-output/fish-miss-' + direction + '.png') });
      }
    }
    await advanceTo(notes[7].at + 0.085);
    await page.keyboard.press(notes[7].direction === 'up' ? 'a' : 'w');
    await advanceTo(notes[7].at + 0.12);
    assert.equal(await page.evaluate(() => run.responses[7].result), 'wrong');
    assert.equal(await page.locator('#judgment img:visible').getAttribute('alt'), 'Miss!');
    await page.getByRole('link', { name: '← Levels' }).click();
    await page.waitForURL('**/index.html#level-2');
    await page.waitForFunction(() => state === 'level-select');
    assert.equal(await page.locator('#levelSelect').getAttribute('data-level'), '2');
    assert.deepEqual(errors, []);

    const audioPage = await browser.newPage({ viewport: { width: 390, height: 844 } });
    audioPage.on('pageerror', error => errors.push(error.message));
    await audioPage.goto(process.env.ENTRY_URL ? new URL('assets/fish-beat-kitchen/index.game.html',process.env.ENTRY_URL).href : pathToFileURL(resolve(root, 'assets/fish-beat-kitchen/index.game.html')).href);
    await audioPage.evaluate(() => {
      window.scheduledAudio = [];
      const startSource = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (at, ...args) {
        scheduledAudio.push({ at, duration: this.buffer.duration });
        return startSource.call(this, at, ...args);
      };
    });
    await audioPage.click('#start');
    await audioPage.waitForFunction(() => audio?.state === 'running' && audioOrigin !== undefined);
    const audioOrder = await audioPage.evaluate(() => ({
      clips: scheduledAudio,
      titleAt: audioOrigin + staticDuration,
      musicAt: audioOrigin + run.musicAt,
      demoAt: audioOrigin + run.tv[0].at,
      fadeAt: audioOrigin + run.musicAt - titleFade,
      expectedClips: run.clips.map(({ at }) => audioOrigin + at)
    }));
    assert.equal(audioOrder.clips.length, 41);
    const [staticSound, voice, music, firstDemo] = audioOrder.clips;
    assert.ok(staticSound.duration > 0.5);
    assert.ok(Math.abs(voice.at - audioOrder.titleAt) < 1e-6);
    assert.ok(Math.abs(voice.duration - 0.43) < 0.001);
    assert.ok(Math.abs(audioOrder.fadeAt - (voice.at + voice.duration) - 0.8) < 1e-6);
    assert.ok(Math.abs(music.at - audioOrder.musicAt) < 1e-6);
    assert.ok(Math.abs(music.duration - 68.414694) < 0.01);
    assert.ok(Math.abs(firstDemo.at + 0.09 - audioOrder.demoAt) < 1e-6);
    assert.deepEqual(audioOrder.clips.slice(2).map(({ at }) => at), audioOrder.expectedClips);
    assert.equal(await audioPage.locator('body').evaluate(body => body.scrollWidth), 390);
    assert.deepEqual(errors, []);
    console.log('PASS: TV intro and title fade, original audio scheduling, all 50 timed responses, windup, missed jumps, touch, replay and menu navigation.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
