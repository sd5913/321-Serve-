(function(){
'use strict';
const el=id=>document.getElementById(id),base='assets/ui/elements/tutorial/rice-rice-baby/';
const screen=el('tutorial'),card=el('tutorialCard'),turn=el('tutorialTurn'),retry=el('tutorialRetry'),button=el('tutorialContinue'),count=el('tutorialCount');
const mobile=el('tutorialMobile'),mobileBase='assets/ui/tutorial/mobile/';
let token=0,frame=0,stage='intro',cleanTimer=()=>{};
function cancel(){token++;cancelAnimationFrame(frame);cleanTimer();}
function panel(next){
 cancel();
 if(state==='playing')soundtrack.stop(time());
 state=next==='count-in'?'count-in':'tutorial';stage=next;
 screen.dataset.stage=next;screen.hidden=false;canvas.inert=true;
 for(const id of ['demoLabel','overlay','levelSelect','emptyLevel','modal','settings','quitDialog','results','judgmentLayer','beatHud','pause','gameInfo','progressTrack'])el(id).hidden=true;
 mobile.hidden=true;card.hidden=true;turn.hidden=true;retry.hidden=true;button.hidden=true;count.hidden=true;
 el('skipTutorial').hidden=next==='count-in'||next==='complete';el('tutorialBack').hidden=next==='count-in';
}
function action(name,label,handler){
 button.dataset.footerAction=name==='watch-demo-button'?'watch-demo':'continue';
 button.querySelector('img').src='assets/ui/elements/tutorial/controls/'+(name==='watch-demo-button'?'watch-demo':'continue')+'.svg';button.querySelector('img').alt=label;
 button.setAttribute('aria-label',label);button.onclick=handler;button.disabled=false;button.hidden=false;button.focus();
}
function mobilePanel(title,label,copy,gestures,sequence=''){
 mobile.innerHTML=`<img class="mobile-lesson-title" src="${mobileBase}title-${title}.svg" alt="${label}"><p class="mobile-lesson-eyebrow">${title==='rice'?'HOW TO PLAY':title==='complete'?'TUTORIAL COMPLETE':'LESSON 0'+(lessonIndex+1)+' / 04'}</p><p class="mobile-lesson-copy">${copy}</p><div class="mobile-gesture-row">${gestures.map(([icon,text])=>'<div class="mobile-gesture"><img src="'+mobileBase+icon+'.svg" alt=""><span>'+text+'</span></div>').join('')}</div>${sequence?'<p class="mobile-lesson-sequence">'+sequence+'</p>':''}`;
 mobile.hidden=false;
}
el('tutorialBack').onclick=()=>{cancel();goHome();document.getElementById('start').click();};
function intro(){
 panel('intro');
 mobilePanel('rice','Rice Rice Baby','Shape the rice. Send it away on the cue.<br>Watch each pattern, then try it yourself.',[['tap','TAP TO SHAPE'],['swipe-down','SWIPE DOWN TO SEND']]);
 el('status').textContent='Learn four patterns. Watch first, then try.';
 action('continue-button','Continue to the first lesson',()=>start());
}
function explain(index){
 panel('explain');lessonIndex=index;
 const content=[
  ['regular','Regular rice','Wait for the rice to land.<br>Tap to shape, then swipe down on the next cue.','TAP → SWIPE DOWN'],
  ['triple','Triple rice','Red light and smoke: three portions!<br>Tap three times, then swipe down on the cue.','TAP → TAP → TAP → SWIPE DOWN'],
  ['bouncing','Bouncing rice','Listen to the bounces. Wait for the rice to settle.<br>Then tap and swipe down on the sound cues.','TAP → SWIPE DOWN'],
  ['sponge','Watch the sponge','Listen for the squeeze and splat.<br>Swipe down on the cue. Do not tap the sponge.','SWIPE DOWN ONLY']
 ][index];
 mobilePanel(content[0],content[1],content[2],index===3?[['swipe-down','SEND THE SPONGE']]:[['tap','SHAPE'],['swipe-down','SEND AWAY']],content[3]);
 el('status').textContent='LESSON '+(index+1)+'/4 · '+lessons[index].title;
 action('watch-demo-button','Watch demonstration',async()=>{
  const current=token;button.disabled=true;
  if(!await prepareAudio()){if(current===token)button.disabled=false;return;}
  if(current!==token)return;
  studio.stopTimeline();beginRound('demo',index);
 });
}
// Count only visible time; a backgrounded tab must not skip the turn cue or count-in.
function timed(duration,paint,done){
 const current=token;let elapsed=0,last=performance.now();paint(0);
 const resetVisibleClock=()=>{last=performance.now();};
 document.addEventListener('visibilitychange',resetVisibleClock);
 cleanTimer=()=>document.removeEventListener('visibilitychange',resetVisibleClock);
 function tick(now){
  if(current!==token)return;
  if(!document.hidden && el('settings').hidden)elapsed+=now-last;
  last=now;
  if(elapsed>=duration){cleanTimer();done();return;}
  paint(elapsed);frame=requestAnimationFrame(tick);
 }
 frame=requestAnimationFrame(tick);
}
function yourTurn(index,again=false){
 panel('turn');turn.hidden=false;retry.hidden=!again;
 el('status').textContent=again?'Try again. Follow the sound cues.':'Now it’s your turn!';
 timed(1400,()=>{},async()=>{
  const current=token;
  if(await prepareAudio()){if(current===token)beginRound('practice',index);}
  else if(current===token)action('continue-button','Start practice',()=>yourTurn(index,again));
 });
}
function complete(){
 panel('complete');mobilePanel('complete','Ready to serve!','All four patterns complete!<br>Listen closely. The full level is next.',[]);
 el('status').textContent='Tutorial complete. Ready to serve!';
 action('continue-button','Continue to the full level',()=>start('level'));
}
function countIn(){
 panel('count-in');soundtrack.stop(0);count.hidden=false;
 const images=[base+'countdown-3.svg',base+'countdown-2.svg',base+'countdown-1.svg',base+'countdown-go-red.svg'];
 let shown=-1;
 timed(3200,elapsed=>{
  const index=Math.min(3,Math.floor(elapsed/800));if(index===shown)return;shown=index;
  count.src=images[index]+'?v=rice-ui-2';count.alt=['3','2','1','GO!'][index];screen.dataset.count=count.alt;el('status').textContent=count.alt;
  UISounds.play(index===3?'go':'count');
 },async()=>{
  const current=token;
  if(await prepareAudio()){if(current===token)beginRound('level');}
  else if(current===token)complete();
 });
}
window.tutorialFlow={intro,explain,turn:yourTurn,complete,countIn,cancel,get stage(){return stage;}};
})();
