'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH});try{for(const viewport of [{width:1440,height:850},{width:844,height:390}]){
 const page=await browser.newPage({viewport,deviceScaleFactor:2,hasTouch:true}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.url());});
 await page.goto((process.env.ENTRY_URL||'http://127.0.0.1:8893/')+'assets/sushi-making/index.html');await page.waitForFunction(()=>['countdown','playing','awaiting-audio'].includes(document.getElementById('levelScreen').dataset.entryState));if(await page.locator('#levelScreen').getAttribute('data-entry-state')==='awaiting-audio')await page.locator('#uiIntro').click();await page.waitForFunction(()=>document.getElementById('levelScreen').dataset.entryState==='playing');
 const native=(page.frames().find(f=>f.url().includes('index.game.html'))||page);
 const info=await native.evaluate(async()=>{const keys=['chopClosed','chopOpen','chopWide'];const sizes=await Promise.all(keys.map(async k=>{const i=new Image();i.src=IMG[k];await i.decode();return[k,i.naturalWidth,i.naturalHeight,i.src];}));return{sizes,whooshes:WHOOSH.length,travel:TRAVEL_MS,window:HIT_WINDOW,bgm:FINAL_BGM,normalSquid:IMG.K.endsWith('assets/squid.png'),failedSalmon:IMG.Sbad.endsWith('assets/salmon_shocked.png')};});
 assert.equal(info.whooshes,50);assert.equal(info.travel,1400);assert.equal(info.window,150);assert.ok(info.bgm.startsWith('data:audio/')||info.bgm==='assets/final_bgm.mp3');assert.ok(info.normalSquid&&info.failedSalmon);
 info.sizes.forEach(([key,w,h,url])=>{assert.ok(w>=1400&&h>=900,key);assert.ok(url.includes('/assets/level3/runtime/hand-chopsticks-')&&url.endsWith('.webp?v=direct-1'));});
 await native.waitForFunction(()=>!!bgmSrc||!!bgmEl);
 await native.evaluate(()=>{fishList[0].hitTime=performance.now();});await page.keyboard.press('a');assert.equal(await native.evaluate(()=>fishList[0].state),'hit');
 await page.locator('#uiJudgment').evaluate(i=>i.decode());await page.locator('#levelScreen').screenshot({path:path.resolve(__dirname,`../test-output/level3-crisp-${viewport.width}.png`)});
 await native.evaluate(()=>{running=false;if(raf)cancelAnimationFrame(raf);});await page.waitForTimeout(350);
 await native.evaluate(()=>{chopImg.src=IMG.chopWide;chop.style.width='390px';chop.className='';});await native.locator('#chop img').evaluate(i=>i.decode());
 await page.locator('#levelScreen').screenshot({path:path.resolve(__dirname,`../test-output/level3-matte-wide-${viewport.width}.png`)});
 assert.deepEqual(errors,[]);console.log('PASS level 3 art: '+viewport.width+'px, all matte poses and HD assets load, original chart/audio constants and native hit preserved');await page.close();
}}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
