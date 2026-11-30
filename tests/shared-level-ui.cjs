'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.ENTRY_URL||'http://127.0.0.1:8893/';
(async()=>{const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH});try{
 for(const viewport of [{width:1440,height:850},{width:844,height:390},{width:390,height:844}]){
  for(const [level,folder]of [[2,'fish-beat-kitchen'],[3,'sushi-making']]){
   const page=await browser.newPage({viewport,deviceScaleFactor:2,hasTouch:true}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.status()+': '+r.url());});
   await page.goto(base+'assets/'+folder+'/index.html');if(level===2){await page.locator('#fishLessonSkip').waitFor({state:'visible'});await page.locator('#fishLessonSkip').click();}await page.waitForFunction(()=>['countdown','playing','awaiting-audio'].includes(document.getElementById('levelScreen').dataset.entryState));if(await page.locator('#levelScreen').getAttribute('data-entry-state')==='awaiting-audio')await page.locator('#uiIntro').click();await page.waitForFunction(()=>document.getElementById('levelScreen').dataset.entryState==='playing');
   const native=(page.frames().find(f=>f.url().includes('index.game.html'))||page);
   const rect=await page.locator('#levelScreen').boundingBox();assert.ok(Math.abs(rect.width/rect.height-13/6)<.02);
   await page.waitForTimeout(100);
   if(level===2){assert.ok(await native.evaluate(()=>!!run));await native.evaluate(()=>{const n=run.responses[0];audioOrigin=audio.currentTime-n.at;});await page.keyboard.press(await native.evaluate(()=>({left:'a',right:'d',up:'w'})[run.responses[0].direction]));await page.waitForTimeout(80);assert.equal(await native.evaluate(()=>run.responses[0].result),'perfect');}
   else{await native.waitForFunction(()=>!!bgmSrc||!!bgmEl);await native.evaluate(()=>{const n=fishList[0];n.hitTime=performance.now();n.spawnTime=n.hitTime-travelMs;});await page.keyboard.press(await native.evaluate(()=>fishList[0].type==='S'?'a':'d'));await page.waitForTimeout(80);assert.equal(await native.evaluate(()=>fishList[0].state),'hit');}
   assert.equal(await page.locator('#uiJudgment').getAttribute('data-label'),'on-beat');
   await page.locator('#uiJudgment').evaluate(i=>i.decode());await page.locator('#levelScreen').screenshot({path:path.resolve(__dirname,`../test-output/shared-level-${level}-${viewport.width}-feedback.png`)});
   const score=await page.locator('#uiScore').textContent();assert.ok(Number(score)>0);
   if(level===2){await native.evaluate(()=>{run.responses.slice(1).forEach(n=>{n.result=null;delete n.hitAt;});const n=run.responses[1];audioOrigin=audio.currentTime-n.at;});await page.keyboard.press(await native.evaluate(()=>({left:'a',right:'d',up:'w'})[run.responses[1].direction]));assert.equal(await native.evaluate(()=>run.responses[1].result),'perfect');}
   else{await native.evaluate(()=>{fishList[1].hitTime=performance.now();});const r=await page.locator('#levelScreen').boundingBox();await page.touchscreen.tap(r.x+r.width*.97,r.y+r.height*.6);assert.equal(await native.evaluate(()=>fishList[1].state),'hit');}
   const centers=await page.evaluate(()=>{const a=document.getElementById('uiScore').getBoundingClientRect(),b=document.getElementById('uiPause').getBoundingClientRect();return[a.y+a.height/2,b.y+b.height/2];});assert.ok(Math.abs(centers[0]-centers[1])<1);
   await page.click('#uiPause');await page.waitForTimeout(100);
   const before=await native.evaluate(()=>window.LevelUIAdapter.snapshot());await page.waitForTimeout(350);const after=await native.evaluate(()=>window.LevelUIAdapter.snapshot());assert.equal(after.score,before.score);
   if(level===2)assert.ok(await native.evaluate(()=>audio.state==='suspended'));
   else assert.ok(await native.evaluate(()=>audioCtx.state==='suspended'));
   await page.locator('#levelScreen').screenshot({path:path.resolve(__dirname,`../test-output/shared-level-${level}-${viewport.width}-paused.png`)});
   await page.click('#uiSettings');await page.locator('#musicVolume').fill('70');await page.locator('#sfxVolume').fill('35');assert.equal(await page.locator('#offset').inputValue(),'0');assert.equal(await page.locator('#motion').count(),1);await page.click('#uiSettingsBack');await page.click('#uiResume');await page.waitForTimeout(100);
   assert.equal(await page.locator('#uiPaused').isVisible(),false);
   await page.locator('#levelScreen').screenshot({path:path.resolve(__dirname,`../test-output/shared-level-${level}-${viewport.width}.png`)});
   // Display-only test fixture: four resolved slots remain full until a fifth resolves.
   if(level===2){await native.evaluate(()=>{run.responses.forEach(n=>n.result=null);run.responses.slice(0,4).forEach(n=>n.result='perfect');audioOrigin=audio.currentTime-run.responses[0].at+.5;});}else{await native.evaluate(()=>{running=false;if(raf)cancelAnimationFrame(raf);fishList.forEach(n=>n.state='wait');fishList.slice(0,4).forEach(n=>n.state='hit');});}
   await page.waitForTimeout(80);assert.equal(await page.locator('.ui-dot[data-result]').count(),4);
   if(level===2)await native.evaluate(()=>{run.responses[4].result='perfect';});else await native.evaluate(()=>{fishList[4].state='hit';});
   await page.waitForTimeout(80);assert.equal(await page.locator('.ui-dot[data-result]').count(),1);
   // Reach the level's own completion condition; show shared results and restart via native entry.
   if(level===2)await native.evaluate(()=>{audioOrigin=audio.currentTime-run.end-.1;});else await native.evaluate(()=>{document.getElementById('clearScreen').classList.remove('hidden');running=false;});
   await page.waitForSelector('#uiResults:not([hidden])');await page.locator('#uiAccuracy').evaluate(i=>i.decode());
   await page.click('#uiResultRetry');await page.waitForFunction(()=>document.getElementById('levelScreen').dataset.entryState==='playing');assert.equal(await page.locator('#uiResults').isVisible(),false);assert.equal(await page.locator('#uiScore').textContent(),'000000');
   assert.deepEqual(errors,[]);console.log(`PASS level ${level}, ${viewport.width}x${viewport.height}: hit, pause/resume, dot paging, result, retry, assets`);await page.close();
  }
 }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
