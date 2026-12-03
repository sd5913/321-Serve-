'use strict';
const assert=require('node:assert/strict'),{resolve}=require('node:path'),{pathToFileURL}=require('node:url');
const{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH,args:['--autoplay-policy=no-user-gesture-required']});try{
 const page=await browser.newPage({reducedMotion:'reduce'}),errors=[],network=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
 await page.goto(pathToFileURL(resolve(__dirname,'../index.html')).href);await page.click('#start');
 for(let level=2;level<=4;level++){await page.click('#nextLevel');await page.waitForFunction(level=>document.getElementById('levelSelect').dataset.level===String(level),level)}
 await page.click('#playLevel');await page.waitForFunction(()=>window.RoastTutorial?.active,null,{timeout:30000});assert.ok(page.url().startsWith('file:'));
 await page.click('#roastLessonNext');await page.click('#roastLessonNext');await page.waitForFunction(()=>__roastGame.getTutorialState()?.phase==='demo'&&__roastGame.state.audio.ready,null,{timeout:60000});
 const debug=await page.evaluate(()=>__roastGame.state.audio);assert.equal(debug.loadedSynthDefs,17);assert.equal(debug.loadedBuffers,19);assert.equal(debug.audioContextState,'running');assert.equal(debug.metrics.engineWasmErrors,0);
 await page.click('#roastLessonSkip');await page.waitForFunction(()=>__roastGame.state.mode==='playing');
 await page.evaluate(()=>{const g=__roastGame,s=g.state.schedule.rightSlots[0];g.seekToBeat(s.notes[0].beat);(s.flameType==='blue'?g.pressD:g.pressA)()});assert.equal(await page.evaluate(()=>__roastGame.state.stats.hits),1);
 await page.click('#uiPause');await page.waitForFunction(()=>__roastGame.state.paused);await page.click('#uiResume');await page.waitForFunction(()=>!__roastGame.state.paused);
 await page.evaluate(()=>__roastGame.seekToBeat(1000));await page.locator('#uiResults.rcp-ready').waitFor({timeout:10000});assert.equal(await page.locator('.formula-note').count(),1);
 assert.deepEqual(errors,[]);assert.deepEqual(network,[]);await page.close();console.log('PASS file menu -> Level 4 tutorial/audio -> formal hit -> pause/resume -> receipt, with no server or network.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
