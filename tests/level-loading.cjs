'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.ENTRY_URL||'http://127.0.0.1:8893/';
(async()=>{const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH,args:['--autoplay-policy=no-user-gesture-required']});try{
 for(const folder of ['fish-beat-kitchen','sushi-making']){
  const page=await browser.newPage({viewport:{width:844,height:390}});
  await page.route('**/index.game.html',async route=>{const response=await route.fetch();const html=(await response.text()).replace('</body>','<img src="/unrelated-slow.png" hidden></body>');await route.fulfill({response,body:html});});
  await page.route('**/unrelated-slow.png',()=>new Promise(()=>{}));
  await page.goto(base+'assets/'+folder+'/index.html',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.getElementById('levelScreen').dataset.entryState==='playing');
  assert.equal(await page.locator('#nativeGame').evaluate(f=>f.contentDocument.readyState),'interactive','a nonessential image is still loading');
  assert.equal(await page.locator('#uiStart').count(),0);
  assert.equal(await page.locator('#nativeGame').evaluate(f=>f.contentDocument.querySelectorAll('script[src*="adapter.js"]').length),1);
  console.log('PASS '+folder+': native engine starts while unrelated resource holds load event open');await page.close();
 }
 const page=await browser.newPage();
 await page.route('**/hand-chopsticks-flick-small.png?*',route=>route.abort());
 await page.goto(base+'assets/sushi-making/index.html');await page.waitForFunction(()=>document.getElementById('levelScreen').dataset.entryState==='error');
 assert.match(await page.locator('#uiEntryMessage').textContent(),/Tap to retry/);
 await page.unroute('**/hand-chopsticks-flick-small.png?*');await page.locator('#uiIntro').click();await page.waitForFunction(()=>document.getElementById('levelScreen').dataset.entryState==='playing');
 console.log('PASS sushi-making: failed artwork shows a retry prompt and recovers after reload');await page.close();
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
