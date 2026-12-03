(function(){
'use strict';
const host=window.LevelUIHost||parent,direct=host===window;
const style=document.createElement('style');style.textContent=direct?`.native-world>main{width:100%!important;height:100%;margin:0;padding:0;max-width:none!important}.native-world header,.native-world footer,#beat-status,#judgment{display:none!important}.native-world .stage{position:absolute;inset:0}.native-world canvas{width:100%!important;height:100%!important;object-fit:contain}`:`html,body{margin:0!important;padding:0!important;min-height:0!important;width:100%;height:100%;overflow:hidden;background:#357cff}main{width:100%!important;height:100%;max-width:none!important}header,footer,#beat-status,#judgment{display:none!important}.stage{position:absolute;inset:0}canvas{width:100%!important;height:100%!important;object-fit:contain}`;document.head.append(style);
let held=false,pausedAt=0;
function fitCanvas(){const scale=Math.min(3,devicePixelRatio||1)*scene.clientWidth/width;scene.width=Math.max(1,Math.round(width*scale));scene.height=Math.max(1,Math.round(height*scale));ctx.setTransform(scale,0,0,scale,0,0);if(art.net)draw(run?nowInRun():performance.now()/1000,!run);}
addEventListener('resize',fitCanvas);ready.then(fitCanvas);
if(!direct)window.addEventListener('keydown',e=>{if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();host.document.getElementById(held?'uiResume':'uiPause').click();}else if(held){e.preventDefault();e.stopImmediatePropagation();}},true);

let userSettings={music:100,sfx:100,offset:0,motion:false},musicBuffer,mixParent,musicBus,sfxBus;
const loadAudioForMix=loadGameAudio;
loadGameAudio=async function(){const tracks=await loadAudioForMix();musicBuffer=tracks.music;return tracks;};
function mixedBus(kind){if(!master)return master;if(mixParent!==master){mixParent=master;musicBus=audio.createGain();sfxBus=audio.createGain();musicBus.connect(master);sfxBus.connect(master);}musicBus.gain.value=userSettings.music/100;sfxBus.gain.value=userSettings.sfx/100;return kind==='music'?musicBus:sfxBus;}
const clipForMix=scheduleClip;
scheduleClip=function(buffer,...args){const parent=master;master=mixedBus(buffer===musicBuffer?'music':'sfx');try{return clipForMix(buffer,...args);}finally{master=parent;}};
const staticForMix=scheduleStatic;
scheduleStatic=function(...args){const parent=master;master=mixedBus('sfx');try{return staticForMix(...args);}finally{master=parent;}};
const inputWithOriginalTiming=input;
input=function(direction){if(!userSettings.offset)return inputWithOriginalTiming(direction);const clock=nowInRun;nowInRun=()=>clock()-userSettings.offset/1000;try{return inputWithOriginalTiming(direction);}finally{nowInRun=clock;}};
let receiptExtras=0;const receiptInput=input;input=function(direction){const active=run&&start.hidden&&!held,before=new Set(active?run.responses.filter(n=>n.hitAt!==undefined):[]);const result=receiptInput(direction);if(active&&run&&!run.responses.some(n=>n.hitAt!==undefined&&!before.has(n)))receiptExtras++;return result;};
function applyUserSettings(values){if(!values)return;userSettings={...userSettings,...values};if(musicBus)musicBus.gain.value=userSettings.music/100;if(sfxBus)sfxBus.gain.value=userSettings.sfx/100;window.FishTutorial?.volume(userSettings.music/100);}
window.LevelUIAdapter={
settings:applyUserSettings,
ready:()=>!start.disabled,
error:()=>status.textContent.startsWith('Could not load')?status.textContent:null,
stop:()=>{held=false;stop();run=undefined;},
prepare:async()=>{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;audio??=new Audio();await audio.resume();if(audio.state!=='running')throw Error('Audio not running');},
start:async()=>{receiptExtras=0;held=false;await play();},
input:direction=>{if(!held)input(direction);},
pause:async()=>{held=true;pausedAt=performance.now();cancelAnimationFrame(frame);if(audio?.state==='running')await audio.suspend();},
resume:async()=>{if(audio&&audioOrigin!==undefined){await audio.resume();if(audio.state!=='running')throw Error('Audio not running');}clockOrigin+=performance.now()-pausedAt;held=false;loop();},
mute:value=>{muted=value;if(master)master.gain.value=value?0:.55;window.FishTutorial?.mute(value);},
snapshot:()=>{const responses=run?.responses||[],done=responses.filter(n=>n.result),last=done.at(-1);let combo=0;for(const n of done){if(['perfect','good'].includes(n.result))combo++;else combo=0;}return{score:run?.score||0,hits:run?.score||0,total:responses.length,combo,results:done.map(n=>['perfect','good'].includes(n.result)?'hit':'miss'),judgmentLabels:done.map(n=>['perfect','good'].includes(n.result)?'on-beat':n.result==='wrong'?'off-beat':'too-late'),offBeat:receiptExtras,progress:run?nowInRun()/run.end:0,finished:!!run&&!start.hidden,event:last?{id:last.at+':'+last.result,label:['perfect','good'].includes(last.result)?'on-beat':last.result==='wrong'?'off-beat':'too-late'}:null};}
};
})();
