(function(){
'use strict';
const el=id=>document.getElementById(id),menu=el('levelSelect'),empty=el('emptyLevel'),carousel=el('levelCarousel');
const base='assets/ui/level-select/';
const levels=[{"name":"Catch Me If You Can","color":"#357CFF"},{"name":"Sashimi Shimmy","color":"#FF786E"},{"name":"Grill Me Maybe","color":"#FDE880"},{"name":"Rice Rice Baby","color":"#87DCB0"}];
const cards=Array.from(menu.querySelectorAll('.level-card')),dots=Array.from(menu.querySelectorAll('[data-level-dot]'));
let selected=0,drag=null,suppressClickUntil=0;
let switching=false,pending=null,selectionVersion=0;
function renderDots(index){dots.forEach((dot,i)=>{dot.setAttribute('aria-pressed',String(i===index));dot.setAttribute('fill',i===index?'#00133a':'#fcebd1');dot.setAttribute('r',i===index?'10':'7');});}
function render(){
 cards.forEach((card,i)=>{const active=i===selected;card.toggleAttribute('hidden',!active);card.style.opacity=active?'1':'0';card.style.transform='';card.tabIndex=active?0:-1;card.setAttribute('aria-pressed',String(active));});
 renderDots(selected);
 const title=el('selectedLevelTitle');title.src=base+`title-${selected+1}.svg?v=level-order-final-20261203`;title.alt=levels[selected].name;
 el('clipFace').setAttribute('fill',levels[selected].color);
 menu.dataset.level=String(selected+1);menu.setAttribute('aria-label','Select a level: '+levels[selected].name);el('previousLevel').disabled=selected===0;el('nextLevel').disabled=selected===3;el('previousLevel').style.opacity=selected===0?'.35':'1';el('nextLevel').style.opacity=selected===3?'.35':'1';el('playLevel').setAttribute('aria-label','Start '+levels[selected].name);
}
async function select(index,audible=true){
 index=Math.max(0,Math.min(3,index));if(switching){pending={index,audible};return;}if(index===selected)return;
 if(audible)UISounds.play('switch');
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){selected=index;render();return;}
 const version=++selectionVersion;
 switching=true;renderDots(index);el('playLevel').disabled=true;
 const direction=index>selected?1:-1,old=cards[selected],next=cards[index];
 next.removeAttribute('hidden');next.style.opacity='1';next.style.visibility='hidden';next.style.zIndex='2';old.style.zIndex='3';
 const out=old.animate([{transform:'translate(0,0) rotate(0deg)',opacity:1},{transform:`translate(${-direction*90}px,35px) rotate(${-direction*2}deg)`,opacity:1,offset:.22},{transform:`translate(${-direction*1500}px,280px) rotate(${-direction*12}deg)`,opacity:0}],{duration:470,easing:'cubic-bezier(.4,0,.8,.4)',fill:'forwards'});
 await new Promise(resolve=>setTimeout(resolve,240));if(version!==selectionVersion)return;next.style.visibility='';el('clipFace').setAttribute('fill',levels[index].color);
 await next.animate([{transform:`translate(${direction*1500}px,230px) rotate(${direction*7}deg)`},{transform:`translate(${-direction*12}px,-12px) rotate(${-direction*.3}deg)`,offset:.78},{transform:`translate(${direction*4}px,4px) rotate(${direction*.12}deg)`,offset:.9},{transform:'translate(0,0) rotate(0deg)'}],{duration:650,easing:'cubic-bezier(.15,.8,.25,1)',fill:'forwards'}).finished.catch(()=>{});
 if(version!==selectionVersion)return;
 await out.finished.catch(()=>{});if(version!==selectionVersion)return;[old,next].forEach(c=>c.getAnimations().forEach(a=>a.cancel()));selected=index;render();el('orderClip').animate([{transform:'translateY(0)'},{transform:'translateY(2px)'},{transform:'translateY(0)'}],{duration:150});switching=false;el('playLevel').disabled=false;
 if(pending!==null){const next=pending;pending=null;select(next.index,next.audible);}
}
function resetSelection(index){
 selectionVersion++;switching=false;pending=null;drag=null;
 cards.forEach(c=>{c.getAnimations().forEach(a=>a.cancel());c.style.visibility='';c.style.zIndex='';});
 selected=Math.max(0,Math.min(3,Number.isInteger(index)?index:0));el('playLevel').disabled=false;render();
}
function showLevels(index=0){
 if(!['ready','level-select','empty-level'].includes(state))return;
 resetSelection(index);goHome();state='level-select';el('overlay').hidden=true;empty.hidden=true;menu.hidden=false;canvas.inert=true;
 el('status').textContent='Choose a level. Swipe left or right.';cards.forEach(c=>c.style.transition='none');render();requestAnimationFrame(()=>cards.forEach(c=>c.style.transition=''));el('playLevel').focus();
}
function home(){resetSelection(0);menu.hidden=true;empty.hidden=true;goHome();}
function play(){
 if(state!=='level-select'||!el('settings').hidden||switching)return;
 UISounds.play('start',{carry:selected!==3});
 if(selected===0){window.location.assign(new URL('assets/fish-beat-kitchen/index.html?v=level-order-final-20261203',document.baseURI).href);return;}
 if(selected===1){window.location.assign(new URL('assets/sushi-making/index.html?v=level-order-final-20261203',document.baseURI).href);return;}
 if(selected===2){window.location.assign(new URL('level04/index.html?v=level-order-final-20261203',document.baseURI).href);return;}
 menu.hidden=true;
 if(selected===3){state='ready';showTutorial();return;}
 state='empty-level';empty.hidden=false;empty.setAttribute('aria-label',levels[selected].name);canvas.inert=true;el('status').textContent=levels[selected].name;el('emptyBack').focus();
}
window.ServeSelectLevel=index=>showLevels(index);
el('start').onclick=showLevels;el('playLevel').onclick=play;el('levelBack').onclick=home;el('emptyBack').onclick=showLevels;
el('levelSettings').onclick=openSettings;
const oldSettingsBack=el('settingsBack').onclick;el('settingsBack').onclick=()=>{oldSettingsBack();if(state==='level-select')el('levelSettings').focus();};
el('previousLevel').onclick=()=>select(selected-1);el('nextLevel').onclick=()=>select(selected+1);
cards.forEach((card,i)=>card.onclick=()=>{if(performance.now()>=suppressClickUntil)select(i);});
dots.forEach((dot,i)=>dot.onclick=()=>select(i));
document.addEventListener('keydown',e=>{
 if((e.code==='Enter'||e.code==='Space')&&state==='level-select'&&e.target.closest('[role=button]')){e.preventDefault();e.target.closest('[role=button]').dispatchEvent(new MouseEvent('click'));return;}
 if(e.target.matches('input')||!el('settings').hidden)return;
 if(state==='ready'&&['KeyA','KeyD','Space'].includes(e.code)&&!e.repeat&&!(e.code==='Space'&&e.target.closest('button,[role=button]'))){e.preventDefault();e.stopImmediatePropagation();showLevels();return;}
 if(state==='level-select'){
  if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();e.stopImmediatePropagation();select(selected+(e.code==='ArrowRight'?1:-1));}
  else if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();UISounds.play('pause');home();}
  else if(['Enter','Space'].includes(e.code)&&!e.target.closest('button,[role=button]')){e.preventDefault();e.stopImmediatePropagation();play();}
 }else if(state==='empty-level'&&e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();UISounds.play('pause');showLevels();}
},true);
carousel.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('#previousLevel,#nextLevel,#playLevel,#levelBack,#levelSettings'))return;drag={x:e.clientX,id:e.pointerId,moved:false};});
carousel.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;if(Math.abs(e.clientX-drag.x)>8){drag.moved=true;carousel.setPointerCapture(e.pointerId);}});
function endDrag(e){if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,moved=drag.moved;drag=null;if(moved){suppressClickUntil=performance.now()+300;select(selected+(Math.abs(dx)>carousel.clientWidth*.045?(dx<0?1:-1):0));}}
window.addEventListener('pointerup',endDrag);carousel.addEventListener('pointercancel',()=>{drag=null;});
let returnObserver;
function restoreReturnedLevel(){
 const autoStart=location.hash.startsWith('#start-level-');
 const match=location.hash.match(/^#(?:start-)?level-([1-4])$/);if(!match)return;
 const startButton=el('start');
 if(startButton.disabled){
  if(!returnObserver){returnObserver=new MutationObserver(()=>{if(!startButton.disabled){returnObserver.disconnect();returnObserver=null;restoreReturnedLevel();}});returnObserver.observe(startButton,{attributes:true,attributeFilter:['disabled']});}
  return;
 }
 const index=Number(match[1])-1;
 if(!['ready','level-select','empty-level'].includes(state))goHome();
 showLevels(index);
 history.replaceState(history.state,'',location.pathname+location.search);
 if(autoStart)play();
}
addEventListener('hashchange',restoreReturnedLevel);
addEventListener('pageshow',restoreReturnedLevel);
restoreReturnedLevel();
render();
})();

