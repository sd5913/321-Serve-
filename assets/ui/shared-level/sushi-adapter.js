(function(){
'use strict';
const host=window.LevelUIHost||parent,direct=host===window;
const worldWidth=()=>direct?document.getElementById('nativeLayer').clientWidth:innerWidth,worldHeight=()=>direct?document.getElementById('nativeLayer').clientHeight:innerHeight;
// Keep the original 960x540 interaction coordinates and timings; only fit the world in the shared frame.
const style=document.createElement('style');style.textContent=`html,body{background:transparent!important;overflow:hidden;width:100%;height:100%}#wrap{position:absolute;left:50%;top:50%;width:960px;height:540px;transform:translate(-50%,-50%) scale(var(--world-scale,1))!important}#game{border-radius:0;box-shadow:none;background:transparent;overflow:visible}#game:before{display:none}#board{left:calc(-1 * var(--world-side,0px));right:calc(-1 * var(--world-side,0px))}#hud,#comboBadge,#feedback,#levelTxt,#nextHint,#keySignal,#keys{visibility:hidden!important}#clearScreen{visibility:hidden!important}#startScreen{visibility:hidden!important}`;if(direct)style.textContent=style.textContent.replace(/html,body\{[^}]+\}/,'');document.head.append(style);
// Preserve original artwork, board, plate and order hints from today's native build.
let artReady=true;
function fit(){const scale=worldHeight()/540;document.documentElement.style.setProperty('--world-scale',scale);document.documentElement.style.setProperty('--world-side',Math.max(0,(worldWidth()/scale-960)/2)+'px');}addEventListener('resize',fit);fit();
style.textContent+='#game:focus{outline:none}';
// Native landing effects read viewport rectangles; convert them back to the unchanged world coordinates after scaling.
const nativeFlyFish=flyFish;
flyFish=function(el,...args){
 const scale=worldHeight()/540,targets=[el,gameEl,plateFood].filter(Boolean),saved=targets.map(el=>[el,Object.getOwnPropertyDescriptor(el,'getBoundingClientRect')]);
 for(const el of targets){const read=el.getBoundingClientRect.bind(el);el.getBoundingClientRect=()=>{const r=read();return{x:r.x/scale,y:r.y/scale,left:r.left/scale,right:r.right/scale,top:r.top/scale,bottom:r.bottom/scale,width:r.width/scale,height:r.height/scale};};}
 try{return nativeFlyFish(el,...args);}finally{for(const [el,desc]of saved){if(desc)Object.defineProperty(el,'getBoundingClientRect',desc);else delete el.getBoundingClientRect;}}
};
sxOf=function(f){if(!f.el)return 632;const r=f.el.getBoundingClientRect(),gr=gameEl.getBoundingClientRect();return(r.left-gr.left+r.width/2)/(worldHeight()/540);};
let held=false,pausedAt=0,animations=[],timerRecords=[],soundMuted=false;
let userSettings={music:100,sfx:100,offset:0,motion:false},musicBus,sfxBus,mixContext;
const nativeConnect=AudioNode.prototype.connect;
function outputBus(context,kind){if(mixContext!==context){mixContext=context;musicBus=context.createGain();sfxBus=context.createGain();nativeConnect.call(musicBus,context.destination);nativeConnect.call(sfxBus,context.destination);}musicBus.gain.value=soundMuted?0:userSettings.music/100;sfxBus.gain.value=soundMuted?0:userSettings.sfx/100;return kind==='music'?musicBus:sfxBus;}
AudioNode.prototype.connect=function(target,...args){if(target===this.context.destination&&this instanceof GainNode)return nativeConnect.call(this,outputBus(this.context,Math.abs(this.gain.value-.85)<.001?'music':'sfx'),...args);return nativeConnect.call(this,target,...args);};
const originalMediaPlay=HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play=function(...args){if(this.src===new URL(FINAL_BGM,document.baseURI).href){this.volume=.85*userSettings.music/100;this.muted=soundMuted;}return originalMediaPlay.apply(this,args);};
function applyUserSettings(values){if(!values)return;window.SushiTutorial?.volume(values.music/100);userSettings={...userSettings,...values};if(musicBus)musicBus.gain.value=soundMuted?0:userSettings.music/100;if(sfxBus)sfxBus.gain.value=soundMuted?0:userSettings.sfx/100;if(bgmEl){bgmEl.volume=.85*userSettings.music/100;bgmEl.muted=soundMuted;}}
const originalJudgeWithTiming=judge;
judge=function(...args){if(!userSettings.offset)return originalJudgeWithTiming(...args);const fish=[...fishList];fish.forEach(f=>f.hitTime+=userSettings.offset);try{return originalJudgeWithTiming(...args);}finally{fish.forEach(f=>f.hitTime-=userSettings.offset);}};
const receiptLabels=new WeakMap();let receiptCandidate=null,receiptExtras=0;const receiptJudge=judge;judge=function(...args){receiptCandidate=fishList.filter(f=>f.state==='wait'||f.state==='moving').sort((a,b)=>Math.abs(a.hitTime-(performance.now()-userSettings.offset))-Math.abs(b.hitTime-(performance.now()-userSettings.offset)))[0];try{return receiptJudge(...args);}finally{receiptCandidate=null;}};
const nativeFeedback=feedback;feedback=function(text,color){nativeFeedback(text,color);if(/Empty/.test(text))receiptExtras++;if(receiptCandidate&&/PERFECT|GOOD|Wrong|WRONG/.test(text))receiptLabels.set(receiptCandidate,/PERFECT|GOOD/.test(text)?'on-beat':'off-beat');if(/PERFECT|GOOD/.test(text))host.LevelUI.feedback('on-beat');else if(/MISS/.test(text))host.LevelUI.feedback('too-late');else if(/Wrong|WRONG|Empty/.test(text))host.LevelUI.feedback('off-beat');};
// Preserve normal scheduling; retain remaining UI transition time when the new pause dialog is open.
const nativeLater=later;later=function(fn,ms){const rec={fn,ms,at:performance.now(),id:null};const fire=()=>{timerRecords=timerRecords.filter(x=>x!==rec);fn();};rec.fire=fire;rec.id=nativeLater(fire,ms);timerRecords.push(rec);return rec.id;};
if(!direct)window.addEventListener('keydown',e=>{if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();host.document.getElementById(held?'uiResume':'uiPause').click();}else if(held&&(!direct||e.target.closest('#nativeLayer'))){e.preventDefault();e.stopImmediatePropagation();}},true);
// Register before the original window capture handler by replacing its registration, without altering it.
window.removeEventListener('keydown',handleKey,true);document.removeEventListener('keydown',handleKey,true);
window.addEventListener('keydown',handleKey,true);document.addEventListener('keydown',handleKey,true);
document.addEventListener('click',e=>{if(held&&(!direct||e.target.closest('#nativeLayer'))){e.preventDefault();e.stopImmediatePropagation();}},true);
document.addEventListener('click',e=>{if(!window.MobileGestures?.isIOSApp()&&!window.SushiTutorial?.active&&!held&&running&&(!direct||e.target.closest('#nativeLayer'))&&!e.target.closest('#game'))judge(e.clientX<innerWidth/2?'L':'R');});
window.LevelUIAdapter={
settings:applyUserSettings,
ready:()=>artReady,
error:()=>window.LevelUIAssetError||null,
stop:()=>{held=false;sessionId++;clearPendingTimers();timerRecords=[];running=false;if(raf)cancelAnimationFrame(raf);stopBgm();},
prepare:async()=>{initAudio();await audioCtx.resume();if(audioCtx.state!=='running')throw Error('Audio not running');},
start:async()=>{receiptExtras=0;timerRecords=[];held=false;startGame();},
input:direction=>{if(!held)judge(direction==='left'?'L':'R');},
pause:async()=>{held=true;pausedAt=performance.now();running=false;if(raf)cancelAnimationFrame(raf);animations=document.getAnimations().filter(a=>a.playState==='running');animations.forEach(a=>a.pause());for(const r of timerRecords){clearTimeout(r.id);r.ms=Math.max(0,r.ms-(pausedAt-r.at));}if(audioCtx?.state==='running')await audioCtx.suspend();bgmEl?.pause();},
resume:async()=>{if(audioCtx){await audioCtx.resume();if(audioCtx.state!=='running')throw Error('Audio not running');}if(bgmEl)await bgmEl.play();const dt=performance.now()-pausedAt;for(const f of fishList){f.hitTime+=dt;f.spawnTime+=dt;}plateStart+=dt;bgmStartPerf+=dt;for(const r of timerRecords){r.at=performance.now();r.id=nativeLater(r.fire,r.ms);}animations.forEach(a=>{if(a.playState==='paused')a.play();});held=false;running=true;startLoop();},
mute:value=>{window.SushiTutorial?.mute(value);soundMuted=value;applyUserSettings(userSettings);},
snapshot:()=>{const done=fishList.filter(f=>f.state==='hit'||f.state==='miss');const last=fishList.at(-1);return{score,hits:fishList.filter(f=>f.state==='hit').length,total:fishList.length,combo,results:done.map(f=>f.state==='hit'?'hit':'miss'),judgmentLabels:done.map(f=>receiptLabels.get(f)||(f.state==='hit'?'on-beat':'too-late')),offBeat:receiptExtras,progress:last?Math.max(0,(performance.now()-plateStart)/Math.max(1,last.hitTime-plateStart)):0,finished:!$('#clearScreen').classList.contains('hidden')};}
};
})();
