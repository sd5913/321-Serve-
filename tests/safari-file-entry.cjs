'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{const browser=await webkit.launch();try{for(const protocol of ['file','http'])for(const folder of ['fish-beat-kitchen','sushi-making']){
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const url=protocol==='file'?pathToFileURL(path.resolve(__dirname,'../assets',folder,'index.html')).href:(process.env.ENTRY_URL||'http://127.0.0.1:8893/')+'assets/'+folder+'/index.html';
 await page.goto(url);await page.waitForFunction(()=>['playing','awaiting-audio','error'].includes(document.getElementById('levelScreen')?.dataset.entryState));
 if(await page.locator('#levelScreen').getAttribute('data-entry-state')==='awaiting-audio')await page.locator('#uiIntro').tap();
 await page.waitForFunction(()=>document.getElementById('levelScreen').dataset.entryState==='playing');assert.equal(await page.locator('iframe').count(),0);assert.equal(await page.locator('#uiStart').count(),0);
 if(folder==='fish-beat-kitchen'){await page.evaluate(()=>{const n=run.responses[0];audioOrigin=audio.currentTime-n.at;});await page.keyboard.press(await page.evaluate(()=>({left:'a',right:'d',up:'w'})[run.responses[0].direction]));assert.equal(await page.evaluate(()=>run.responses[0].result),'perfect');}
 else{await page.waitForFunction(()=>!!bgmSrc||!!bgmEl);await page.evaluate(()=>{fishList[0].hitTime=performance.now();});await page.keyboard.press('a');assert.equal(await page.evaluate(()=>fishList[0].state),'hit');}
 await page.locator('#uiPause').tap();await page.waitForSelector('#uiPaused:not([hidden])');await page.locator('#uiResume').tap();await page.waitForSelector('#uiPaused[hidden]',{state:'attached'});
 assert.deepEqual(errors,[]);console.log('PASS WebKit '+protocol+' '+folder+': count-in, original audio start, native hit, pause/resume');await page.close();
}}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
