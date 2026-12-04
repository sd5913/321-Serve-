(function(){'use strict';
const base=new URL('elements/tutorial/rice-rice-baby/',document.currentScript.src),sessions=new Map();
function cancel(stage){const session=sessions.get(stage);if(session)session.cancel();}
function countdown(stage){
 if(sessions.has(stage))return Promise.resolve(false);
 return new Promise(resolve=>{
  const overlay=document.createElement('section');overlay.className='resume-countdown';overlay.setAttribute('aria-label','Resume countdown');overlay.setAttribute('aria-live','assertive');
  const img=document.createElement('img');overlay.append(img);stage.append(overlay);
  const files=['countdown-3.svg','countdown-2.svg','countdown-1.svg','countdown-go-red.svg'],labels=['3','2','1','GO!'];
  let elapsed=0,last=performance.now(),shown=-1,raf=0,ended=false;
  const finish=value=>{if(ended)return;ended=true;cancelAnimationFrame(raf);overlay.remove();delete stage.dataset.resumeCountdown;sessions.delete(stage);resolve(value);};
  sessions.set(stage,{cancel:()=>finish(false)});
  function tick(now){
   if(!document.hidden)elapsed+=now-last;last=now;
   if(elapsed>=3200){finish(true);return;}
   const index=Math.min(3,Math.floor(elapsed/800));
   if(index!==shown){shown=index;img.src=new URL(files[index],base);img.alt=labels[index];stage.dataset.resumeCountdown=labels[index];window.UISounds?.play(index===3?'go':'count');}
   raf=requestAnimationFrame(tick);
  }
  tick(last);
 });
}
function blocking(event){if(!sessions.size)return;const stage=[...sessions.keys()].find(stage=>stage.contains(event.target)||event.type==='keydown');if(stage){event.preventDefault();event.stopImmediatePropagation();}}
for(const type of['keydown','pointerdown','touchstart','click'])window.addEventListener(type,blocking,{capture:true,passive:false});
addEventListener('pagehide',()=>{for(const stage of sessions.keys())cancel(stage)});
window.SessionFlow={countdown,cancel,isCounting:stage=>sessions.has(stage)};
const css=document.createElement('style');css.textContent=`.resume-countdown{position:absolute;inset:0;z-index:100;background:#00133a88;display:grid;place-items:center;pointer-events:auto;border-radius:inherit}.resume-countdown img{position:static!important;width:40%!important;height:48%!important;object-fit:contain!important}.tutorial-key-prompt{position:absolute;z-index:8;transform:translateX(-50%);pointer-events:none;white-space:nowrap;line-height:1;color:#00133a}.tutorial-key-prompt svg{display:block;height:clamp(8px,.9cqw,13px);width:auto;overflow:visible}.tutorial-key-prompt[hidden]{display:none!important}`;document.head.append(css);
const engine=Number(document.body.dataset.level||1),stage=document.querySelector('.game,#levelScreen'),hint=document.createElement('div');hint.className='tutorial-key-prompt';hint.hidden=true;hint.setAttribute('role','status');stage.append(hint);
function hintState(){
 if(window.HUDConfirm?.isOpen||sessions.has(stage))return null;
 if(engine===1){if(typeof state==='undefined'||state!=='playing'||lessonMode!=='practice')return null;const next=notes.find(n=>!n.result);return{bar:document.getElementById('beatHud'),key:next?.action==='d'?'D':'A',delta:next?next.t-(time()-offset/1000):Infinity};}
 if(engine===2){const t=window.FishTutorial;if(!t?.active||t.phase!=='practice'||!document.getElementById('fishLessonPaused').hidden||!document.getElementById('uiSettingsPanel').hidden)return null;const n=t.notes.find(n=>!n.result);return{bar:document.getElementById('fishLessonDots'),key:({left:'A',right:'D',up:'W'})[n?.direction],delta:n?n.at-t.elapsed:Infinity};}
 if(engine===3){const t=window.SushiTutorial;if(!t?.active||t.phase!=='practice'||t.paused||!document.getElementById('uiSettingsPanel').hidden)return null;const n=t.notes.find(n=>['wait','moving'].includes(n.state));return{bar:document.getElementById('sushiLessonDots'),key:n?.type==='S'?'A':'D',delta:n?(n.hitTime-performance.now())/1000:Infinity};}
 const t=window.RoastTutorial;if(!t?.active||t.phase!=='practice'||t.paused||!document.getElementById('uiSettingsPanel').hidden)return null;const snapshot=window.__roastGame?.getTutorialState(),n=snapshot?.notes.find(n=>!n.result);return{bar:document.getElementById('roastLessonDots'),key:t.lesson===0?'A':'D',delta:n?(window.__roastGame.beatToTime(n.beat)-window.__roastGame.beatToTime(snapshot.beat)):Infinity};
}
function update(){
 requestAnimationFrame(update);
 const touchControls=window.MobileGestures?.usesTouchControls() ?? !matchMedia('(pointer:fine)').matches;
 const data=touchControls?null:hintState();
 if(!data?.bar||data.bar.hidden||!data.key||data.delta>.65){hint.hidden=true;return;}
 const text='PRESS '+data.key;
 if(hint.dataset.text!==text&&window.TutorialType){hint.dataset.text=text;hint.replaceChildren(TutorialType.art(text));hint.setAttribute('aria-label',text);}
 const r=data.bar.getBoundingClientRect(),s=stage.getBoundingClientRect();hint.style.left=(r.left+r.width/2-s.left)+'px';hint.style.top=(r.bottom-s.top+4)+'px';hint.hidden=false;
}
requestAnimationFrame(update);
})();
