'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH});
 try{
  for(const viewport of [{width:1440,height:850},{width:844,height:390},{width:568,height:262}]){
   const p=await browser.newPage({viewport,deviceScaleFactor:2}),errors=[],failed=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))failed.push(r.url());});
   await p.goto(process.env.GAME_URL||'http://127.0.0.1:8892/index.html');await p.waitForFunction(()=>state==='ready');await p.click('#start');await p.click('#playLevel');assert(await p.locator('#demoLabel').isHidden());
   await p.click('#tutorialContinue');assert(await p.locator('#demoLabel').isHidden());await p.click('#tutorialContinue');await p.waitForFunction(()=>state==='playing'&&lessonMode==='demo');await p.waitForFunction(()=>document.getElementById('demoLabel').complete);
   const frame=await p.locator('.game').boundingBox(),label=await p.locator('#demoLabel').boundingBox(),phase=await p.locator('#phase').boundingBox();assert(label&&Math.abs(label.x+label.width/2-frame.x-frame.width/2)<1);assert(label.y>=frame.y&&label.y+label.height<frame.y+frame.height*.22);
   assert(await p.locator('#phase').isHidden(),'duplicate demo phase should not overlap the framed label');
   if(viewport.width===1440)await p.locator('.game').screenshot({path:path.resolve(__dirname,'../test-output/demo-label-desktop.png')});
   if(viewport.width===568)await p.locator('.game').screenshot({path:path.resolve(__dirname,'../test-output/demo-label-mobile.png')});
   await p.click('#pause');assert(await p.locator('#demoLabel').isHidden());await p.click('#resume');await p.waitForFunction(()=>state==='playing');assert(await p.locator('#demoLabel').isVisible());
   for(let stage=0;stage<4;stage++){
    await p.evaluate(i=>beginRound('demo',i),stage);assert(await p.locator('#demoLabel').isVisible());
    await p.evaluate(()=>{for(const n of notes)demonstrate(n.t);clockOrigin=audio.currentTime-END-.01;});await p.waitForFunction(()=>state==='tutorial'&&tutorialFlow.stage==='turn');assert(await p.locator('#demoLabel').isHidden());await p.waitForFunction(()=>state==='playing'&&lessonMode==='practice');assert(await p.locator('#demoLabel').isHidden());
    await p.evaluate(()=>{clockOrigin=audio.currentTime-END-.01;});await p.waitForFunction(()=>state==='playing'&&lessonMode==='demo');assert(await p.locator('#demoLabel').isVisible());
   }
   await p.click('#skipTutorial');await p.waitForFunction(()=>state==='count-in');assert(await p.locator('#demoLabel').isHidden());await p.waitForFunction(()=>state==='playing'&&lessonMode==='level');assert(await p.locator('#demoLabel').isHidden());
   await p.evaluate(()=>{clockOrigin=audio.currentTime-END-.01;});await p.waitForFunction(()=>state==='result');assert(await p.locator('#demoLabel').isHidden());await p.click('#resultHome');assert(await p.locator('#demoLabel').isHidden());assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);await p.close();
  }
  console.log('PASS: framed label centered on desktop/mobile, shown on every demo/replay, hidden on practice/turn/count-in/level/results/home and pause, restored on resume, no missing assets.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
