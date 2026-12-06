'use strict';
const assert = require('node:assert/strict');
const { createReadStream } = require('node:fs');
const { stat } = require('node:fs/promises');
const { createServer } = require('node:http');
const { extname, resolve, sep } = require('node:path');
const { chromium, devices, webkit } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const publicDir = resolve(process.argv[2] || 'ios/App/App/public');
const types = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.webp': 'image/webp', '.ttf': 'font/ttf', '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav', '.flac': 'audio/flac', '.wasm': 'application/wasm', '.json': 'application/json',
};
const errors = [];
const server = createServer(async (request, response) => {
  const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  const file = resolve(publicDir, '.' + path.slice('/game'.length));
  try {
    assert(path.startsWith('/game/') && file.startsWith(publicDir + sep));
    const info = await stat(file);
    assert(info.isFile());
    // Safari probes media with byte-range requests before starting playback.
    const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range || '');
    const start = range ? Number(range[1]) : 0;
    const end = range?.[2] ? Math.min(Number(range[2]), info.size - 1) : info.size - 1;
    if (start > end) return response.writeHead(416).end();
    response.writeHead(range ? 206 : 200, {
      'Content-Type': types[extname(file)] || 'application/octet-stream',
      'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1,
      ...(range && { 'Content-Range': `bytes ${start}-${end}/${info.size}` }),
    });
    const stream = createReadStream(file, { start, end });
    response.on('close', () => stream.destroy());
    stream.pipe(response);
  } catch {
    errors.push('Missing packaged resource: ' + path);
    response.writeHead(404).end();
  }
});

const levels = [
  ['Catch Me If You Can', 'assets/fish-beat-kitchen/index.html', '#fishLessonSkip'],
  ['Sashimi Shimmy', 'assets/sushi-making/index.html', '#sushiLessonSkip'],
  ['Grill Me Maybe', 'level04/index.html', '#roastLessonSkip'],
  ['Rice Rice Baby', 'index.html', '#skipTutorial'],
];

async function swipe(page, x, y, dy) {
  const session = await page.context().newCDPSession(page);
  try {
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + dy }] });
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } finally {
    await session.detach();
  }
}

async function assertGameFillsViewport(page, stageSelector) {
  const stage = await page.locator(stageSelector).boundingBox();
  assert(stage, `Expected a visible ${stageSelector}`);
  const viewport = page.viewportSize();
  assert.deepEqual(stage, { x: 0, y: 0, width: viewport.width, height: viewport.height });
}

const safeArea = { left: 64, right: 64, top: 0, bottom: 36 };

async function assertControlsStayInSafeArea(page, selector) {
  const viewport = page.viewportSize();
  for (const control of await page.locator(selector).all()) {
    const box = await control.boundingBox();
    assert(box, `Expected a visible control matching ${selector}`);
    assert(box.x >= safeArea.left && box.x + box.width <= viewport.width - safeArea.right
      && box.y >= safeArea.top && box.y + box.height <= viewport.height - safeArea.bottom,
      `Control crosses the simulated iPhone safe area: ${JSON.stringify(box)}`);
  }
}

async function playLevel(browser, url, index) {
  const [name, path, skip] = levels[index];
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 }, deviceScaleFactor: 2,
    userAgent: devices['iPhone 13'].userAgent,
    hasTouch: true, isMobile: true, reducedMotion: 'reduce', serviceWorkers: 'block',
  });
  try {
    await context.route(/^https?:/, route => {
      if (route.request().url().startsWith(url)) return route.continue();
      errors.push('External request: ' + route.request().url());
      return route.abort();
    });
    await context.addInitScript(insets => {
      window.Capacitor = { getPlatform: () => 'ios' };
      const matchMedia = window.matchMedia.bind(window);
      window.matchMedia = query => query === '(pointer:fine)' ? { matches: true } : matchMedia(query);
      document.addEventListener('DOMContentLoaded', () => {
        for (const [edge, inset] of Object.entries(insets)) {
          document.documentElement.style.setProperty(`--game-safe-${edge}`, `${inset}px`);
        }
      });
    }, safeArea);
    const page = await context.newPage();
    if (index === 2) {
      await page.addInitScript(() => {
        window.Worker = undefined; window.AudioWorkletNode = undefined; window.WebAssembly = undefined;
        // Capacitor serves local media through URLResponse, which WKWebView exposes
        // as a readable response with status 0 and ok=false.
        const fetchFile = window.fetch.bind(window);
        window.fetch = async (input, options) => {
          const response = await fetchFile(input, options);
          const path = new URL(response.url).pathname;
          if (response.ok && /\/level04\/assets\/.*\.(mp3|wav)$/.test(path)) {
            Object.defineProperties(response, { status: { value: 0 }, ok: { value: false } });
          }
          return response;
        };
      });
      page.on('request', request => {
        if (/supersonic|\.wasm|clockwork|\.flac|scsyndef/.test(request.url())) errors.push('Unexpected synthesis dependency: ' + request.url());
      });
    }
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url + 'index.html');
    await assertGameFillsViewport(page, '.game');
    await assertGameFillsViewport(page, '.start-screen');
    const privacyLabel = await page.locator('.home-privacy span').boundingBox();
    const privacyTouchArea = await page.locator('.home-privacy').boundingBox();
    assert(privacyTouchArea.height >= 44 && privacyLabel.height < 26);
    await assertControlsStayInSafeArea(page, '#startSettings, .home-privacy');
    if (index === 0) {
      const policy = page.getByRole('link', { name: 'Privacy Policy', exact: true });
      await policy.waitFor({ state: 'visible', timeout: 5000 });
      await policy.tap();
      await page.waitForURL(url + 'privacy.html');
      await page.getByRole('heading', { name: '321 Serve Privacy Policy' }).waitFor();
      await page.getByRole('link', { name: 'Back to 321 Serve' }).tap();
      await page.waitForURL(url + 'index.html');
    }
    await page.locator('#start').tap();
    await assertControlsStayInSafeArea(page, '#previousLevel, #nextLevel, #levelBack, #levelSettings');
    await page.waitForFunction(() => menuMusic.currentTime > 0 && !menuMusic.paused);
    if (index) await page.locator('[data-level-dot="' + (index + 1) + '"]').tap();
    assert.equal(await page.locator('#selectedLevelTitle').getAttribute('alt'), name);
    await page.locator('#selectedLevelTitle').evaluate(img => img.decode());
    await page.locator('#playLevel').tap();
    await page.locator(skip).waitFor();
    await assertGameFillsViewport(page, index === 3 ? '.game' : '#levelScreen');
    assert.equal(new URL(page.url()).pathname, new URL(path, url).pathname);
    assert(await page.evaluate(() => MobileGestures.usesTouchControls()));
    const tutorialCopy = await page.locator('.mobile-lesson-copy:visible').getAttribute('aria-label');
    assert.doesNotMatch(tutorialCopy, /\bpress [ADW]\b/i);
    if (index === 2) {
      await page.locator('#roastLessonNext').tap();
      await page.getByRole('button', { name: 'Watch demonstration' }).tap();
      await page.waitForFunction(() => window.__roastGame.state.mode === 'tutorial', null, { timeout: 15000 });
      assert.equal(await page.evaluate(() => window.__roastGame.state.audio.bgmDuration), null,
        'Grill tutorial must not wait for the full soundtrack');
    }
    if (index === 3) {
      await page.getByRole('button', { name: 'Continue to the first lesson' }).tap();
      await page.getByRole('button', { name: 'Watch demonstration' }).tap();
      await page.waitForFunction(() => state === 'playing' && lessonMode === 'demo');
    }
    await page.locator(skip).tap();
    if (index === 3) {
      await page.waitForFunction(() => state === 'playing' && lessonMode === 'level' && audio.state === 'running');
      // Freeze chart time while the runner delivers input. A slow browser can otherwise
      // expire a note between two Playwright calls, before the touch event reaches the game.
      await page.evaluate(() => {
        const sample = audio.currentTime;
        Object.defineProperty(audio, 'currentTime', { configurable: true, get: () => sample });
        clockOrigin = sample - notes[0].t;
      });
      await page.keyboard.press('KeyA');
      assert.equal(await page.evaluate(() => notes[0].result), null,
        'iOS gameplay ignores an external keyboard');
      // Align the clock at input so the test measures the touch/audio path, independently of CI timing.
      await page.evaluate(() => {
        canvas.addEventListener('pointerup', () => { clockOrigin = audio.currentTime - notes[0].t; },
          { capture: true, once: true });
        window.inputSounds = [];
        const original = soundtrack.playInput.bind(soundtrack);
        soundtrack.playInput = kind => { inputSounds.push(kind); return original(kind); };
      });
      const riceSurface = page.locator('#canvas');
      const riceBox = await riceSurface.boundingBox();
      await riceSurface.tap({ position: { x: riceBox.width * 0.75, y: riceBox.height * 0.4 } });
      assert.equal(await page.evaluate(() => notes[0].result), 'perfect');
      assert.equal(await page.evaluate(() => inputSounds.length), 1);
      if (browser.browserType().name() === 'chromium') {
        await page.evaluate(() => {
          canvas.addEventListener('pointermove', () => { clockOrigin = audio.currentTime - notes[1].t; },
            { capture: true, once: true });
        });
        await swipe(page, riceBox.x + riceBox.width * 0.25, riceBox.y + riceBox.height * 0.4, 60);
        assert.equal(await page.evaluate(() => notes[1].result), 'perfect');
      }
      await page.evaluate(() => {
        const elapsed = time();
        delete audio.currentTime;
        clockOrigin = audio.currentTime - elapsed;
      });
      await assertControlsStayInSafeArea(page, '#pause');
      await page.locator('#pause').tap();
      await page.locator('#resume').tap();
      await page.waitForFunction(() => state === 'playing' && audio.state === 'running');
      await page.evaluate(() => finish());
      await page.locator('#results.rcp-ready .rcp-next').tap();
      await page.waitForURL(url + 'to-be-continued.html*');
      await page.locator('.message svg').waitFor();
      await assertGameFillsViewport(page, '.continued');
    } else {
      // A real second gesture is requested while the larger audio banks initialize.
      const state = () => document.querySelector('#levelScreen').dataset.entryState;
      await page.waitForFunction(() => ['playing', 'awaiting-audio'].includes(document.querySelector('#levelScreen').dataset.entryState));
      if (await page.evaluate(state) === 'awaiting-audio') await page.locator('#uiEntryMessage').tap();
      await page.waitForFunction(() => document.querySelector('#levelScreen').dataset.entryState === 'playing', null, { timeout: 45000 });
      assert(await page.evaluate(() => LevelUIAdapter.ready() && !LevelUIAdapter.error?.()));
      if (index < 2) {
        await page.evaluate(() => {
          window.inputDirections = [];
          const input = LevelUIAdapter.input;
          LevelUIAdapter.input = direction => { inputDirections.push(direction); return input(direction); };
        });
        const surface = page.locator('#levelScreen');
        const box = await surface.boundingBox();
        for (const side of [0.25, 0.75]) {
          await surface.tap({ position: { x: box.width * side, y: box.height * 0.6 } });
        }
        const expected = ['left', 'right'];
        if (index === 0 && browser.browserType().name() === 'chromium') {
          await swipe(page, box.x + box.width * 0.5, box.y + box.height * 0.65, -60);
          expected.push('up');
        }
        assert.deepEqual(await page.evaluate(() => inputDirections), expected);
      } else {
        const side = await page.evaluate(() => {
          const game = window.__roastGame;
          const slot = game.state.schedule.rightSlots[0];
          game.seekToBeat(slot.notes[0].beat);
          return slot.flameType === 'blue' ? 0.75 : 0.25;
        });
        const grill = page.locator('#stage');
        const box = await grill.boundingBox();
        await grill.tap({ position: { x: box.width * side, y: box.height * 0.65 } });
        assert.equal(await page.evaluate(() => __roastGame.state.stats.hits), 1);
        assert.equal(await page.evaluate(() => __roastGame.state.audio.mode), 'web-audio');
      }
      await assertControlsStayInSafeArea(page, '#uiPause');
      if (index === 0) {
        await page.evaluate(() => {
          const pause = LevelUIAdapter.pause;
          LevelUIAdapter.pause = async () => {
            const suspension = pause();
            await new Promise(resolve => { window.releaseFishPause = resolve; });
            LevelUIAdapter.pause = pause;
            await suspension;
          };
        });
      }
      await page.locator('#uiPause').tap();
      await page.locator('#uiPaused').waitFor();
      if (index === 0) await page.evaluate(() => window.releaseFishPause());
      await page.locator('#uiResume').tap();
      await page.locator('#uiPaused').waitFor({ state: 'hidden' });
      if (index === 2) {
        await page.waitForFunction(() => !__roastGame.state.paused && __roastGame.state.audio.audioContextState === 'running');
        const levels = await page.evaluate(async () => {
          const audio = __roastGame.audio;
          await audio.stopAll();
          const ac = audio.audioContext;
          const sink = ac.createGain(); sink.gain.value = 0; sink.connect(ac.destination);
          const music = ac.createAnalyser(), sfx = ac.createAnalyser();
          music.fftSize = sfx.fftSize = 512;
          audio.musicGain.connect(music); audio.sfxGain.connect(sfx);
          music.connect(sink); sfx.connect(sink);
          const energy = node => {
            const data = new Float32Array(node.fftSize); node.getFloatTimeDomainData(data);
            return Math.sqrt(data.reduce((sum, x) => sum + x*x, 0) / data.length);
          };
          const wait = () => new Promise(resolve => setTimeout(resolve, 80));
          audio.setMix({ music: 0, sfx: 1 });
          audio.schedulePracticeBar(audio.now(), 60/93, 0);
          audio.sfxTorchSear(0, 'salmon', true);
          await wait();
          const effectsOnly = [energy(music), energy(sfx)];
          await audio.stopAll();
          audio.setMix({ music: 1, sfx: 0 });
          audio.schedulePracticeBar(audio.now(), 60/93, 0);
          audio.sfxTorchSear(0, 'salmon', true);
          await wait();
          const musicOnly = [energy(music), energy(sfx)];
          await audio.stopAll();
          audio.scheduleBgmStart(audio.now(), 10); await wait();
          const background = energy(music);
          audio.setMix({ muted: true }); await wait();
          const muted = [energy(music), energy(sfx)];
          await audio.stopAll();
          audio.setMix({ music: 1, sfx: 1, muted: false });
          audio.musicGain.disconnect(music); audio.sfxGain.disconnect(sfx);
          music.disconnect(); sfx.disconnect(); sink.disconnect();
          return { effectsOnly, musicOnly, background, muted };
        });
        assert.equal(levels.effectsOnly[0], 0);
        assert(levels.effectsOnly[1] > 0.001, 'SFX plays while MUSIC is zero');
        assert(levels.musicOnly[0] > 0.001, 'MUSIC plays while SFX is zero');
        assert.equal(levels.musicOnly[1], 0);
        assert(levels.background > 0.001, 'Separate MP3 background track is audible');
        assert.deepEqual(levels.muted, [0, 0]);
        console.log('PASS prerecorded grill music/SFX are audible and independently controlled');
      }
    }
    assert.deepEqual(errors, []);
    console.log('PASS ' + name + ' (' + path + ')');
  } finally {
    await context.close();
  }
}

async function verifyGrillAudioRecovery(browser, url) {
  const context = await browser.newContext({
    ...devices['iPhone 13 landscape'],
    serviceWorkers: 'block',
  });
  try {
    const page = await context.newPage();
    // Hold the boot request until after the first attempt and one reload.
    let releaseAudio;
    const held = new Promise(resolve => { releaseAudio = resolve; });
    await page.route('**/audio/practice-0.wav', async route => {
      await held;
      await route.continue().catch(() => {});
    });
    await page.goto(url + 'level04/index.html');
    await page.locator('#roastLessonNext').tap();
    await page.getByRole('button', { name: 'Watch demonstration' }).tap();
    await page.locator('#roastLessonLoading').waitFor({ timeout: 5000 });
    await page.locator('#roastLessonSkip').tap();
    const retry = page.locator('#uiEntryMessage');
    await page.waitForFunction(() => document.querySelector('#levelScreen').dataset.entryState === 'error', null, { timeout: 23000 });
    assert.match(await retry.textContent(), /audio.*tap to reload/i);
    releaseAudio();
    await retry.tap();
    await page.locator('#roastLessonSkip').tap();
    await page.waitForFunction(() => ['playing', 'awaiting-audio'].includes(document.querySelector('#levelScreen').dataset.entryState));
    if (await page.locator('#levelScreen').getAttribute('data-entry-state') === 'awaiting-audio') {
      await retry.tap();
    }
    await page.waitForFunction(() => document.querySelector('#levelScreen').dataset.entryState === 'playing');
    console.log('PASS Grill Me Maybe recovers after stalled audio and Skip');
  } finally {
    await context.close();
  }
}

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = 'http://127.0.0.1:' + server.address().port + '/game/';
  const engine = process.env.IOS_WEB_ENGINE === 'webkit' ? webkit : chromium;
  let browser;
  try {
    browser = await engine.launch({
      ...(engine === chromium && process.env.BROWSER_PATH && { executablePath: process.env.BROWSER_PATH }),
    });
    for (const index of levels.keys()) await playLevel(browser, url, index);
    if (engine === webkit) await verifyGrillAudioRecovery(browser, url);
    console.log('PASS all four offline entries in ' + engine.name());
  } finally {
    await browser?.close();
    server.close();
  }
})().catch(error => { console.error(error, errors); process.exitCode = 1; });
