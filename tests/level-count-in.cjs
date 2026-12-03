'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.ENTRY_URL||'http://127.0.0.1:8893/';
const state=page=>page.locator('#levelScreen').getAttribute('data-entry-state');
async function skipFishTutorial(page,folder){if(folder!=='fish-beat-kitchen')return;await page.waitForFunction(()=>window.FishTutorial?.active);await page.click('#fishLessonSkip');}
(async()=>{const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH,args:['--autoplay-policy=no-user-gesture-required']});try{
 for(const folder of ['fish-beat-kitchen','sushi-making']){
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.url());});
  // Reproduce the old race: the child finishes before the deferred shared script.
  await page.route('**/shared-level/shell.js?*',async route=>{await new Promise(ok=>setTimeout(ok,1800));await route.continue();});
  await page.goto(base+'assets/'+folder+'/index.html');await skipFishTutorial(page,folder);await page.waitForFunction(()=>document.getElementById('levelScreen').dataset.entryState==='countdown');
  assert.equal(await page.locator('#uiStart').count(),0);
  const native=(page.frames().find(f=>f.url().includes('index.game.html'))||page);
  const before=await native.evaluate(isFish=>isFish?!!run:running,folder==='fish-beat-kitchen');assert.equal(before,false,'native game is stopped during count-in');
  const steps=await page.evaluate(()=>new Promise(resolve=>{const img=document.getElementById('uiCount'),samples=[];let prev='';const timer=setInterval(()=>{if(img.alt!==prev){prev=img.alt;samples.push({text:img.alt,time:performance.now()});}if(document.getElementById('levelScreen').dataset.entryState==='playing'){clearInterval(timer);resolve(samples);}},10);}));
  assert.deepEqual(steps.map(x=>x.text),['3','2','1','GO!']);for(let i=1;i<steps.length;i++)assert.ok(steps[i].time-steps[i-1].time>650&&steps[i].time-steps[i-1].time<1050,'0.8 second count-in');
  assert.ok((await page.locator('#uiCount').getAttribute('src')).endsWith('countdown-go-red.svg'));
  assert.ok(await native.evaluate(isFish=>isFish?!!run:running,folder==='fish-beat-kitchen'));
  await page.click('#uiPause');await page.click('#uiRestart');await page.waitForFunction(()=>document.getElementById('levelScreen').dataset.entryState==='countdown');await page.waitForFunction(()=>document.getElementById('levelScreen').dataset.entryState==='playing');
  // Reload using the same browser cache: only one adapter is installed and it still auto-starts.
  await page.reload();await skipFishTutorial(page,folder);await page.waitForFunction(()=>document.getElementById('levelScreen').dataset.entryState==='playing');assert.equal(await page.evaluate(()=>document.querySelectorAll('script[src*="adapter.js"]').length),1);
  assert.deepEqual(errors,[]);console.log('PASS '+folder+': delayed shell, warm reload, 3/2/1/red GO, native start after countdown, restart');await page.close();
 }
 // A blocked resume is recoverable by tapping the count-in screen; never show a START button.
 for(const folder of ['fish-beat-kitchen','sushi-making']){
  const page=await browser.newPage();await page.addInitScript(()=>{const resume=AudioContext.prototype.resume;let first=true;AudioContext.prototype.resume=function(){if(first){first=false;return Promise.reject(new Error('simulated blocked audio'));}return resume.call(this);};});
  await page.goto(base+'assets/'+folder+'/index.html');await skipFishTutorial(page,folder);await page.waitForFunction(()=>['awaiting-audio','playing'].includes(document.getElementById('levelScreen').dataset.entryState));assert.equal(await page.locator('#uiStart').count(),0);if(await state(page)==='awaiting-audio')await page.locator('#uiIntro').click();await page.waitForFunction(()=>document.getElementById('levelScreen').dataset.entryState==='playing');console.log('PASS '+folder+': transient audio failure recovers automatically or on an existing screen gesture');await page.close();
 }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
