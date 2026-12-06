(function(){
'use strict';
// Maps gestures to existing actions; scoring and musical time remain in each engine.
function bind(surface,{active,onTap,onSwipeUp,onSwipeDown}){
 let pointer=null;
 const reset=()=>{pointer=null;};
 const finish=event=>{if(!pointer||event.pointerId!==pointer.id)return;const p=pointer;reset();if(!active()||p.fired||p.cancelled)return;const dx=event.clientX-p.x,dy=event.clientY-p.y;if(Math.hypot(dx,dy)<p.threshold)onTap?.(p.x,p.y);};
 surface.addEventListener('pointerdown',event=>{
  if(event.pointerType!=='touch'||!active()||event.button!==0||event.target.closest('button,a,input'))return;
  if(pointer||event.isPrimary===false){if(pointer)pointer.cancelled=true;return;}
  event.preventDefault();
  pointer={id:event.pointerId,x:event.clientX,y:event.clientY,threshold:Math.max(24,surface.getBoundingClientRect().height*.07),fired:false,cancelled:false};
  surface.setPointerCapture?.(event.pointerId);
 });
 surface.addEventListener('pointermove',event=>{
  if(!pointer||event.pointerId!==pointer.id||pointer.fired||pointer.cancelled||!active())return;
  event.preventDefault();const dx=event.clientX-pointer.x,dy=event.clientY-pointer.y;
  if(Math.abs(dx)>pointer.threshold&&Math.abs(dx)>Math.abs(dy)){pointer.cancelled=true;return;}
  if(Math.abs(dy)>=pointer.threshold&&Math.abs(dy)>Math.abs(dx)){
   pointer.fired=true;if(dy<0)onSwipeUp?.();else onSwipeDown?.();
  }
 });
 surface.addEventListener('pointerup',finish);surface.addEventListener('pointercancel',reset);surface.addEventListener('lostpointercapture',reset);
 window.addEventListener('blur',reset);document.addEventListener('visibilitychange',reset);
 return reset;
}
const isIOSApp=()=>window.Capacitor?.getPlatform?.()==='ios';
if(isIOSApp() && /\biPhone\b/.test(navigator.userAgent)) {
 document.documentElement.setAttribute('data-iphone-app','');
}
const usesTouchControls=()=>isIOSApp()||!matchMedia('(pointer:fine)').matches;
const gameplayKeys=new Set(['KeyA','KeyD','KeyW','ArrowLeft','ArrowRight','Space','Enter','Escape']);
// Keep native control activation and text editing available on connected keyboards.
window.addEventListener('keydown',event=>{
 if(!isIOSApp()||!gameplayKeys.has(event.code))return;
 if(event.target.closest?.('input,textarea,select,[contenteditable]'))return;
 if(['Enter','Space'].includes(event.code)&&event.target.closest?.('button,a'))return;
 event.preventDefault();
 event.stopImmediatePropagation();
},true);
window.MobileGestures={bind,isIOSApp,usesTouchControls};
})();
