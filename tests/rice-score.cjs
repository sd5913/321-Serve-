const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH});
 try{
  const page=await browser.newPage();page.setDefaultTimeout(20000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.GAME_URL||'file://'+process.cwd()+'/index.html');
  await page.waitForFunction(()=>state==='ready');
  await page.evaluate(()=>studio.ready);
  const data=await page.evaluate(()=>({groups:levelServings.length,kinds:levelServings.map(group=>group.kind),lessons:lessons.map(lesson=>lesson.kind),end:levelEnd,notes:levelChart.length,
   music:studio.buffers.music.duration,distinct:studio.files.spongePinch.blob.size!==studio.files.spongeSlap.blob.size,
   valid:levelChart.every(n=>n.beat>=n.group.beat+n.group.landing && n.beat<n.group.beat+n.group.length),
   cues:KitchenSoundtrack.buildEvents(levelServings,levelChart).length}));
  assert.equal(data.groups,43);assert.equal(data.cues,43);assert.equal(data.notes,81);assert(!data.kinds.includes('bounce'));assert.deepEqual(data.lessons,['rice','triple','sponge']);assert(data.valid);assert(data.distinct);assert(Math.abs(data.music-data.end)<.05);
  const tripleTiming=await page.evaluate(()=>levelServings.filter(group=>group.kind==='triple').map(group=>({
   start:Number((group.beat*BEAT).toFixed(4)),
   launches:group.launches.map(beat=>Number((beat*BEAT).toFixed(3))),
   keys:group.keys.map(beat=>Number((beat*BEAT).toFixed(3)))
  })));
  assert.deepEqual(tripleTiming.map(phrase=>phrase.start),[12.2,25.9333,29.3333,61.9333,72.2]);
  for(const phrase of tripleTiming){
   assert.deepEqual(phrase.launches,[.435,.855,1.295]);
   assert.deepEqual(phrase.keys,[1.68,2.112,2.573,3.015]);
  }
  await page.click('#start');await page.click('[data-level-dot="4"]');await page.waitForFunction(()=>document.getElementById('levelSelect').dataset.level==='4');await page.click('#playLevel');await page.click('#tutorialContinue');await page.click('#tutorialContinue');await page.waitForFunction(()=>state==='playing');
  await page.evaluate(()=>beginRound('level'));await page.waitForTimeout(180);
  assert(await page.evaluate(()=>soundtrack.musicSource && !soundtrack.musicSource.loop && soundtrack.musicSource.buffer===studio.audioBuffer('music')));
  assert(await page.evaluate(()=>soundtrack.events.every(e=>e.kind.startsWith('cue'))),'no pre-scheduled button sounds');
  await page.click('#pause');const paused=await page.evaluate(()=>time());await page.waitForTimeout(120);assert.equal(await page.evaluate(()=>time()),paused);
  await page.click('#resume');await page.waitForFunction(()=>state==='playing'&&time()>pausedAt);
  const branch=await page.evaluate(()=>{
   const g=servings.find(g=>g.kind==='sponge');clockOrigin=audio.currentTime-(g.beat+g.keys[0])*BEAT;
   const played=[];const original=soundtrack.playInput.bind(soundtrack);soundtrack.playInput=kind=>{played.push(kind);original(kind);};
   hit('a');const wrong=notes.find(n=>n.group===g).result;const wrongAudio=played.at(-1);
   delete g.exit;notes.find(n=>n.group===g).result=null;
   hit('d');return {wrong,wrongAudio,right:notes.find(n=>n.group===g).result,rightAudio:played.at(-1)};
  });
  assert.equal(branch.wrong,'wrong');assert.equal(branch.wrongAudio,'spongePinch');assert.equal(branch.right,'perfect');assert.equal(branch.rightAudio,'spongeSlap');
  const tutorials=await page.evaluate(()=>lessons.map(({kind},index)=>{
    const group=levelServings.find(item=>item.kind===kind);
    const expected=levelChart.filter(note=>note.group===group);
    const cueAt=studio.eventTime('e'+levelServings.indexOf(group))*BEAT;
    const report=[];
    for(const mode of ['demo','practice','demo']){
      beginRound(mode,index);soundtrack.tick(0);
      const phraseStart=soundtrack.musicSource?.loopStart;
      const cue=soundtrack.events.find(event=>event.kind===group.cueKind);
      const actions=soundtrack.events.filter(event=>!event.kind.startsWith('cue'));
      report.push({
        mode, phraseStart, readAhead:soundtrack.musicSource?.loop&&soundtrack.musicSource.loopEnd>phraseStart,
        cue:Math.abs(cue.t+phraseStart-cueAt)<1e-6,
        actions:actions.length===notes.length&&actions.every((event,i)=>
          Math.abs(event.t-notes[i].t)<1e-6&&Math.abs(event.t+phraseStart-expected[i].beat*BEAT)<1e-6&&
          event.kind===actionSound(kind,expected[i].slot,expected[i].action))
      });
    }
    return report;
  }));
  for(const report of tutorials){
    for(const phase of report){
      assert.ok(phase.readAhead && phase.cue && phase.actions,JSON.stringify(phase));
      assert.equal(phase.phraseStart,report[0].phraseStart);
    }
  }
  await page.evaluate(()=>{
   tutorialFlow.explain(2);
  });
  assert.match(await page.locator('.mobile-lesson-eyebrow').getAttribute('aria-label'),/03 \/ 03/);
  assert.match(await page.locator('.mobile-lesson-copy').getAttribute('aria-label'),/DO NOT (?:TAP THE SPONGE|PRESS A)/i);
  await page.evaluate(()=>{
   beginRound('practice',2);
   notes.forEach(note=>{note.result='perfect';});
   advanceTutorial();
  });
  assert.equal(await page.evaluate(()=>tutorialFlow.stage),'complete');
  await page.evaluate(()=>{for(const g of servings)for(const dt of [0,g.charge,g.landing,...g.keys])draw((g.beat+dt)*BEAT)});
  assert.deepEqual(errors,[]);console.log('PASS rice score',data,branch);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
