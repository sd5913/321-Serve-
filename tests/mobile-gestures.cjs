'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.env.ENTRY_URL||'http://127.0.0.1:8897/';
const shotDir=process.env.TUTORIAL_SCREENSHOTS;
async function touch(page,x,y,dy=0){const cdp=await page.context().newCDPSession(page);try{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});if(dy)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+dy}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}finally{await cdp.detach();}}
async function fakeClock(page){await page.evaluate(()=>{const get=Object.getOwnPropertyDescriptor(BaseAudioContext.prototype,'currentTime').get;window.testAudioOffset=0;Object.defineProperty(audio,'currentTime',{get(){return get.call(this)+testAudioOffset;}});});}
async function fishTime(page,t){await page.evaluate(t=>{testAudioOffset+=t-FishTutorial.elapsed;},t);}
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH,args:['--autoplay-policy=no-user-gesture-required']});try{
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.url());});
 await page.goto(root+'assets/fish-beat-kitchen/index.html');await page.waitForFunction(()=>window.FishTutorial?.active);assert.equal(await page.evaluate(()=>document.getElementById('uiHud').hidden),true);
 const formal=await page.evaluate(()=>({notes:FishRhythm.createRun(0).responses,perfect:FishRhythm.perfectWindow,good:FishRhythm.goodWindow}));
 assert(!/\b(key|keyboard|A\s*\/\s*D)\b/i.test(await page.locator('#fishLessonCard').innerText()));
 await page.click('#fishLessonNext');await page.click('#fishLessonNext');await page.waitForFunction(()=>FishTutorial.phase==='demo'&&!!run);await fakeClock(page);
 for(let lesson=0;lesson<2;lesson++){
  assert.equal(await page.evaluate(()=>FishTutorial.lesson),lesson);assert.equal(await page.locator('#fishLessonDots > i').count(),lesson===0?3:2);
  await fishTime(page,await page.evaluate(()=>run.end+.1));await page.waitForFunction(()=>FishTutorial.phase==='turn');await page.waitForFunction(()=>FishTutorial.phase==='practice'&&!!run);await page.waitForTimeout(30);
  // A missed attempt must replay a full demo before another practice.
  await fishTime(page,await page.evaluate(()=>run.end+.1));await page.waitForFunction(()=>FishTutorial.phase==='demo'&&!!run);assert.equal(await page.evaluate(()=>FishTutorial.lesson),lesson);
  await fishTime(page,await page.evaluate(()=>run.end+.1));await page.waitForFunction(()=>FishTutorial.phase==='turn');await page.waitForFunction(()=>FishTutorial.phase==='practice'&&!!run);await page.waitForTimeout(30);
  const notes=await page.evaluate(()=>FishTutorial.notes.map(n=>({at:n.at,direction:n.direction})));
  const box=await page.locator('#levelScreen').boundingBox();
  for(let i=0;i<notes.length;i++){
   await fishTime(page,notes[i].at-.015);
   if(lesson===0&&i===0)await page.keyboard.press('KeyA');
   else await touch(page,box.x+box.width*(notes[i].direction==='left'?.2:.8),box.y+box.height*.65,notes[i].direction==='up'?-60:0);
   assert(await page.evaluate(i=>['perfect','good'].includes(FishTutorial.notes[i].result),i),'tutorial gesture '+lesson+':'+i);if(lesson===0){assert.equal(await page.locator('#fishLessonDots > i').count(),3);assert.equal(await page.locator('#fishLessonDots').getAttribute('data-page'),i<3?'0':'1');assert.equal(await page.locator('#fishLessonDots > i[data-result=hit]').count(),i%3+1);}
  }
  if(shotDir)await page.locator('#levelScreen').screenshot({path:shotDir+'/level2-practice-'+lesson+'.png'});
  await fishTime(page,await page.evaluate(()=>run.end+.1));await page.waitForFunction(expected=>FishTutorial.phase===expected,lesson===0?'explain':'complete');
  if(lesson===0){if(shotDir)await page.locator('#levelScreen').screenshot({path:shotDir+'/level2-up.png'});await page.click('#fishLessonNext');await page.waitForFunction(()=>FishTutorial.phase==='demo'&&!!run);}
 }
 await page.click('#fishLessonNext');await page.waitForFunction(()=>document.getElementById('levelScreen').dataset.entryState==='playing');
 assert.equal(await page.evaluate(()=>FishTutorial.active),false);
 assert.deepEqual(await page.evaluate(()=>({notes:FishRhythm.createRun(0).responses,perfect:FishRhythm.perfectWindow,good:FishRhythm.goodWindow})),formal);
 // The formal engine receives exactly one original action per mobile gesture.
 const box=await page.locator('#levelScreen').boundingBox();await page.evaluate(()=>{window.originalFishInput=window.LevelUIAdapter.input;window.formalInputs=[];window.LevelUIAdapter.input=d=>{formalInputs.push(d);originalFishInput(d);};});
 await touch(page,box.x+box.width*.2,box.y+box.height*.65);await touch(page,box.x+box.width*.8,box.y+box.height*.65);await touch(page,box.x+box.width*.5,box.y+box.height*.65,-60);
 assert.deepEqual(await page.evaluate(()=>formalInputs),['left','right','up']);
 await page.click('#uiPause');await touch(page,box.x+box.width*.1,box.y+box.height*.7);assert.equal(await page.evaluate(()=>formalInputs.length),3);await page.click('#uiResume');
 await page.reload();await page.waitForFunction(()=>window.FishTutorial?.active);await page.click('#fishLessonSkip');await page.waitForFunction(()=>document.getElementById('levelScreen').dataset.entryState==='playing');
 await page.goto(root+'index.html');await page.waitForFunction(()=>state==='ready');await page.click('#start');await page.click('#playLevel');assert(!/\b(key|keyboard)\b/i.test(await page.locator('#tutorialMobile').innerText()));await page.click('#tutorialContinue');await page.click('#tutorialContinue');await page.waitForFunction(()=>state==='playing'&&lessonMode==='demo');
 await page.evaluate(()=>{for(const n of notes)demonstrate(n.t);clockOrigin=audio.currentTime-END-.01;});await page.waitForFunction(()=>state==='playing'&&lessonMode==='practice');
 const rice=await page.locator('#canvas').boundingBox();
 for(const [i,dy] of [[0,0],[1,60]]){await page.evaluate(i=>{clockOrigin=audio.currentTime-notes[i].t;},i);await touch(page,rice.x+rice.width*.5,rice.y+rice.height*.45,dy);assert(await page.evaluate(i=>['perfect','good'].includes(notes[i].result),i),'rice tutorial mobile action '+i);}
 await page.click('#skipTutorial');await page.waitForFunction(()=>state==='playing'&&lessonMode==='level');
 await page.evaluate(()=>{window.originalRiceHit=hit;window.riceInputs=[];hit=a=>{riceInputs.push(a);originalRiceHit(a);};});
 await touch(page,rice.x+rice.width*.8,rice.y+rice.height*.4);await touch(page,rice.x+rice.width*.2,rice.y+rice.height*.4,60);
 await page.keyboard.press('KeyA');await page.keyboard.press('KeyD');assert.deepEqual(await page.evaluate(()=>riceInputs),['a','d','a','d']);
 // Cancellation never turns an unfinished swipe into a tap.
 const cdp=await page.context().newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:rice.x+100,y:rice.y+100}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});assert.equal(await page.evaluate(()=>riceInputs.length),4);await cdp.detach();
 assert.deepEqual(errors,[]);console.log('PASS: both fish lessons, failure replay, practice touch/keyboard, formal handoff/skip/pause, unchanged chart/windows, rice tap/down-swipe and A/D, cancelled touch, no browser errors.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1;});
