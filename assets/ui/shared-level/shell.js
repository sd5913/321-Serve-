(function(){
'use strict';
const level=Number(document.body.dataset.level),direct=document.body.dataset.standalone==='true',frame=document.getElementById(direct?'nativeLayer':'nativeGame'),stage=document.getElementById('levelScreen');
if(direct){Object.defineProperties(frame,{contentWindow:{value:window},contentDocument:{value:document}});window.LevelUIHost=window;}
const ui=new URL('../elements/',document.currentScript.src),asset=p=>new URL(p,ui).href+(p.startsWith('titles/')?'?v=layout-review-1':'');
const bridgeBase=new URL('.',document.currentScript.src);
const countFiles=['countdown-3.svg','countdown-2.svg','countdown-1.svg','countdown-go-red.svg'].map(name=>asset('tutorial/rice-rice-baby/'+name));
const colors=level===2?['#357CFF','#72a5ff','#4c88e8']:level===4?['#FDE880','#fff1a8','#f2cc4d']:['#FF786E','#ff9b91','#e86b61'];
stage.style.cssText=`--accent:${colors[0]};--result-light:${colors[1]};--result-dark:${colors[2]}`;
const image=(path,alt,cls='')=>`<img class="${cls}" src="${asset(path)}" alt="${alt}">`;
const button=(id,path,alt,cls='')=>`<button id="${id}" class="image-button ${cls}" type="button" aria-label="${alt}">${image(path,alt)}</button>`;
const layer=document.createElement('div');layer.className='ui-layer';
layer.innerHTML=`<div id="uiHud" hidden><span id="uiScore" class="ui-score">000000</span>${button('uiPause','buttons/pause.svg','Pause','ui-pause')}<img id="uiJudgment" class="ui-judgment" alt="" hidden><div class="ui-beat-hud" id="uiBeatHud" role="img" aria-label="Four-input judgment group">${'<i class="ui-dot"></i>'.repeat(4)}</div><span id="uiCombo" class="ui-combo">0 COMBO</span><div id="uiDirections" class="ui-directions" ${level===2?'':'hidden'}><button data-direction="left" aria-label="Jump left">←</button><button data-direction="up" aria-label="Jump up">↑</button><button data-direction="right" aria-label="Jump right">→</button></div><div class="ui-progress"><i id="uiProgress"></i></div></div>
<section id="uiIntro" class="ui-cover ui-intro ui-count-in" aria-label="Countdown" tabindex="0"><div class="tutorial-theme-bg" data-tutorial-theme="${level}" aria-hidden="true"><i class="block-left"></i><i class="block-right"></i><i class="block-bottom"></i><i class="block-top"></i></div><img id="uiCount" class="ui-count-art" alt="" hidden><p id="uiEntryMessage" class="ui-entry-message" role="status">Loading…</p>${button('uiBack','tutorial/controls/back.svg','Back to levels','ui-back')}</section>
<section id="uiPaused" class="ui-cover" hidden><div class="ui-panel" role="dialog" aria-modal="true" aria-label="Paused">${image('titles/paused.svg','PAUSED','ui-panel-title')}${button('uiResume','buttons/unified/resume.svg','Resume','ui-resume')}${button('uiRestart','buttons/unified/restart.svg','Restart','ui-restart')}${button('uiHome','buttons/unified/home-pause.svg','Home','ui-home')}<button id="uiSettings" class="ui-settings-link">${image('buttons/unified/settings-pause.svg','SETTINGS')}</button></div></section>
<section id="uiSettingsPanel" class="ui-cover" hidden><div class="ui-panel" role="dialog" aria-modal="true" aria-label="Settings">${image('titles/settings.svg','SETTINGS','ui-panel-title')}<div class="settings-sections"><label class="volume-row"><span class="setting-label-slot">${image('settings/label-music.svg','MUSIC')}</span><input id="musicVolume" aria-label="Music volume" type="range" min="0" max="100" value="100"></label><label class="volume-row"><span class="setting-label-slot">${image('settings/label-sfx.svg','SFX')}</span><input id="sfxVolume" aria-label="Sound effect volume" type="range" min="0" max="100" value="100"></label><label class="offset-row">${image('settings/label-input-offset.svg','INPUT OFFSET','setting-label')}<output id="offsetLabel" data-settings-type>0 ms</output><input id="offset" aria-label="Input timing compensation" type="range" min="-200" max="200" step="10" value="0"></label><label class="motion-row"><input id="motion" type="checkbox">${image('settings/label-reduced-motion.svg','REDUCED MOTION','setting-label')}</label></div>${button('uiSettingsBack','buttons/unified/back.svg','Back','ui-settings-back')}</div></section>
<section id="uiQuit" class="ui-cover ui-quit" hidden><div class="ui-panel" role="dialog" aria-modal="true" aria-label="Quit game?">${image('titles/quit-game.svg','QUIT GAME?','ui-panel-title')}${image('labels/progress-will-be-lost.svg','Your progress will be lost.','ui-quit-message')}${button('uiCancelQuit','buttons/unified/cancel.svg','Cancel','ui-resume')}${button('uiConfirmQuit','buttons/unified/quit.svg','Quit','ui-home')}</div></section>
<section id="uiResults" class="ui-cover ui-results" aria-label="Results" hidden>${image('branding/logo-321-serve.svg','321 Serve!','ui-result-logo')}${image('titles/nice-cuts.svg','NICE CUTS!','ui-result-title')}<img id="uiAccuracy" class="ui-accuracy" alt="0%">${image('result/label-on-beat.svg','ON BEAT','ui-result-tag')}${image('decorations/celebration-left.svg','','ui-celebration left')}${image('decorations/celebration-right.svg','','ui-celebration right')}<p id="uiResultStats" class="ui-result-stats"></p>${button('uiResultRetry','buttons/unified/retry.svg','Retry','ui-result-retry')}${button('uiResultHome','buttons/unified/home-result.svg','Home','ui-result-home')}</section><span id="uiAnnounce" class="ui-sr-only" role="status"></span>`;
stage.append(layer);if(window.SettingsType)window.SettingsType.bind(document.getElementById('offsetLabel'));  
const $=id=>document.getElementById(id),dots=[...layer.querySelectorAll('.ui-dot')];
$('uiPause').dataset.uiSound='manual';
$('uiHome').dataset.uiSound='pause';
for(const id of ['uiBack','uiConfirmQuit','uiResultHome']){$(id).dataset.uiSound='pause';$(id).setAttribute('data-ui-carry','');}
let adapter,paused=false,muted=false,started=false,lastEvent='',feedbackUntil=0,finished=false,entryBusy=false,entryVersion=0;
function applySettings(values){if(!values)return;stage.dataset.reducedMotion=String(values.motion);adapter?.settings?.(values);$('offsetLabel').textContent=values.offset+' ms';for(const id of ['musicVolume','sfxVolume','offset']){const input=$(id);input.style.setProperty('--fill',((Number(input.value)-Number(input.min))/(Number(input.max)-Number(input.min))*100)+'%');}}
window.ServeSettings?.subscribe(applySettings);
for(const [id,key]of Object.entries({musicVolume:'music',sfxVolume:'sfx',offset:'offset',motion:'motion'}))$(id).addEventListener(key==='motion'?'change':'input',()=>{window.ServeSettings?.set(key,key==='motion'?$(id).checked:$(id).value);applySettings(window.ServeSettings?.get());});
stage.dataset.entryState='loading';frame.inert=true;
const countReady=Promise.all(countFiles.map(src=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('Count-in image could not load'));img.src=src;if(img.complete&&img.naturalWidth)resolve(img);})));
// Attach a rejection handler immediately; display failures when initialization reaches count-in.
countReady.catch(()=>{});
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function deadline(promise,ms){let timer;return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Loading timed out')),ms);})]).finally(()=>clearTimeout(timer));}
function home(){location.assign(new URL('../../../index.html?v=level-order-final-20261203#level-'+([4,1,2,3][level-1]),bridgeBase));}
function backToLevels(){location.assign(new URL('../../../index.html?v=level-order-final-20261203#level-'+([4,1,2,3][level-1]),bridgeBase));}
function hideModals(){for(const id of ['uiPaused','uiSettingsPanel','uiQuit'])$(id).hidden=true;}
function feedback(label){if(!started||paused||finished)return;const el=$('uiJudgment');el.dataset.label=label;el.src=asset('feedback/'+label+'.svg');el.alt=label.replaceAll('-',' ').toUpperCase();el.hidden=false;feedbackUntil=performance.now()+700;$('uiAnnounce').textContent=el.alt;}
window.LevelUI={feedback};
function entryMessage(state,text){stage.dataset.entryState=state;$('uiEntryMessage').textContent=text;$('uiEntryMessage').hidden=!text;}
async function begin(){
 if(!adapter||!adapter.ready()||entryBusy)return;
 entryBusy=true;const version=++entryVersion;started=false;frame.inert=true;adapter.stop();hideModals();paused=false;finished=false;lastEvent='';feedbackUntil=0;$('uiJudgment').hidden=true;$('uiResults').hidden=true;$('uiHud').hidden=true;$('uiIntro').hidden=false;dots.forEach(d=>d.removeAttribute('data-result'));
 const preparingAudio=adapter.prepare();preparingAudio.catch(()=>{});
 entryMessage('loading-countdown','Loading countdown…');
 try{await deadline(countReady,15000);}catch{entryBusy=false;entryMessage('error','Countdown could not load. Tap to retry.');return;}
 $('uiCount').src=countFiles[0];$('uiCount').alt='3';$('uiCount').hidden=false;
 const isGrill=level===4;
 try{
  if(isGrill)$('uiCount').hidden=true;
  entryMessage('preparing-audio',isGrill?'Loading game audio…':'');
  await deadline(preparingAudio,isGrill?12000:700);
 }catch{
  entryBusy=false;
  if(isGrill)entryMessage('error','Game audio could not load. Tap to reload.');
  else entryMessage('awaiting-audio','Tap anywhere to enable sound');
  return;
 }
 if(version!==entryVersion)return;
 $('uiCount').hidden=false;
 entryMessage('countdown','');UISounds.play('count');
 for(let i=0;i<countFiles.length;i++){
  $('uiCount').src=countFiles[i];$('uiCount').alt=['3','2','1','GO!'][i];$('uiCount').dataset.step=String(i);$('uiCount').classList.toggle('is-number',i<3);$('uiAnnounce').textContent=$('uiCount').alt;
  if(i)UISounds.play(i===3?'go':'count');
  await delay(800);if(version!==entryVersion)return;
 }
 if(stage.dataset.countdownOnly==='true'){adapter.stop();$('uiCount').hidden=true;entryMessage('preview-complete','');entryBusy=false;return;}
 try{if(isGrill)$('uiCount').hidden=true;entryMessage('starting',isGrill?'Loading game audio…':'');await adapter.start();if(version!==entryVersion)return;started=true;frame.inert=false;$('uiIntro').hidden=true;$('uiHud').hidden=false;entryMessage('playing','');frame.contentWindow.focus();}
 catch{if(isGrill)entryMessage('error','Game audio could not load. Tap to reload.');else entryMessage('awaiting-audio','Tap anywhere to enable sound');}
 finally{entryBusy=false;}
}
async function pause(){
 if(!started||finished||paused)return;
 UISounds.play('pause');paused=true;frame.inert=true;
 $('uiJudgment').hidden=true;$('uiPaused').hidden=false;$('uiResume').focus();
 try{await adapter.pause();}catch(error){console.warn('Could not suspend game audio',error);}
}
async function resume(){if(!paused||SessionFlow.isCounting(stage))return;hideModals();if(!await SessionFlow.countdown(stage))return;try{await adapter.resume();paused=false;frame.inert=false;frame.contentWindow.focus();}catch{$('uiPaused').hidden=false;$('uiAnnounce').textContent='Tap Resume to enable audio.';}}
function sound(){muted=!muted;adapter?.mute(muted);$('uiSound').textContent=muted?'SOUND OFF':'SOUND ON';$('uiSound').setAttribute('aria-pressed',String(muted));UISounds.toggle();}
function result(s){finished=true;$('uiHud').hidden=true;$('uiResults').hidden=false;hideModals();const accuracy=window.ReceiptResults.calculate({hits:s.hits,total:s.total,extra:s.offBeat||0}).accuracy;$('uiAccuracy').src=asset('result/percentages/'+String(accuracy).padStart(3,'0')+'.svg');$('uiAccuracy').alt=accuracy+'%';$('uiResultStats').textContent=`ON BEAT ${s.hits} / ${s.total} · SCORE ${s.score}`;window.ReceiptResults?.show($('uiResults'),{level,hits:s.hits,total:s.total,extra:s.offBeat||0,labels:s.judgmentLabels||s.results.map(x=>x==='hit'?'on-beat':'too-late')});$('uiResultRetry').focus({preventScroll:true});}
function tick(){if(adapter&&started&&!paused&&!finished){const s=adapter.snapshot();$('uiScore').textContent=String(s.score).padStart(6,'0');const comboText=s.combo+' COMBO';if($('uiCombo').dataset.comboValue!==comboText){$('uiCombo').dataset.comboValue=comboText;$('uiCombo').textContent=comboText;}$('uiProgress').style.width=(Math.max(0,Math.min(1,s.progress))*100)+'%';const entries=s.results||[],page=Math.floor(Math.max(0,entries.length-1)/4);dots.forEach((dot,i)=>{const r=entries[page*4+i];if(r)dot.dataset.result=r==='hit'?'hit':'miss';else dot.removeAttribute('data-result');});$('uiBeatHud').setAttribute('aria-label',`Four-input judgment group: ${entries.slice(page*4).join(', ')||'pending'}`);if(s.event&&s.event.id!==lastEvent){lastEvent=s.event.id;feedback(s.event.label);}if(performance.now()>feedbackUntil)$('uiJudgment').hidden=true;if(s.finished)result(s);}requestAnimationFrame(tick);}
window.addEventListener('keydown',e=>{if(window.HUDConfirm?.isOpen||window.SushiTutorial?.active||window.RoastTutorial?.active)return;const gameKey=['KeyA','KeyD','KeyW','ArrowLeft','ArrowRight'].includes(e.code);if(e.code==='Escape'){e.preventDefault();if(direct)e.stopImmediatePropagation();paused?resume():pause();return;}if(direct){if(gameKey&&(!started||paused||finished)){e.preventDefault();e.stopImmediatePropagation();}return;}if(started&&!paused&&!finished&&!e.repeat&&gameKey&&!e.target.closest('button')){(frame.contentDocument.activeElement||frame.contentDocument.body).dispatchEvent(new frame.contentWindow.KeyboardEvent('keydown',{key:e.key,code:e.code,bubbles:true,cancelable:true}));e.preventDefault();}},direct);
for(const id of ['uiRestart','uiResultRetry'])$(id).onclick=begin;
$('uiIntro').addEventListener('click',e=>{if(e.target.closest('button'))return;if(['error','loading-retry'].includes(stage.dataset.entryState)){location.reload();return;}if(stage.dataset.entryState==='awaiting-audio')begin();});
$('uiIntro').addEventListener('keydown',e=>{if(['Enter','Space'].includes(e.code)&&stage.dataset.entryState==='awaiting-audio'){e.preventDefault();begin();}});
$('uiPause').onclick=pause;$('uiResume').onclick=resume;$('uiBack').onclick=backToLevels;$('uiResultHome').onclick=home;
$('uiHome').onclick=()=>{$('uiPaused').hidden=true;$('uiQuit').hidden=false;$('uiCancelQuit').focus();};$('uiCancelQuit').onclick=()=>{$('uiQuit').hidden=true;$('uiPaused').hidden=false;$('uiResume').focus();};$('uiConfirmQuit').onclick=home;
$('uiSettings').onclick=()=>{$('uiPaused').hidden=true;$('uiSettingsPanel').hidden=false;$('musicVolume').focus();};$('uiSettingsBack').onclick=()=>{$('uiSettingsPanel').hidden=true;$('uiPaused').hidden=false;$('uiSettings').focus();};$('uiSound').onclick=sound;
$('uiFull').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else stage.requestFullscreen?.();};
layer.querySelectorAll('[data-direction]').forEach(b=>b.onpointerdown=e=>{e.preventDefault();if(started&&!paused&&!finished)adapter.input(b.dataset.direction);});
function connectNative(){
 let doc;try{doc=frame.contentDocument;}catch{return;}
 if(!doc||(!direct&&!doc.URL.includes('index.game.html'))||doc.__sharedUIAttached)return;
 // Native execution can be ready while unrelated images still hold the window load event open.
 if(direct&&frame.dataset.runtime==='error'){entryMessage('error','The game could not load. Tap to retry.');clearInterval(nativePoll);return;}
 const engineReady=level===2?!!frame.contentWindow.FishRhythm&&doc.getElementById('start')?.disabled===false:level===4?!!frame.contentWindow.__roastGame&&(frame.contentWindow.__roastGame.state.assetsReady||!!frame.contentWindow.__roastGame.state.assetError):direct?frame.dataset.runtime==='ready':!!doc.getElementById('wrap')?.style.transform;
 if(!engineReady)return;
 doc.__sharedUIAttached=true;
 clearInterval(nativePoll);
 const waitReady=()=>{adapter=frame.contentWindow.LevelUIAdapter;if(!adapter){entryMessage('error','The game could not load. Tap to retry.');return;}if(adapter.error?.()){entryMessage('error','Artwork could not load. Tap to retry.');return;}if(adapter.ready()){adapter.settings?.(window.ServeSettings?.get());adapter.mute(muted);adapter.prepare().catch(()=>{});if(level===2&&frame.contentWindow.FishTutorial){$('uiIntro').hidden=true;frame.contentWindow.FishTutorial.present(begin);}else if(level===3&&frame.contentWindow.SushiTutorial){$('uiIntro').hidden=true;frame.contentWindow.SushiTutorial.present(begin);}else if(level===4&&frame.contentWindow.RoastTutorial){$('uiIntro').hidden=true;frame.contentWindow.RoastTutorial.present(begin);}else begin();return;}setTimeout(waitReady,100);};
 if(frame.contentWindow.LevelUIAdapter){waitReady();return;}
 const script=doc.createElement('script');script.src=new URL(level===2?'fish-adapter.js?v=unified-results-20261203':level===4?'roast-adapter.js?v=audio-loading-recovery':'sushi-adapter.js?v=approved-local-20261201-3',bridgeBase).href;script.onload=waitReady;script.onerror=()=>entryMessage('error','The game could not load. Tap to retry.');doc.body.append(script);
}
// Unlock as part of existing navigation/Continue gestures, before asynchronous asset work.
function tryPrepareEarly(event){
 const status=stage.dataset.entryState;
 if(!adapter||!adapter.ready()||paused||finished||!['loading','loading-countdown','awaiting-audio','tutorial-intro','tutorial-explain','tutorial-turn','tutorial-complete'].includes(status))return;
 if(event?.target?.closest('#uiPaused,#uiSettingsPanel,#uiQuit,.fish-tutorial-paused,.roast-tutorial-paused'))return;
 adapter.prepare().catch(()=>{});
}
for(const type of ['pointerdown','touchend','keydown'])document.addEventListener(type,tryPrepareEarly,{capture:true,passive:true});
frame.addEventListener('load',connectNative);
// Check actual engine readiness rather than requiring the entire child page to finish loading.
const nativePoll=setInterval(connectNative,100);
setTimeout(()=>{if(['loading','loading-countdown'].includes(stage.dataset.entryState))entryMessage('loading-retry','Still loading. Tap to retry.');},20000);
connectNative();
requestAnimationFrame(tick);
})();
