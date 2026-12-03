'use strict';
// Browser integration verifier for the CURRENT Rice Rice Baby engine.
// Optional: ENTRY_URL=http://127.0.0.1:8000/index.html BROWSER_PATH=/path/to/chrome node verify.cjs
// Without ENTRY_URL/GAME_URL, serve this checkout over an ephemeral loopback HTTP port.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const output = path.join(__dirname, 'test-output', 'verify');
const clockSamples = Number(process.env.VERIFY_CLOCK_SAMPLES || 45);
assert(Number.isInteger(clockSamples) && clockSamples >= 2, 'VERIFY_CLOCK_SAMPLES must be an integer >= 2');
const report = { entry: '', checks: [], clock: null,
  limits: 'Browser integration only; not physical-device latency or player-comprehension validation. Round boundaries are accelerated through the test clock; inputs use real keyboard/touch events.' };
let server, browser, currentPage;

async function entryURL() {
  if (process.env.ENTRY_URL || process.env.GAME_URL) return process.env.ENTRY_URL || process.env.GAME_URL;
  const mime = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml',
    '.png':'image/png', '.webp':'image/webp', '.mp3':'audio/mpeg', '.wav':'audio/wav', '.json':'application/json', '.ttf':'font/ttf' };
  server = http.createServer((request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      let file = path.resolve(__dirname, '.' + pathname);
      if (file !== __dirname && !file.startsWith(__dirname + path.sep)) { response.writeHead(403).end(); return; }
      if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
      if (!fs.existsSync(file) || !fs.statSync(file).isFile()) { response.writeHead(404).end(); return; }
      response.writeHead(200, { 'Content-Type':mime[path.extname(file)] || 'application/octet-stream',
        'Content-Length':fs.statSync(file).size, 'Cache-Control':'no-store' });
      fs.createReadStream(file).on('error', () => response.destroy()).pipe(response);
    } catch { response.writeHead(400).end(); }
  });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  return 'http://127.0.0.1:' + server.address().port + '/index.html';
}
function passed(message) { report.checks.push(message); console.log('PASS: ' + message); }
async function screenshot(page, name) { await page.locator('.game').screenshot({ path:path.join(output, name + '.png') }); }
async function snapshotChart(page) {
  return page.evaluate(() => ({ bpm:BPM, end:levelEnd, perfectWindow, goodWindow,
    notes:levelChart.map(n => ({ beat:n.beat, action:n.action, kind:n.group.kind })) }));
}
async function chooseRice(page) {
  await page.click('#start');
  assert(await page.locator('#levelSelect').isVisible(), 'START must open level selection');
  await page.locator('[data-level-dot="1"]').click();
  await page.click('#playLevel');
  await page.waitForFunction(() => state === 'tutorial' && tutorialFlow.stage === 'intro');
}
async function aimAtNote(page, index) {
  // Test-only clock repositioning, derived from the live chart; never seek the idle media element.
  await page.evaluate(i => { clockOrigin = audio.currentTime - notes[i].t + .06; }, index);
  await page.waitForFunction(i => time() >= notes[i].t - .025, index, { polling:5 });
}
async function touch(page, session, action, noteIndex) {
  const box = await page.locator('#canvas').boundingBox();
  const x = box.x + box.width * .5, y = box.y + box.height * .4;
  await session.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{ x, y }] });
  if (noteIndex !== undefined) await aimAtNote(page, noteIndex);
  if (action === 'd') await session.send('Input.dispatchTouchEvent', { type:'touchMove', touchPoints:[{ x, y:y + 60 }] });
  await session.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] });
}
async function endRound(page) {
  await page.evaluate(() => { clockOrigin = audio.currentTime - END - .02; });
}
async function startFormalBySkip(page) {
  await page.click('#skipTutorial');
  await page.waitForFunction(() => state === 'count-in');
  await page.waitForFunction(() => state === 'playing' && lessonMode === 'level');
}
async function assertReset(page) {
  assert(await page.evaluate(() => score === 0 && combo === 0 && perfect === 0 && good === 0 && misses === 0 && strays === 0 && notes.every(n => n.result === null)), 'a new round resets score and all judgments');
}

(async () => {
  fs.mkdirSync(output, { recursive:true });
  report.entry = await entryURL();
  const errors = [], failedAssets = [];
  browser = await chromium.launch({ headless:true, args:['--autoplay-policy=no-user-gesture-required'],
    ...(process.env.BROWSER_PATH ? { executablePath:process.env.BROWSER_PATH } : {}) });
  async function newPage(options = {}) {
    const page = await browser.newPage({ viewport:{ width:1440, height:850 }, deviceScaleFactor:2, hasTouch:true, ...options });
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => { if (response.status() >= 400 && !new URL(response.url()).pathname.endsWith('/favicon.ico')) failedAssets.push(response.url()); });
    page.setDefaultTimeout(20000); currentPage = page;
    await page.goto(report.entry);
    await page.waitForFunction(() => state === 'ready');
    return page;
  }
  const page = await newPage(), session = await page.context().newCDPSession(page);
  const baseline = await snapshotChart(page);
  report.chart = { bpm:baseline.bpm, notes:baseline.notes.length, endSeconds:baseline.end,
    perfectWindowMs:baseline.perfectWindow * 1000, goodWindowMs:baseline.goodWindow * 1000 };
  const homeBox = await page.locator('.game').boundingBox();
  assert(Math.abs(homeBox.width / homeBox.height - 13 / 6) < .01);
  await screenshot(page, 'home');
  await page.click('#startSettings'); assert(await page.locator('#settings').isVisible());
  await page.click('#settingsBack'); await chooseRice(page);
  assert.equal(await page.locator('#gotIt').count(), 0);
  assert(await page.locator('#tutorialMobile').isVisible());
  await screenshot(page, 'tutorial-intro');
  await page.click('#tutorialContinue');
  await page.waitForFunction(() => tutorialFlow.stage === 'explain');
  const lessonCount = await page.evaluate(() => lessons.length);
  for (let lesson = 0; lesson < lessonCount; lesson++) {
    assert.equal(await page.evaluate(() => lessonIndex), lesson);
    await page.click('#tutorialContinue');
    await page.waitForFunction(() => state === 'playing' && lessonMode === 'demo');
    assert(await page.locator('#demoLabel').isVisible());
    await page.evaluate(() => { for (const n of notes) demonstrate(n.t); });
    await endRound(page);
    await page.waitForFunction(() => tutorialFlow.stage === 'turn' && state === 'tutorial');
    assert(await page.locator('#tutorialTurn').isVisible());
    await page.waitForFunction(() => state === 'playing' && lessonMode === 'practice');
    assert(await page.locator('#demoLabel').isHidden());
    if (lesson === 0) {
      await endRound(page);
      await page.waitForFunction(() => state === 'playing' && lessonMode === 'demo');
      assert.equal(await page.evaluate(() => lessonIndex), lesson);
      await page.evaluate(() => { for (const n of notes) demonstrate(n.t); });
      await endRound(page);
      await page.waitForFunction(() => tutorialFlow.stage === 'turn');
      await page.waitForFunction(() => state === 'playing' && lessonMode === 'practice');
    }
    const actions = await page.evaluate(() => notes.map(n => n.action));
    assert.equal(await page.locator('#beatHud').getAttribute('data-count'), String(actions.length));
    for (let i = 0; i < actions.length; i++) {
      if (lesson === lessonCount - 1) await touch(page, session, actions[i], i);
      else {
        await aimAtNote(page, i);
        await page.keyboard.press(actions[i] === 'a' ? 'KeyA' : 'KeyD');
      }
      assert(await page.evaluate(i => ['perfect','good'].includes(notes[i].result), i), 'real practice input: lesson ' + lesson + ', note ' + i);
    }
    await endRound(page);
    await page.waitForFunction(last => state === 'tutorial' && tutorialFlow.stage === (last ? 'complete' : 'explain'), lesson === lessonCount - 1);
  }
  passed('level selection, four explanation/demo/practice lessons, failure replay and real keyboard/touch practice');
  await page.evaluate(() => {
    window.verifyCountSteps = [];
    new MutationObserver(() => {
      const el = document.getElementById('tutorial');
      if (el.dataset.stage === 'count-in' && window.verifyCountSteps.at(-1)?.label !== el.dataset.count)
        window.verifyCountSteps.push({ label:el.dataset.count, at:performance.now() });
    }).observe(document.getElementById('tutorial'), { attributes:true, attributeFilter:['data-count'] });
  });
  await page.click('#tutorialContinue'); await page.waitForFunction(() => state === 'count-in');
  const beforeCount = await page.evaluate(() => ({ score, results:notes.map(n => n.result) }));
  await page.keyboard.press('KeyA'); await touch(page, session, 'd');
  assert.deepEqual(await page.evaluate(() => ({ score, results:notes.map(n => n.result) })), beforeCount, 'count-in ignores input');
  assert(await page.locator('#beatHud').isHidden());
  await page.waitForFunction(() => state === 'playing' && lessonMode === 'level');
  const steps = await page.evaluate(() => window.verifyCountSteps);
  assert.deepEqual(steps.map(x => x.label), ['3','2','1','GO!']);
  for (let i = 1; i < steps.length; i++) assert(Math.abs(steps[i].at - steps[i - 1].at - 800) < 200, '800 ms count-in step');
  await assertReset(page);
  assert(await page.evaluate(() => audio.state === 'running' && soundtrack instanceof KitchenSoundtrack));
  await page.waitForFunction(() => !!soundtrack.musicSource);
  assert(await page.evaluate(() => soundtrack.musicSource.buffer === studio.audioBuffer('music') && !soundtrack.musicSource.loop), 'current soundtrack buffer plays once');
  passed('post-tutorial 3/2/1/GO count-in, ignored prefix input and current KitchenSoundtrack start');

  // Do not reposition the clock during this section: measure actual running browser clocks.
  await page.evaluate(() => audio.suspend());
  const stopped = await page.evaluate(() => ({ game:time(), audio:audio.currentTime, hidden:document.hidden }));
  assert.equal(stopped.hidden, false);
  await page.waitForTimeout(850);
  const still = await page.evaluate(() => ({ game:time(), audio:audio.currentTime, state }));
  assert.equal(still.game, stopped.game); assert.equal(still.audio, stopped.audio); assert.equal(still.state, 'playing');
  await page.evaluate(() => audio.resume());
  const initial = await page.evaluate(() => ({ game:time(), audio:audio.currentTime, wall:performance.now() })), drifts = [];
  for (let i = 0; i < clockSamples; i++) {
    await page.waitForTimeout(1000);
    const sample = await page.evaluate(start => ({ drift:((time() - start.game) - (audio.currentTime - start.audio)) * 1000,
      elapsed:(performance.now() - start.wall) / 1000, hidden:document.hidden, state, audioState:audio.state }), initial);
    assert.equal(sample.hidden, false); assert.equal(sample.state, 'playing'); assert.equal(sample.audioState, 'running');
    assert(Math.abs(sample.drift) < 10, 'game clock follows AudioContext, drift ' + sample.drift + ' ms');
    drifts.push(sample.drift);
    if (i % 10 === 9) console.log('Checking clock: ' + (i + 1) + '/' + clockSamples + ' samples');
    report.clock = { samples:drifts.length, elapsedSeconds:sample.elapsed,
      minDriftMs:Math.min(...drifts), maxDriftMs:Math.max(...drifts), suspendedGameElapsedMs:(still.game - stopped.game) * 1000 };
  }
  passed('foreground AudioContext suspension freezes game time; real-time audio-clock drift check');
  await endRound(page); await page.waitForFunction(() => state === 'result');
  assert(await page.locator('#results').isVisible());
  assert.match(await page.locator('#accuracy').getAttribute('aria-label'), /percent accuracy/);
  await screenshot(page, 'results-desktop');
  await page.click('#resultRetry'); await page.waitForFunction(() => tutorialFlow.stage === 'explain');
  await page.click('#tutorialContinue'); await page.waitForFunction(() => state === 'playing' && lessonMode === 'demo');
  await assertReset(page);
  passed('completion uses actual END; retry follows current explanation flow and resets the new round');
  await page.keyboard.press('Escape'); await page.click('#pauseHome');
  assert(await page.locator('#quitDialog').isVisible()); await page.click('#confirmQuit');
  await page.waitForFunction(() => state === 'ready'); assert(await page.locator('#overlay').isVisible());
  passed('pause Home confirmation returns to the home screen');

  await page.setViewportSize({ width:844, height:390 }); await chooseRice(page); await startFormalBySkip(page); await assertReset(page);
  const formalNotes = await page.evaluate(() => notes.slice(0, 3).map(n => ({ action:n.action, t:n.t })));
  await aimAtNote(page, 0); await page.keyboard.press(formalNotes[0].action === 'a' ? 'KeyA' : 'KeyD');
  assert(await page.evaluate(() => ['perfect','good'].includes(notes[0].result) && score > 0), 'real formal keyboard input');
  await touch(page, session, formalNotes[1].action, 1);
  assert(await page.evaluate(() => ['perfect','good'].includes(notes[1].result)), 'real formal phone gesture');
  await page.evaluate(() => { clockOrigin = audio.currentTime - notes[2].t - goodWindow - .03; });
  await page.waitForFunction(() => notes[2].result === 'miss');
  await page.waitForFunction(() => [...document.querySelectorAll('.hud-dot')].some(dot => dot.dataset.result === 'miss'));
  assert.equal(await page.locator('#beatHud').getAttribute('data-count'), '4');
  const geometry = await page.locator('.hud-dot').evaluateAll(dots => dots.map(e => { const r = e.getBoundingClientRect(); return [r.width, r.height]; }));
  geometry.forEach(([w,h]) => assert(Math.abs(w - h) < 1, 'HUD dots must remain circular'));
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert(await page.evaluate(() => canvas.width > canvas.getBoundingClientRect().width), 'high-DPI canvas');
  await screenshot(page, 'mobile-hit-and-miss');
  passed('chart-derived formal keyboard and touch hits, actual miss, four-slot HUD, phone layout and high DPI');
  await page.keyboard.press('Escape'); await page.waitForFunction(() => state === 'paused');
  const frozen = await page.evaluate(() => time()); await page.waitForTimeout(200); assert.equal(await page.evaluate(() => time()), frozen);
  const frame = await page.locator('.game').boundingBox(), panel = await page.locator('.pause-panel').boundingBox();
  assert(Math.abs(panel.x + panel.width / 2 - frame.x - frame.width / 2) < 1);
  assert(Math.abs(panel.y + panel.height / 2 - frame.y - frame.height / 2) < 1);
  const settings = await page.locator('#settingsToggle').boundingBox(), home = await page.locator('#pauseHome').boundingBox();
  assert(settings.y >= home.y + home.height - 1, 'Settings link does not overlap Home');
  await page.click('#settingsToggle'); assert(await page.locator('#settings').isVisible()); await page.click('#settingsBack');
  await page.click('#pauseHome'); await page.click('#cancelQuit'); assert.equal(await page.evaluate(() => state), 'paused');
  await page.click('#resume'); await page.waitForFunction(() => state === 'playing');
  passed('pause freezes time; centered panel, Settings, quit cancellation and Resume work');
  await endRound(page); await page.waitForFunction(() => state === 'result');
  const resultFrame = await page.locator('.game').boundingBox();
  for (const id of ['resultRetry','resultHome']) { const b = await page.locator('#' + id).boundingBox(); assert(b.y >= resultFrame.y && b.y + b.height <= resultFrame.y + resultFrame.height + 1, 'result control fits the phone frame'); }
  await screenshot(page, 'results-mobile'); await page.click('#resultHome'); await page.waitForFunction(() => state === 'ready');
  assert(await page.locator('#overlay').isVisible());
  assert.deepEqual(await snapshotChart(page), baseline, 'chart, BPM and judgment windows unchanged throughout verification');
  passed('result Home returns home; original chart and judgment windows remain unchanged');
  await session.detach(); await page.close();

  const blocked = await newPage();
  await blocked.evaluate(() => {
    const original = AudioContext.prototype.resume;
    window.verifyRejectResume = true;
    AudioContext.prototype.resume = function() { if (window.verifyRejectResume) { window.verifyRejectResume = false; return Promise.reject(new Error('Verifier: simulated audio unlock rejection')); } return original.call(this); };
  });
  await chooseRice(blocked); await blocked.click('#tutorialContinue');
  await blocked.waitForFunction(() => document.getElementById('status').textContent.includes('Audio could not start'));
  assert.equal(await blocked.evaluate(() => tutorialFlow.stage), 'intro');
  assert.equal(await blocked.locator('#tutorialContinue').isEnabled(), true);
  await blocked.click('#tutorialContinue'); await blocked.waitForFunction(() => tutorialFlow.stage === 'explain');
  await blocked.click('#tutorialContinue'); await blocked.waitForFunction(() => state === 'playing' && lessonMode === 'demo');
  await blocked.keyboard.press('Escape'); await blocked.waitForFunction(() => state === 'paused');
  await blocked.evaluate(() => { window.verifyRejectResume = true; }); await blocked.click('#resume');
  await blocked.waitForFunction(() => !startingPlayback); assert.equal(await blocked.evaluate(() => state), 'paused');
  await blocked.click('#resume'); await blocked.waitForFunction(() => state === 'playing');
  passed('blocked audio start and blocked pause-resume both recover on the next button press');
  assert.deepEqual(errors, [], 'no JavaScript page errors'); assert.deepEqual([...new Set(failedAssets)], [], 'no failed asset requests');
  passed('no browser errors or missing assets');
  report.success = true;
})().catch(async error => {
  report.success = false; report.error = error.stack || String(error);
  if (currentPage && !currentPage.isClosed()) await screenshot(currentPage, 'failure').catch(() => {});
  console.error(error); process.exitCode = 1;
}).finally(async () => {
  fs.mkdirSync(output, { recursive:true });
  fs.writeFileSync(path.join(output, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  if (browser) await browser.close();
  if (server) await new Promise(resolve => server.close(resolve));
  if (report.success) console.log('PASS: verify.cjs complete. Report: ' + path.join(output, 'report.json'));
});
