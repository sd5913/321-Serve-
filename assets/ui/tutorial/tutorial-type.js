(function(){'use strict';
const ns='http://www.w3.org/2000/svg',ink='#00133a';
const extra={'?':['M0 14L14 0H68L82 14V42L54 65V74H28V54L54 34V24H28V34H0ZM28 82H54V100H28Z',82],'.':['M0 80H18V100H0Z',18],',':['M0 80H18V100L5 114H0L7 100H0Z',18],'/':['M0 100L58 0H78L20 100Z',78],':':['M0 20H18V40H0ZM0 75H18V95H0Z',18],"'":['M0 0H18V27L7 40H0L6 25H0Z',18],'Q':['M14 0H68L82 14V82L68 96H54L64 100H35L30 96H14L0 82V14ZM30 24V72H52V24Z',86],'J':['M30 0H82V85L67 100H14L0 85V65H30V76H52V24H30Z',82],'Z':['M0 0H82V25L34 76H82V100H0V75L48 24H0Z',82],'→':['M0 40H58L38 20L55 3L100 50L55 97L38 80L58 60H0Z',100],'←':['M100 40H42L62 20L45 3L0 50L45 97L62 80L42 60H100Z',100]};
// Compare facing ink edges on shared scanlines instead of applying one gap to every letter.
const measure=document.createElement('canvas').getContext('2d'),profiles=new Map();
function profile(ch){
 if(profiles.has(ch))return profiles.get(ch);
 const doc=new DOMParser().parseFromString(SettingsType.svg(ch),'image/svg+xml');
 const paths=extra[ch]?[new Path2D(extra[ch][0])]:[...doc.querySelectorAll('path')].map(p=>new Path2D(p.getAttribute('d')));
 const width=extra[ch]?.[1]||Number(doc.documentElement.getAttribute('viewBox').split(' ')[2])-57;
 const rows=[];
 for(let y=2;y<100;y+=4){let left=Infinity,right=-Infinity;
  for(let x=0;x<=width;x+=.5)if(paths.some(p=>measure.isPointInPath(p,x,y,'evenodd'))){left=Math.min(left,x);right=x;}
  rows.push({left,right});
 }
 const result={width:ch==='!'?28:width,rows};profiles.set(ch,result);return result;
}
function smallKern(left,right){
 if(!left||!right)return 0;
 const a=profile(left),b=profile(right);let gap=Infinity;
 for(let i=0;i<a.rows.length;i++)if(Number.isFinite(a.rows[i].right)&&Number.isFinite(b.rows[i].left))gap=Math.min(gap,a.width+9+b.rows[i].left-a.rows[i].right);
 return Number.isFinite(gap)?Math.max(-22,Math.min(6,10-gap)):0;
}
function art(text,title=false){text=text.toUpperCase().replace(/[‘’]/g,"'");const svg=document.createElementNS(ns,'svg'),g=document.createElementNS(ns,'g');g.setAttribute('transform','skewX(-13)');g.setAttribute('fill',ink);g.setAttribute('fill-rule','evenodd');svg.append(g);let x=0,previous='';
 for(const ch of text){if(ch===' '){x+=title?52:42;previous='';continue}x+=title?(({MA:-3,AY:-20})[previous+ch]||0):smallKern(previous,ch);let width,group=document.createElementNS(ns,'g');group.setAttribute('transform','translate('+x+' 0)');
  if(extra[ch]){const p=document.createElementNS(ns,'path');p.setAttribute('d',extra[ch][0]);group.append(p);width=extra[ch][1];}
  else{const doc=new DOMParser().parseFromString(SettingsType.svg(ch),'image/svg+xml');const source=doc.querySelector('g');if(!source?.children.length)continue;width=Number(doc.documentElement.getAttribute('viewBox').split(' ')[2])-57;for(const p of [...source.children])group.append(document.importNode(p,true));}
  if(!title&&ch==='!')width=28;
  g.append(group);x+=width+(title?10:9);previous=ch;
 }
 svg.setAttribute('viewBox','-28 -3 '+(x+34)+' 120');svg.setAttribute('role','img');svg.setAttribute('aria-label',text);svg.style.width=((x+34)/120*(title?4.4:1.22))+'cqw';return svg;
}
function desktopCopy(text){
 if(window.MobileGestures?.usesTouchControls() ?? !matchMedia('(pointer:fine)').matches)return text;
 const captions={'TAP TO SHAPE':'A / SHAPE','SWIPE DOWN TO SEND':'D / SEND','SHAPE':'A / SHAPE','SEND AWAY':'D / SEND','SEND THE SPONGE':'D / SEND','TAP LEFT':'A / LEFT','TAP RIGHT':'D / RIGHT','SWIPE UP':'W / UP','TAP LEFT TO JUMP LEFT':'A / JUMP LEFT','TAP RIGHT TO JUMP RIGHT':'D / JUMP RIGHT','SWIPE UP TO JUMP UP':'W / JUMP UP','TAP LEFT FOR SALMON':'A / SALMON','TAP RIGHT FOR SQUID':'D / SQUID','TAP → SWIPE DOWN':'A → D','TAP → TAP → TAP → SWIPE DOWN':'A → A → A → D','SWIPE DOWN ONLY':'D ONLY'};
 if(captions[text.toUpperCase()])return captions[text.toUpperCase()];
 return text.replace('Tap to shape, then swipe down on the next cue.','Press A to shape, then D to send on the next cue.').replace('Tap three times, then swipe down on the cue.','Press A three times, then D on the cue.').replace('Then tap and swipe down on the sound cues.','Then press A and D on the sound cues.').replace('Swipe down on the cue. Do not tap the sponge.','Press D on the cue. Do not press A.').replace('Swipe up to make the middle fish jump up.','Press W to make the middle fish jump up.').replace('Tap the left half for salmon. Tap the right half for squid.','Press A for salmon. Press D for squid.');
}
function apply(el){if(el.dataset.tutorialType)return;const lines=el.innerHTML.split(/<br\s*\/?\s*>/i).map(s=>{const d=document.createElement('div');d.innerHTML=s;return desktopCopy(d.textContent.trim())}).filter(Boolean);if(!lines.length)return;el.dataset.tutorialType='true';el.setAttribute('aria-label',lines.join(' '));el.replaceChildren();for(const line of lines){const row=document.createElement('span');row.className='tutorial-type-line';row.append(art(line));el.append(row)}}
function title(el){if(el.dataset.tutorialTitle)return;const text=el.getAttribute('alt')||el.getAttribute('aria-label');if(!text)return;const engine=Number(document.body.dataset.level||1),panel=el.closest('.mobile-lesson-panel'),eyebrow=panel?.querySelector('.mobile-lesson-eyebrow'),name=['RICE RICE BABY','CATCH ME IF YOU CAN','SASHIMI SHIMMY','GRILL ME MAYBE'][engine-1],total=[3,2,1,2][engine-1];
 if(eyebrow){let lesson=eyebrow.textContent.match(/LESSON\s+(\d+)\s*\/\s*(\d+)/i);const complete=/COMPLETE/i.test(eyebrow.textContent),index=lesson?Number(lesson[1]):complete?total:engine===3?1:0;eyebrow.textContent=name+' / LESSON '+String(index).padStart(2,'0')+' / '+String(total).padStart(2,'0')+(complete?' / COMPLETE':'');delete eyebrow.dataset.tutorialType;}
 const complete=/ready\s+to\s+serve/i.test(text)||/title-complete\.svg/.test(el.getAttribute('src')||'');const svg=art(complete?'READY TO SERVE!':'INSTRUCTION',true);svg.classList.add('mobile-lesson-title');svg.style.setProperty('--tutorial-title-width',svg.style.width);svg.dataset.tutorialTitle='true';el.replaceWith(svg)}
function scan(){for(const el of document.querySelectorAll('img.mobile-lesson-title'))title(el);for(const el of document.querySelectorAll('.mobile-lesson-copy,.mobile-lesson-eyebrow,.mobile-lesson-sequence,.mobile-gesture-note,.mobile-gesture>span'))apply(el)}
const css=document.createElement('style');css.textContent='.tutorial-type-line{display:flex;justify-content:center;align-items:center;max-width:100%;margin:.4cqh 0}.tutorial-type-line svg{display:block;height:1.22cqw;max-width:100%;overflow:visible}.tutorial-type-line svg>g{stroke:#fcebd1;stroke-width:5;paint-order:fill stroke;stroke-linejoin:round}.mobile-lesson-copy{width:100%}.mobile-lesson-eyebrow .tutorial-type-line svg{height:1.05cqw}.mobile-gesture>span .tutorial-type-line svg{height:1.12cqw}';document.head.append(css);
window.TutorialType={art,apply};
new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});scan();
})();
