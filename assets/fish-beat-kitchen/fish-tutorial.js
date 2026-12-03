(function(){
'use strict';
const stage=document.getElementById('levelScreen'),base='../ui/tutorial/mobile/',rice='../ui/elements/tutorial/rice-rice-baby/';
const layer=document.createElement('section');layer.className='fish-tutorial';layer.hidden=true;layer.setAttribute('aria-label','Catch Me If You Can tutorial');
layer.innerHTML=`<div class="tutorial-theme-bg" data-tutorial-theme="2" aria-hidden="true"><i class="block-left"></i><i class="block-right"></i><i class="block-bottom"></i><i class="block-top"></i></div><section class="mobile-lesson-panel" id="fishLessonCard"></section><button class="fish-tutorial-next" id="fishLessonNext"><img src="${rice}continue-button.svg" alt="CONTINUE"></button><button class="tutorial-skip" id="fishLessonSkip" aria-label="Skip tutorial and start the level"><img src="../ui/elements/tutorial/controls/skip-tutorial.svg" alt="SKIP TUTORIAL"></button><button id="fishLessonBack" class="tutorial-back" aria-label="Back to levels"><img src="../ui/elements/tutorial/controls/back.svg" alt="BACK"></button><button class="fish-tutorial-pause" id="fishLessonPause" data-ui-sound="manual" aria-label="Pause tutorial" hidden><img src="../ui/elements/buttons/pause.svg" alt="Pause"></button><img class="tutorial-demo-label" id="fishLessonDemo" src="../ui/elements/tutorial/controls/demonstration.svg" alt="DEMONSTRATION" hidden><img class="fish-tutorial-turn" id="fishLessonTurn" src="${rice}now-its-your-turn.svg" alt="NOW IT’S YOUR TURN!" hidden><div class="fish-tutorial-dots tutorial-beat-hud" id="fishLessonDots" role="img" aria-label="Practice results" hidden></div><img class="fish-tutorial-feedback" id="fishLessonFeedback" alt="" hidden><div class="fish-tutorial-paused" id="fishLessonPaused" hidden><div class="tutorial-pause-panel" role="dialog" aria-modal="true" aria-label="Paused"><img class="tutorial-pause-title" src="../ui/elements/titles/paused.svg?v=layout-review-1" alt="PAUSED"><button id="fishLessonResume" class="tutorial-pause-resume" aria-label="Resume"><img src="../ui/elements/buttons/unified/resume.svg" alt="RESUME"></button><button id="fishLessonRestart" class="tutorial-pause-restart" aria-label="Restart full level"><img src="../ui/elements/buttons/unified/restart.svg" alt="RESTART"></button><button id="fishLessonHome" data-ui-sound="pause" data-ui-carry class="tutorial-pause-home" aria-label="Home"><img src="../ui/elements/buttons/unified/home-pause.svg" alt="HOME"></button><button id="fishLessonSettings" class="tutorial-pause-settings" aria-label="Settings"><img src="../ui/elements/buttons/unified/settings-pause.svg" alt="SETTINGS"></button></div></div><span class="ui-sr-only" id="fishLessonStatus" role="status"></span>`;
stage.append(layer);const $=id=>document.getElementById(id);
let active=false,phase='intro',lesson=0,done,raf=0,version=0,origin=0,turnOrigin=0,paused=false,feedbackUntil=0,extra=0,lessonNotes=[];
let tutorialSettingsOpen=false;
const musicLevel=.22,musicFade=.48;
let tutorialMusic,musicOutput,musicSession=0,tutorialMusicVolume=1;
const now=()=>audio?audio.currentTime-origin:(performance.now()-origin)/1000;
function startTutorialMusic(buffer, session, excerpt=null, at=audio.currentTime+.025){
 if(!buffer||!active||session!==musicSession||(!excerpt&&tutorialMusic)||audio.state!=='running')return;
 const source=audio.createBufferSource(),envelope=audio.createGain();
 if(!musicOutput){musicOutput=audio.createGain();musicOutput.connect(audio.destination);}
 const offset=excerpt?.musicOffset??0,duration=excerpt?.end??buffer.duration;
 source.buffer=buffer;source.loop=true;
 source.loopStart=offset;source.loopEnd=offset+duration;
 source.connect(envelope).connect(musicOutput);
 musicOutput.gain.value=muted?0:musicLevel*tutorialMusicVolume;
 envelope.gain.setValueAtTime(0,at);envelope.gain.linearRampToValueAtTime(1,at+musicFade);
 let wrap=at+duration;
 function scheduleFades(){
  // Schedule ahead across complete loops so a delayed frame cannot move the fade.
  while(wrap<=audio.currentTime+2*Math.max(15,duration)){
   envelope.gain.setValueAtTime(1,wrap-musicFade);
   envelope.gain.linearRampToValueAtTime(0,wrap);
   envelope.gain.linearRampToValueAtTime(1,wrap+musicFade);
   wrap+=duration;
  }
 }
 scheduleFades();source.start(at,offset);
 const timer=setInterval(scheduleFades,4000);
 source.onended=()=>{clearInterval(timer);source.disconnect();envelope.disconnect();};
 if(tutorialMusic)fadeMusic(tutorialMusic,at,musicFade);
 tutorialMusic={source,envelope,timer};
}
async function ensureTutorialMusic(){
 if(tutorialMusic)return;
 const session=musicSession;
 try{
  await window.LevelUIAdapter.prepare();
  if(!audio||!active||session!==musicSession)return;
  const {music}=await loadGameAudio();
  startTutorialMusic(music,session);
 }catch{ /* The next tutorial interaction can unlock audio. */ }
}
function fadeMusic({source,envelope,timer},t,fade){
 clearInterval(timer);
 const gain=envelope.gain;
 if(fade&&audio.state==='running'){
  if(gain.cancelAndHoldAtTime)gain.cancelAndHoldAtTime(t);
  else{const value=gain.value;gain.cancelScheduledValues(t);gain.setValueAtTime(value,t);}
  gain.linearRampToValueAtTime(0,t+fade);source.stop(t+fade);
 }else source.stop();
}
function stopTutorialMusic(fade=0){
 musicSession++;
 if(!tutorialMusic)return;
 fadeMusic(tutorialMusic,audio.currentTime,fade);
 tutorialMusic=undefined;
}
function cancel(){version++;cancelAnimationFrame(raf);master?.disconnect();master=undefined;}
function panel(next){cancel();phase=next;layer.dataset.phase=next;stage.dataset.entryState='tutorial-'+next;layer.hidden=false;paused=false;$('fishLessonPaused').hidden=true;for(const id of ['fishLessonCard','fishLessonNext','fishLessonPause','fishLessonDemo','fishLessonTurn','fishLessonDots','fishLessonFeedback'])$(id).hidden=true;$('fishLessonSkip').hidden=next==='complete';}
function card(title,alt,eyebrow,copy,gestures){
 const target=$('fishLessonCard');target.innerHTML=`<img class="mobile-lesson-title" src="${base}title-${title}.svg" alt="${alt}"><p class="mobile-lesson-eyebrow">${eyebrow}</p><p class="mobile-lesson-copy">${copy}</p><div class="mobile-gesture-row">${gestures.map(([icon,label])=>`<div class="mobile-gesture"><img src="${base}${icon}.svg" alt=""><span>${label}</span></div>`).join('')}</div>`;target.hidden=false;
}
function button(label,fn,demo=false){const el=$('fishLessonNext');el.dataset.footerAction=demo?'watch-demo':'continue';el.querySelector('img').src='../ui/elements/tutorial/controls/'+(demo?'watch-demo':'continue')+'.svg';el.querySelector('img').alt=label;el.setAttribute('aria-label',label);el.onclick=fn;el.disabled=false;el.hidden=false;el.focus();}
function explain(index){lesson=index;panel('explain');if(index===0)card('sideways','Left and right','LESSON 01 / 02','Watch the fish. Listen to the three jump cues.<br>Repeat the direction and rhythm with the middle fish.',[['tap-left','TAP LEFT TO JUMP LEFT'],['tap-right','TAP RIGHT TO JUMP RIGHT']]);else card('up','Jump up','LESSON 02 / 02','Watch the upward jump, then follow the sound cue.<br>Swipe up to make the middle fish jump up.',[['swipe-up','SWIPE UP TO JUMP UP']]);button('Watch demonstration',()=>begin('demo'),true);ensureTutorialMusic();}
function feedback(label){const el=$('fishLessonFeedback');el.src='../ui/elements/feedback/'+label+'.svg';el.alt=label.replaceAll('-',' ').toUpperCase();el.hidden=false;feedbackUntil=now()+.55;$('fishLessonStatus').textContent=el.alt;}
function renderDots(){
 const hud=$('fishLessonDots'),count=lesson===0?3:2;
 // Keep a completed triple visible until the next triple receives its first result.
 const resolved=lessonNotes.filter(n=>n.result).length;
 const first=count*Math.floor(Math.max(0,resolved-1)/count);
 hud.dataset.page=String(first/count);
 [...hud.children].forEach((dot,i)=>{const n=lessonNotes[first+i];dot.removeAttribute('data-result');if(n?.result)dot.dataset.result=['perfect','good'].includes(n.result)?'hit':'miss';});
 hud.setAttribute('aria-label','Practice results: '+lessonNotes.slice(first,first+count).map(n=>n.result||'pending').join(', '));
}
async function begin(mode){
 panel(mode);const current=version;const next=$('fishLessonNext');next.disabled=true;
 try{
  await window.LevelUIAdapter.prepare();
  const tracks=await loadGameAudio();if(current!==version||!active)return;
  stop();run=FishRhythm.createTutorialRun(lesson);lessonNotes=run.responses;attackBeats=[];attemptAt=-Infinity;extra=0;
  master=audio.createGain();master.gain.value=muted?0:.55;master.connect(audio.destination);audioOrigin=audio.currentTime+.1;origin=audioOrigin;
  startTutorialMusic(tracks.music,musicSession,run,origin);
  scheduleStatic();
  for(const clip of run.clips)scheduleClip(tracks[clip.key],clip.at,clip.gain);
  $('fishLessonDemo').hidden=mode!=='demo';$('fishLessonPause').hidden=false;
  const dotCount=lesson===0?3:2;
  $('fishLessonDots').style.setProperty('--tutorial-dot-count',dotCount);
  $('fishLessonDots').dataset.count=String(dotCount);
  $('fishLessonDots').dataset.page='0';
  $('fishLessonDots').innerHTML=Array.from({length:dotCount},()=>'<i class="tutorial-beat-dot"></i>').join('');$('fishLessonDots').hidden=false;
  raf=requestAnimationFrame(tick);
 }catch{if(current===version){explain(lesson);$('fishLessonStatus').textContent='Tap Watch Demo to enable sound.';}}
}
function tick(){
 if(!active||paused)return;const t=now();
 for(const n of lessonNotes){if(n.result)continue;if(phase==='demo'&&t>=n.at){n.result='perfect';n.hitAt=n.at;}else if(phase==='practice'&&t>n.at+FishRhythm.goodWindow){n.result='miss';feedback('too-late');}}
 draw(t,false);renderDots();if(t>feedbackUntil)$('fishLessonFeedback').hidden=true;
 if(t>=run.end){if(phase==='demo')turn();else if(extra===0&&lessonNotes.every(n=>['perfect','good'].includes(n.result)))lesson===0?explain(1):complete();else begin('demo');return;}
 raf=requestAnimationFrame(tick);
}
function turn(){panel('turn');$('fishLessonTurn').hidden=false;turnOrigin=performance.now();const current=version;function frame(){if(!active||current!==version)return;if(!document.hidden&&performance.now()-turnOrigin>=1400){begin('practice');return;}if(document.hidden)turnOrigin=performance.now();raf=requestAnimationFrame(frame);}raf=requestAnimationFrame(frame);}
function inputGesture(direction){
 if(!active||phase!=='practice'||paused)return;
 const t=now()-(window.ServeSettings?.get().offset||0)/1000;const n=lessonNotes.find(n=>!n.result&&Math.abs(t-n.at)<=FishRhythm.goodWindow);
 if(!n){extra++;attemptAt=t;feedback('off-beat');return;}
 n.hitAt=t;if(n.direction!==direction){n.result='wrong';attemptAt=t;feedback('off-beat');}else{n.result=Math.abs(t-n.at)<=FishRhythm.perfectWindow?'perfect':'good';feedback('on-beat');}renderDots();
}
function complete(){panel('complete');card('complete','Ready to serve!','TUTORIAL COMPLETE','Both patterns complete!<br>In the full level, follow the TV and repeat the fish’s jumps.',[]);button('Continue to the full level',finish);}
function finish(){if(!active)return;stopTutorialMusic(musicFade);cancel();active=false;layer.hidden=true;run=undefined;audioOrigin=undefined;window.LevelUIAdapter.stop();done();}
function present(callback){done=callback;active=true;stop();run=undefined;panel('intro');card('fish','Catch Me If You Can','HOW TO PLAY','Follow the TV in the full level.<br>Watch its fish, then repeat their jumps on the cues.',[['tap-left','TAP LEFT'],['tap-right','TAP RIGHT'],['swipe-up','SWIPE UP']]);button('Continue to the first lesson',()=>explain(0));ensureTutorialMusic();}
async function pause(){if(!active||!['demo','practice'].includes(phase)||paused)return;UISounds.play('pause');paused=true;cancelAnimationFrame(raf);$('fishLessonPaused').hidden=false;$('fishLessonDemo').hidden=true;await audio?.suspend();}
async function resume(){if(!paused||SessionFlow.isCounting(stage))return;$('fishLessonPaused').hidden=true;if(!await SessionFlow.countdown(stage)||!active)return;try{await audio?.resume();paused=false;$('fishLessonPaused').hidden=true;$('fishLessonDemo').hidden=phase!=='demo';raf=requestAnimationFrame(tick);}catch{}}
$('fishLessonBack').onclick=()=>{cancel();active=false;location.assign(new URL('../../index.html?v=level-order-final-20261203#level-1',location.href));};$('fishLessonSkip').onclick=finish;$('fishLessonPause').onclick=pause;$('fishLessonResume').onclick=resume;$('fishLessonRestart').onclick=finish;$('fishLessonHome').onclick=()=>{cancel();active=false;location.assign(new URL('../../index.html?v=level-order-final-20261203#level-1',location.href));};
// Tutorial input is isolated from the native formal run. Formal gestures reuse its input().

function closeTutorialSettings(){tutorialSettingsOpen=false;$('uiSettingsPanel').hidden=true;$('fishLessonPaused').hidden=false;$('fishLessonSettings').focus();}
$('fishLessonSettings').onclick=()=>{tutorialSettingsOpen=true;$('fishLessonPaused').hidden=true;$('uiSettingsPanel').hidden=false;$('musicVolume').focus();};
function connectTutorialSettings(){const back=$('uiSettingsBack');if(!back)return false;const original=back.onclick;back.onclick=()=>{if(tutorialSettingsOpen)closeTutorialSettings();else if(original)original();};return true;}
if(!connectTutorialSettings()){const observer=new MutationObserver(()=>{if(connectTutorialSettings())observer.disconnect();});observer.observe(document.documentElement,{childList:true,subtree:true});}

MobileGestures.bind(stage,{active:()=>active?phase==='practice'&&!paused:stage.dataset.entryState==='playing'&&!document.getElementById('uiHud')?.hidden&&document.getElementById('uiPaused')?.hidden,
 onTap:x=>{const b=stage.getBoundingClientRect();const direction=x<b.left+b.width/2?'left':'right';active?inputGesture(direction):window.LevelUIAdapter.input(direction);},
 onSwipeUp:()=>active?inputGesture('up'):window.LevelUIAdapter.input('up')});
window.addEventListener('keydown',event=>{if(window.HUDConfirm?.isOpen)return;if(!active)return;if(tutorialSettingsOpen){event.preventDefault();event.stopImmediatePropagation();if(event.code==='Escape')closeTutorialSettings();return;}if(event.code==='Escape'){event.preventDefault();event.stopImmediatePropagation();paused?resume():pause();return;}const direction=FishRhythm.keys[event.code];if(direction){event.preventDefault();event.stopImmediatePropagation();if(!event.repeat)inputGesture(direction);}},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
window.addEventListener('pagehide',()=>{stopTutorialMusic();cancel();active=false;});
window.FishTutorial={present,volume:value=>{tutorialMusicVolume=value;if(musicOutput)musicOutput.gain.value=muted?0:musicLevel*value;},mute:value=>{if(musicOutput)musicOutput.gain.value=value?0:musicLevel*tutorialMusicVolume;},get active(){return active;},get phase(){return phase;},get lesson(){return lesson;},get notes(){return lessonNotes;},get elapsed(){return now();}};
})();
