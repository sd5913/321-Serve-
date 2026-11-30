
/* ============================================================
   
   
   ============================================================ */

const IMG={
  S:'../level3/runtime/salmon-character-style-1-front.webp',
  K:'assets/squid.png',
  Kbad:'../level3/runtime/squid-character-frightened.webp',
  Sbad:'assets/salmon_shocked.png',
  chopOpen:'../level3/runtime/hand-chopsticks-flick-small.webp?v=direct-1',
  chopClosed:'../level3/runtime/hand-chopsticks-pinch.webp?v=direct-1',
  chopWide:'../level3/runtime/hand-chopsticks-flick-large.webp?v=direct-1'
};
/* ：，， */
const SLICE={
  S:['../level3/runtime/salmon-slice-set-b-5.webp'],
  K:['../level3/runtime/squid-slice-curved.webp']
};
Object.values(IMG).forEach(s=>{const i=new Image();i.src=s;});
Object.values(SLICE).flat().forEach(s=>{const i=new Image();i.src=s;});

/* ONE level. Every "whoosh" in the music = exactly one fish, caught on the beat.
   WHOOSH = seconds of each whoosh inside one loop of the new music. */
const WHOOSH=[1.881,3.715,3.942,6.240,6.681,7.158,7.616,8.063,8.949,9.886,10.234,10.786,11.244,11.688,12.608,13.520,13.973,14.425,14.878,15.343,16.242,17.154,18.059,18.866,19.817,20.782,21.216,21.699,22.152,22.640,23.516,24.422,25.002,25.339,26.238,27.156,28.061,28.741,28.973,29.884,30.790,31.684,32.607,33.512,33.965,34.470,34.940,35.329,35.840,36.270];
const BGM_LOOP=36.616;
const FINAL_BGM=window.SushiFileAudio || 'assets/final_bgm.mp3';
const TRAVEL_MS=1400;      /* fish travel time: dense whooshes -> tightly packed fish */
const HIT_WINDOW=150;      /* tight so adjacent whooshes never cross-judge */
const PLATE_SIZE=10;       /* every 10 fish fill one plate (visual grouping only) */

let level=0,plateIdx=0,score=0,combo=0,maxCombo=0;
let beatMs=450,travelMs=TRAVEL_MS,hitWindow=HIT_WINDOW;
let fishList=[],plateStart=0,raf=null,running=false,audioCtx=null;
let typeTotals={S:0,K:0},placed={S:0,K:0},platePlaced=0,plateDone=false;
/* ：/，， */
let sessionId=0,pendingTimers=[];
function clearPendingTimers(){ pendingTimers.forEach(t=>clearTimeout(t)); pendingTimers=[]; }
function later(fn,ms){ const id=setTimeout(fn,ms); pendingTimers.push(id); return id; }
/* ： rAF， */
function startLoop(){ if(raf)cancelAnimationFrame(raf); raf=requestAnimationFrame(loop); }

const $=s=>document.querySelector(s);
const lane=$('#lane'),chop=$('#chop'),plateFood=$('#plateFood'),chopImg=chop.querySelector('img');
const gameEl=$('#game'),particles=$('#particles'),hitline=$('#hitline'),plateEl=$('#plate');

/* ---------------- audio ---------------- */
function initAudio(){ if(!audioCtx) audioCtx=new (window.AudioContext||window.webkitAudioContext)(); }
/* No extra music FX: the track's own "whoosh" is the only rhythmic sound. */
let bgmSrc=null,bgmBuf=null,bgmBufCache={},bgmEl=null;
let bgmStartCtx=0,bgmStartPerf=0,bgmStarting=false,bgmDur=BGM_LOOP;
function stopBgm(){
  if(bgmSrc){try{bgmSrc.onended=null;bgmSrc.stop();bgmSrc.disconnect();}catch(e){} bgmSrc=null;}
  if(bgmEl){try{bgmEl.pause();bgmEl.currentTime=0;}catch(e){} bgmEl=null;}
  bgmStarting=false;bgmStartCtx=0;bgmStartPerf=0;
}
/* ：，，/、 */
function startContinuousBgm(){
  const url=FINAL_BGM;
  if(!audioCtx||bgmSrc||bgmEl||bgmStarting)return;
  bgmStarting=true;
  const lead=.06;
  bgmStartCtx=audioCtx.currentTime+lead;
  bgmStartPerf=performance.now()+lead*1000;
  const launch=buf=>{
    bgmBufCache[url]=buf;bgmDur=buf.duration||BGM_LOOP;
    const s=audioCtx.createBufferSource(),g=audioCtx.createGain();
    s.buffer=buf;s.loop=true;g.gain.value=.85;
    s.connect(g).connect(audioCtx.destination);
    s.start(bgmStartCtx);bgmSrc=s;bgmStarting=false;
  };
  if(bgmBufCache[url]){launch(bgmBufCache[url]);return;}
  fetch(url).then(r=>r.arrayBuffer()).then(ab=>audioCtx.decodeAudioData(ab))
    .then(launch)
    .catch(()=>{
      const el=new Audio(url);el.loop=true;el.volume=.85;
      el.play().then(()=>{bgmEl=el;bgmStarting=false;}).catch(()=>{bgmStarting=false;});
    });
}
/* Absolute media time (performance clock) at which whoosh index gi fires.
   WHOOSH repeats every bgmDur seconds; music started at bgmStartPerf. */
function whooshPerf(gi){
  const cyc=Math.floor(gi/WHOOSH.length),idx=((gi%WHOOSH.length)+WHOOSH.length)%WHOOSH.length;
  return bgmStartPerf+(cyc*bgmDur+WHOOSH[idx])*1000;
}
/* Pick the first upcoming whoosh that leaves enough lead time for
   fish travel + count-in. Returns its global index. */
function nextWhooshIndex(needMs){
  if(!bgmStartPerf)startContinuousBgm();
  const base=bgmStartPerf||performance.now();
  const now=performance.now(),target=now+needMs;
  /* estimate cycle then search forward */
  let gi=Math.max(0,Math.floor((target-base)/1000/bgmDur)*WHOOSH.length-1);
  while(whooshPerf(gi)<target && gi<100000)gi++;
  return gi;
}
/*  Web Audio  BGM： audioCtx， */
function playBgm(url,at){
  fetch(url).then(r=>r.arrayBuffer()).then(ab=>audioCtx.decodeAudioData(ab)).then(buf=>{
    bgmBufCache[url]=buf;
    if(!bgmSrc){
      const s=audioCtx.createBufferSource(),g=audioCtx.createGain();
      s.buffer=buf;g.gain.value=.85;s.connect(g).connect(audioCtx.destination);
      s.onended=()=>{if(bgmSrc===s)bgmSrc=null;try{s.disconnect();g.disconnect();}catch(e){}};
      s.start(Math.max(at,audioCtx.currentTime));bgmSrc=s;
      if(bgmEl){try{bgmEl.pause();}catch(e){} bgmEl=null;}
    }
  }).catch(()=>bgmFallback(url,at));   /* file://  fetch  audio  */
}
/* file:// ：audio  Start ， play */
function bgmFallback(url,at){
  const delay=Math.max(0,(at-audioCtx.currentTime)*1000);
  setTimeout(()=>{
    const el=new Audio(url);el.volume=.85;el.play().then(()=>{bgmEl=el;}).catch(()=>{});
  },delay);
}
function scheduleMusic(recipe){
  /* the music itself carries every whoosh; no extra sounds are layered on top */
  startContinuousBgm();
}
/* ---------------- recipes: 5 plates x 10 fish ---------------- */
const TOTAL_FISH=WHOOSH.length;
const PLATES=Math.ceil(TOTAL_FISH/PLATE_SIZE);
function fishTypeAt(i){ return (i%2===0)?'S':'K'; }   /* salmon / squid alternate */
function renderRecipes(){
  const box=$('#recipes');box.innerHTML='';
  for(let pi=0;pi<PLATES;pi++){
    const d=document.createElement('div');
    const lo=pi*PLATE_SIZE,hi=Math.min(lo+PLATE_SIZE,TOTAL_FISH);
    const doneN=fishList.filter(f=>f.id>=lo&&f.id<hi&&f.state==='hit').length;
    const allDone=(hi-lo)===doneN;
    d.className='rplate'+(allDone?' done':'');
    let seq='';
    for(let i=lo;i<hi;i++){
      const eaten=fishList.find(f=>f.id===i&&f.state==='hit');
      seq+=`<span style="display:inline-block"><img class="mini${eaten?' eaten':''}" src="${IMG[fishTypeAt(i)]}"></span>`;
    }
    d.innerHTML=`<div class="rt">Plate ${pi+1}</div><div class="rseq">${seq}</div>`;
    box.appendChild(d);
  }
}
function updateHUD(bump){
  $('#score').textContent=score;
  const ce=$('#combo');
  ce.textContent=combo>1?`Combo x${combo}`:'';
  const caught=fishList.filter(f=>f.state==='hit').length;
  $('#levelTxt').textContent=`Sashimi Shimmy · ${caught}/${TOTAL_FISH}`;
  /* reflect caught fish in recipe mini icons */
  document.querySelectorAll('#recipes .rplate').forEach((pd,pi)=>{
    const lo=pi*PLATE_SIZE,hi=Math.min(lo+PLATE_SIZE,TOTAL_FISH);
    pd.querySelectorAll('.mini').forEach((m,k)=>{
      m.classList.toggle('eaten',!!fishList.find(f=>f.id===lo+k&&f.state==='hit'));
    });
    const doneN=fishList.filter(f=>f.id>=lo&&f.id<hi&&f.state==='hit').length;
    pd.classList.toggle('done',doneN===(hi-lo));
  });
  if(bump){
    const sc=$('#score');sc.classList.remove('bump');void sc.offsetWidth;sc.classList.add('bump');
    if(combo>1){ce.classList.remove('hot');void ce.offsetWidth;ce.classList.add('hot');}
    showComboBadge(combo);
  }
}

/* ---------------- ：（）
   ，、；。
   ：→，→，。
   ，、，。 ---------------- */
const PLATE_W=104, PLATE_H=156;   /* （） */
/* （2）：， */
const RING_CX=131, RING_CY=131, R=44;
function slotPos(index,total){
  const n=Math.max(1,total),a=(index/n)*2*Math.PI;
  const px=RING_CX+R*Math.sin(a),py=RING_CY-R*Math.cos(a);
  const rot=a*180/Math.PI-90;
  return{px,py,rot};
}
let plateShown=-1;
function addToPlate(type,index,total){
  /* visual plates of PLATE_SIZE fish; start a fresh plate when full */
  const which=Math.floor(index/PLATE_SIZE);
  const slot=index%PLATE_SIZE;
  if(which!==plateShown){ plateFood.innerHTML='';plateShown=which; }
  const s=slotPos(slot,PLATE_SIZE);
  const im=document.createElement('img');
  im.className='plate-piece land';
  im.src=SLICE[type][0];
  im.style.width=PLATE_W+'px';im.style.height=PLATE_H+'px';
  im.style.left=(s.px-PLATE_W/2)+'px';im.style.top=(s.py-PLATE_H/2)+'px';
  im.style.setProperty('--rot',s.rot+'deg');
  im.style.transform=`rotate(${s.rot}deg)`;
  im.style.zIndex=String(10+slot);
  plateFood.appendChild(im);
  setTimeout(()=>im.classList.remove('land'),360);
  /* plate pop feedback each time a fish lands */
  plateEl.classList.remove('platePop');void plateEl.offsetWidth;plateEl.classList.add('platePop');
}

/* ---------------- ：， ---------------- */
function flyFish(el,type,ok,index,total){
  if(!el)return;
  const r=el.getBoundingClientRect(),gr=$('#game').getBoundingClientRect();
  const sx=r.left-gr.left,sy=r.top-gr.top;
  /*  */
  const owner=fishList.find(f=>f.el===el);
  if(owner&&owner.anim){try{owner.anim.cancel();}catch(e){}owner.anim=null;}
  el.remove();
  const flyer=document.createElement('img');
  flyer.className='flyer';
  flyer.src=ok?IMG[type]:(type==='K'?IMG.Kbad:IMG.Sbad);
  const size=ok?64:140;   /* ：、， */
  flyer.style.width=size+'px';flyer.style.height=size+'px';
  flyer.style.left=sx+'px';flyer.style.top=sy+'px';
  $('#game').appendChild(flyer);
  let targetX,targetY;
  if(ok){
    const slot=index%PLATE_SIZE;
    const s=slotPos(slot,PLATE_SIZE);
    /*  plateFood ， */
    const pr=plateFood.getBoundingClientRect(), gr=$('#game').getBoundingClientRect();
    targetX=(pr.left-gr.left)+s.px-PLATE_W/2;
    targetY=(pr.top-gr.top)+s.py-PLATE_H/2;
    /* ；、、，
        addToPlate +，。 */
    const dx=targetX-sx,dy=targetY-sy;
    const anim=flyer.animate([
      {transform:'translate(0,0) rotate(0deg) scale(1)',opacity:1,offset:0},
      {transform:`translate(${dx*.5}px,${dy*.5-60}px) rotate(-14deg) scale(1.06)`,opacity:1,offset:.5},
      {transform:`translate(${dx}px,${dy}px) rotate(0deg) scale(.7)`,opacity:.9,offset:1}
    ],{duration:380,easing:'cubic-bezier(.3,.6,.4,1)'});
    anim.onfinish=()=>{flyer.remove();addToPlate(type,index,total);};
  }else{
    /* ：「」，， */
    flyer.style.zIndex='80';
    flyer.style.filter='drop-shadow(0 0 18px rgba(255,120,120,.9)) drop-shadow(0 8px 10px rgba(23,34,65,.35))';
    const cx=370-sx-size/2, cy=250-sy-size/2;
    const tilt=(sx<480?-12:12);
    const anim=flyer.animate([
      {transform:'translate(0,0) rotate(0deg) scale(1)',opacity:1,offset:0},
      {transform:`translate(${cx}px,${cy}px) rotate(${tilt}deg) scale(2.6)`,opacity:1,offset:.22},
      /* ：、、 */
      {transform:`translate(${cx}px,${cy}px) rotate(${tilt}deg) scale(2.6)`,opacity:1,offset:.38},
      {transform:`translate(${cx+6}px,${cy-5}px) rotate(${tilt+3}deg) scale(2.68)`,opacity:1,offset:.52},
      {transform:`translate(${cx-4}px,${cy+3}px) rotate(${tilt-2}deg) scale(2.62)`,opacity:1,offset:.66},
      {transform:`translate(${cx}px,${cy}px) rotate(${tilt}deg) scale(2.6)`,opacity:1,offset:.82},
      /* ， */
      {transform:`translate(${cx}px,${cy}px) rotate(${tilt}deg) scale(2.35)`,opacity:0,offset:1}
    ],{duration:2200,easing:'cubic-bezier(.2,.7,.3,1)'});
    anim.onfinish=()=>flyer.remove();
  }
}

/* ---------------- ： /  /  ---------------- */
function burst(x,y,color,n){
  n=n||10;
  for(let i=0;i<n;i++){
    const el=document.createElement('div');
    el.className='spark';
    const size=4+Math.random()*7;
    const a=Math.random()*Math.PI*2,dist=30+Math.random()*70;
    el.style.cssText=`width:${size}px;height:${size}px;left:${x}px;top:${y}px;
      background:${color};color:${color};`;
    particles.appendChild(el);
    el.animate([
      {transform:'translate(0,0) scale(1)',opacity:1},
      {transform:`translate(${Math.cos(a)*dist}px,${Math.sin(a)*dist}px) scale(0)`,opacity:0}
    ],{duration:420+Math.random()*260,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=()=>el.remove();
  }
  /*  */
  const ring=document.createElement('div');
  ring.className='ring';ring.style.cssText=`width:20px;height:20px;left:${x-10}px;top:${y-10}px;color:${color};`;
  particles.appendChild(ring);
  ring.animate([
    {transform:'scale(.4)',opacity:.9},
    {transform:'scale(3.2)',opacity:0}
  ],{duration:480,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=()=>ring.remove();
}
function shakeGame(){
  gameEl.classList.remove('shake');void gameEl.offsetWidth;gameEl.classList.add('shake');
  setTimeout(()=>gameEl.classList.remove('shake'),190);
}
function pulseHitline(){
  hitline.classList.remove('pulse');void hitline.offsetWidth;hitline.classList.add('pulse');
  setTimeout(()=>hitline.classList.remove('pulse'),460);
}
function showComboBadge(n){
  const b=$('#comboBadge');
  const labels={5:'NICE COMBO!',10:'GREAT!',15:'SIZZLING!',20:'CHEF MODE!'};
  const label=labels[n]||(n>20?'LEGENDARY!':'');
  if(!label)return;
  b.textContent=`${n} COMBO · ${label}`;
  b.classList.add('show');
  clearTimeout(b._t);b._t=setTimeout(()=>b.classList.remove('show'),1600);
}

function feedback(txt,color){
  const f=$('#feedback');f.textContent=txt;f.style.color=color||'#fff';
  f.classList.remove('show');void f.offsetWidth;f.classList.add('show');
}
function chopFx(kind){
  /*  = (closed)， = (open) ， = (wide)  */
  if(kind==='hit'){
    chopImg.src=IMG.chopOpen;chop.style.width='330px';chop.className='hit';
    setTimeout(()=>{chopImg.src=IMG.chopClosed;chop.className='';},220);
  }else{
    chopImg.src=IMG.chopWide;chop.style.width='390px';chop.className='fling';
    setTimeout(()=>{chopImg.src=IMG.chopClosed;chop.style.width='330px';chop.className='';},290);
  }
}
function pressAnim(side){
  const el=$(side==='L'?'#keyL':'#keyR');
  el.classList.add('press');setTimeout(()=>el.classList.remove('press'),130);
}
/* Show a clear signal for every accepted key / tap, even before the game starts.
   If this never lights up, the key never reached the page (focus is outside it). */
function keySignal(side){
  const k=$('#keySignal');if(!k)return;
  k.textContent=side==='L'?'<':'>';
  k.classList.remove('show');void k.offsetWidth;k.classList.add('show');
}

/* ---------------- one continuous level: every whoosh -> one fish ---------------- */
function startPlate(){
  fishList.forEach(f=>{
    if(f.anim){try{f.anim.cancel();}catch(e){}}
    if(f.el)f.el.remove();
  });
  fishList=[];
  lane.innerHTML='';plateFood.innerHTML='';plateShown=-1;
  beatMs=450;hitWindow=HIT_WINDOW;travelMs=TRAVEL_MS;
  /* first fish needs travel lead time; then fish i hits on whoosh k0+i (NO skipping) */
  const k0=nextWhooshIndex(travelMs+300);
  plateStart=whooshPerf(k0);
  typeTotals={S:0,K:0};placed={S:0,K:0};platePlaced=0;plateDone=false;lastBeat=-1;
  for(let i=0;i<TOTAL_FISH;i++){
    const type=fishTypeAt(i);
    const hit=whooshPerf(k0+i);              /* consecutive whooshes, one fish each */
    fishList.push({id:i,type,hitTime:hit,spawnTime:hit-travelMs,state:'wait',el:null});
    typeTotals[type]++;
  }
  renderRecipes();updateHUD();scheduleMusic(fishList);
}

/* ----------------  ---------------- */
let lastBeat=-1;
/*  Web Animations ：， rAF 。
    document.timeline ， hitTime（performance.now）。 */
function spawnFishEl(f){
  const wrap=document.createElement('div');
  wrap.className='fish';
  const img=document.createElement('img');
  img.src=IMG[f.type];wrap.appendChild(img);
  lane.appendChild(wrap);
  f.el=wrap;
  /*  spawnTime  hitTime+； */
  const anim=wrap.animate([
    {transform:'translateX(-70px)'},
    {transform:'translateX(600px)'}
  ],{duration:travelMs,delay:Math.max(0,f.spawnTime-performance.now()),fill:'both',easing:'linear'});
  f.anim=anim;
  return wrap;
}
function loop(){
  if(!running)return;
  const now=performance.now();
  fishList.forEach(f=>{
    if(f.state==='wait'&&now>=f.spawnTime){ spawnFishEl(f); f.state='moving'; }
    if(f.state==='moving'&&f.el){
      /*  */
      if(Math.abs(f.hitTime-now)<=hitWindow*1.6) f.el.classList.add('near');
      else f.el.classList.remove('near');
      /* miss once the whoosh window has passed */
      if(now>f.hitTime+Math.max(hitWindow*1.5,240) && f.state==='moving')miss(f);
    }
  });
  /* “”： */
  const next=fishList.filter(f=>f.state==='wait'||f.state==='moving')
                     .sort((a,b)=>a.hitTime-b.hitTime)[0];
  if(next){
    const nh=$('#nextHint');
    $('#nextIco').src=IMG[next.type];
    $('#nextArr').textContent=next.type==='S'?'←':'→';
    nh.style.opacity=Math.abs(next.hitTime-now)<beatMs*2?'1':'.45';
  }else{
    $('#nextHint').style.opacity='0';
  }
  /*  */
  const beat=Math.floor((now-plateStart)/beatMs);
  if(beat>=0&&beat!==lastBeat){
    lastBeat=beat;pulseHitline();
    const nh=$('#nextHint');nh.classList.remove('beat');void nh.offsetWidth;nh.classList.add('beat');
  }
  raf=requestAnimationFrame(loop);
}

/* ----------------  ---------------- */
function judge(side){
  if(!running){ /* ， */
    feedback('Press START first','#fff');return;
  }
  const now=performance.now();pressAnim(side);
  /* （，）。
     (>1.2)，""。 */
  const pending=fishList.filter(f=>f.state==='wait'||f.state==='moving')
                        .sort((a,b)=>Math.abs(a.hitTime-now)-Math.abs(b.hitTime-now));
  const hit=pending[0];
  const catchWin=Math.max(hitWindow*1.6,200);
  if(!hit || Math.abs(hit.hitTime-now)>catchWin){
    feedback('Empty','#ffd166');chopFx('fling');return;
  }
  if(!hit.el){ spawnFishEl(hit); }
  hit.state='moving';
  const px=sxOf(hit),py=392;
  const diff=Math.abs(hit.hitTime-now);
  const grade=diff<=hitWindow?'PERFECT':'GOOD';
  const want=side==='L'?'S':'K';
  if(hit.type===want){
    const index=platePlaced++,total=fishList.length;
    hit.state='hit';combo++;maxCombo=Math.max(maxCombo,combo);
    score+=(grade==='PERFECT'?100:60)+combo*10;
    feedback(combo>=5?'COMBO '+grade+'!':grade,'#ffd166');
    chopFx('hit');pulseHitline();shakeGame();
    burst(px,py,'#ffd166',12);burst(px,py,'#fff',6);
    flyFish(hit.el,hit.type,true,index,total);
    updateHUD(true);checkPlate();
  }else{
    hit.state='miss';combo=0;
    feedback('Wrong side','#fff');
    chopFx('fling');burst(px,py,'#ff7a7a',8);
    flyFish(hit.el,hit.type,false,0,1);
    updateHUD();checkPlate();
  }
}
/*  x（） */
function sxOf(f){
  if(!f.el)return 632;
  const r=f.el.getBoundingClientRect(),gr=gameEl.getBoundingClientRect();
  return r.left-gr.left+r.width/2;
}
function miss(f){
  f.state='miss';combo=0;
  feedback('MISS','#fff');
  chopFx('fling');
  flyFish(f.el,f.type,false,0,1);
  updateHUD();checkPlate();
}
function checkPlate(){
  /* all 50 whooshes resolved -> finish the single level */
  if(!plateDone&&fishList.every(f=>f.state==='hit'||f.state==='miss')){
    plateDone=true;
    plateEl.classList.remove('platePop');void plateEl.offsetWidth;plateEl.classList.add('platePop');
    const sid=sessionId;
    later(()=>{
      if(sid!==sessionId||!running)return;
      running=false;if(raf){cancelAnimationFrame(raf);raf=null;}
      stopBgm();
      const caught=fishList.filter(f=>f.state==='hit').length;
      $('#clearTitle').textContent='Sashimi Shimmy Complete!';
      $('#clearDesc').textContent=`Score ${score} · Max Combo ${maxCombo}. ${caught} of ${TOTAL_FISH} whooshes caught!`;
      $('#btnNext').textContent='Play Again';
      $('#clearScreen').classList.remove('hidden');
    },900);
  }
}

/* ----------------  ---------------- */
function startGame(){
  sessionId++;clearPendingTimers();stopBgm();
  initAudio();if(audioCtx.state==='suspended')audioCtx.resume();
  score=0;combo=0;maxCombo=0;level=0;plateIdx=0;
  $('#startScreen').classList.add('hidden');
  demoStop();
  $('#clearScreen').classList.add('hidden');
  running=true;startPlate();startLoop();focusGame();
}
$('#btnStart').addEventListener('click',startGame);

/* ---------------- tutorial: short interactive how-to-play ---------------- */
/* Two quick lessons: (1) both fish / both keys, (2) an automatic wrong-key
   demo where the fish is knocked flying. The real board is used throughout. */
const TUT_STEPS=[
  {t:'Two Keys, Two Fish', d:'Every <b>"whoosh"</b> brings a fish to the ring. Press <b>← / A</b> for salmon and <b>→ / D</b> for squid — try both below.'},
  {t:'Wrong Key = Miss', d:'Watch the demo: pressing the <b>wrong key</b> knocks the fish <b>flying off</b> with a miss sound. Only the right key plates it.'}
];
let tutIdx=0,demoActive=false,demoGen=0,demoTimers=[],demoRaf=null,demoWait=null,demoStepCount=0;
const tutDots=$('#tutDots');
for(let i=0;i<3;i++){
  const d=document.createElement('div');d.className='tut-dot'+(i===0?' on':'');tutDots.appendChild(d);
}
/* tutorial-only sound (the real game stays silent except its BGM) */
function demoTone(kind){
  if(!audioCtx)return;
  const t=audioCtx.currentTime;
  if(kind==='whoosh'){
    const len=Math.floor(audioCtx.sampleRate*.2),buf=audioCtx.createBuffer(1,len,audioCtx.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
    const src=audioCtx.createBufferSource();src.buffer=buf;
    const bp=audioCtx.createBiquadFilter();bp.type='bandpass';bp.frequency.setValueAtTime(700,t);bp.frequency.exponentialRampToValueAtTime(3000,t+.13);bp.Q.value=1.1;
    const g=audioCtx.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.28,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.19);
    src.connect(bp).connect(g).connect(audioCtx.destination);src.start(t);src.stop(t+.2);
  }else if(kind==='hit'){
    const o=audioCtx.createOscillator(),g=audioCtx.createGain();
    o.type='triangle';o.frequency.setValueAtTime(760,t);o.frequency.exponentialRampToValueAtTime(1180,t+.09);
    g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.24);
    o.connect(g).connect(audioCtx.destination);o.start(t);o.stop(t+.26);
  }else{
    const o=audioCtx.createOscillator(),g=audioCtx.createGain();
    o.type='sawtooth';o.frequency.setValueAtTime(200,t);o.frequency.exponentialRampToValueAtTime(80,t+.26);
    g.gain.setValueAtTime(.14,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);
    o.connect(g).connect(audioCtx.destination);o.start(t);o.stop(t+.32);
  }
}
function demoAfter(fn,ms){const t=setTimeout(fn,ms);demoTimers.push(t);return t;}
function resetKeys(){
  $('#bigL').classList.remove('want','bad','press');
  $('#bigR').classList.remove('want','bad','press');
}
function showKeys(side){
  $('#keyPrompt').classList.remove('hidden');resetKeys();
  $(side==='L'?'#bigL':'#bigR').classList.add('want');
  $('#promptHint').textContent='Press the glowing key to catch it!';
  $('#promptHint').classList.add('show');
}
function showWrongKey(side){
  $('#keyPrompt').classList.remove('hidden');resetKeys();
  $(side==='L'?'#bigL':'#bigR').classList.add('bad');
  $('#promptHint').textContent='WRONG KEY — the fish flies away!';
  $('#promptHint').classList.add('show');
}
function hideKeys(){
  $('#keyPrompt').classList.add('hidden');resetKeys();
  $('#promptHint').classList.remove('show');
}
/* knock the fish flying: reuse the game's real "wrong" flyer animation */
function knockFishAway(type,wrap,anim){
  try{if(anim)anim.cancel();}catch(e){}
  if(wrap)flyFish(wrap,type,false,0,1);
  demoTone('wrong');shakeGame();feedback('WRONG KEY!','#ff7a7a');
}
function demoStop(){
  demoActive=false;demoGen++;
  demoTimers.forEach(t=>clearTimeout(t));demoTimers=[];
  if(demoRaf){cancelAnimationFrame(demoRaf);demoRaf=null;}
  if(demoWait){const w=demoWait;demoWait=null;try{w.resolve();}catch(e){}}
  demoStepCount=0;hideKeys();
  lane.innerHTML='';plateFood.innerHTML='';plateShown=-1;
  document.querySelectorAll('#game .flyer,#game .spark,#game .ring').forEach(e=>e.remove());
  $('#feedback').classList.remove('show');
  $('#comboBadge').classList.remove('show');
  gameEl.classList.remove('demo-mode');
  $('#demoPanel').classList.add('hidden');
}
/* one fish: runs in -> whoosh at ring -> either waits for the user, or auto-demos a miss */
function demoFish(type,gen,opt){
  opt=opt||{};
  const travel=opt.travel||3000;
  return new Promise(resolve=>{
    if(gen!==demoGen||!demoActive){resolve();return;}
    const wrap=document.createElement('div');wrap.className='fish';
    const img=document.createElement('img');img.src=IMG[type];wrap.appendChild(img);
    lane.appendChild(wrap);
    const anim=wrap.animate([{transform:'translateX(-70px)'},{transform:'translateX(600px)'}],
                            {duration:travel,fill:'both',easing:'linear'});
    $('#nextIco').src=IMG[type];$('#nextArr').textContent=type==='S'?'←':'→';
    $('#nextHint').style.opacity='1';
    demoAfter(()=>{
      if(gen!==demoGen||!demoActive){resolve();return;}
      wrap.classList.add('near');pulseHitline();
      demoTone('whoosh');                    /* whoosh lands exactly at the ring */
      const side=type==='S'?'L':'R';
      if(opt.autoWrong){                      /* automatic wrong-key animation */
        const wrongSide=side==='L'?'R':'L';
        showWrongKey(wrongSide);
        knockFishAway(type,wrap,anim);
        demoAfter(()=>{hideKeys();resolve();},2100);
        return;
      }
      showKeys(side);
      demoWait={type,side,gen,wrap,anim,opt,resolve};   /* block until correct key */
    },travel);
  });
}
function demoCatch(side){
  if(!demoWait||!demoActive)return false;
  const w=demoWait;
  if(w.side!==side){
    /* wrong key: fish is knocked away, then the same fish comes back to retry */
    const wrongKey=side==='L'?$('#bigL'):$('#bigR');
    wrongKey.classList.remove('press');void wrongKey.offsetWidth;wrongKey.classList.add('press');
    setTimeout(()=>wrongKey.classList.remove('press'),160);
    demoWait=null;hideKeys();
    knockFishAway(w.type,w.wrap,w.anim);
    demoAfter(()=>{
      if(w.gen!==demoGen||!demoActive){w.resolve();return;}
      demoFish(w.type,w.gen,w.opt).then(()=>w.resolve());
    },1500);
    return false;
  }
  demoWait=null;hideKeys();
  const big=side==='L'?$('#bigL'):$('#bigR');
  big.classList.add('press');setTimeout(()=>big.classList.remove('press'),150);
  demoTone('hit');
  pressAnim(side);keySignal(side);chopFx('hit');pulseHitline();shakeGame();
  feedback('PERFECT','#ffd166');
  burst(632,392,'#ffd166',12);burst(632,392,'#fff',6);
  try{w.anim.cancel();}catch(e){}
  flyFish(w.wrap,w.type,true,w.opt.index||0,PLATE_SIZE);
  demoAfter(()=>w.resolve(),w.opt.gap||720);
  return true;
}
/* LINEAR flow: one correct LEFT, one correct RIGHT, then an automatic
   wrong-key demo, then the tutorial finishes. No endless looping. */
async function demoLoop(gen){
  /* 1) learner catches salmon with LEFT */
  $('#dpBadge').textContent='LIVE DEMO · STEP 1 OF 3';
  $('#dpStep').textContent='Salmon = LEFT';
  $('#dpText').innerHTML='A fish slides in with a <b>"whoosh"</b>. Press the glowing <b>← / A</b> key when it reaches the ring.';
  Array.from(tutDots.children).forEach((x,k)=>x.classList.toggle('on',k===0));
  await demoFish('S',gen,{travel:3000,index:0}); if(gen!==demoGen)return;
  /* 2) learner catches squid with RIGHT */
  $('#dpBadge').textContent='LIVE DEMO · STEP 2 OF 3';
  $('#dpStep').textContent='Squid = RIGHT';
  $('#dpText').innerHTML='Now squid — press the glowing <b>→ / D</b> key on the "whoosh".';
  Array.from(tutDots.children).forEach((x,k)=>x.classList.toggle('on',k===1));
  await demoFish('K',gen,{travel:3000,index:1}); if(gen!==demoGen)return;
  /* 3) automatic wrong-key demo: the fish is knocked flying */
  $('#dpBadge').textContent='LIVE DEMO · STEP 3 OF 3';
  $('#dpStep').textContent='Wrong Key = Miss';
  $('#dpText').innerHTML='Watch: a <b>wrong key</b> knocks the fish <b>flying away</b>. Only the right key plates it.';
  Array.from(tutDots.children).forEach((x,k)=>x.classList.toggle('on',k===2));
  await demoFish('S',gen,{travel:2600,autoWrong:true}); if(gen!==demoGen)return;
  /* tutorial ends here */
  demoFinish(gen);
}
function demoFinish(gen){
  if(gen!==demoGen||!demoActive)return;
  demoActive=false;hideKeys();
  $('#dpBadge').textContent='TUTORIAL COMPLETE';
  $('#dpStep').textContent='Ready to Cook!';
  $('#dpText').innerHTML='Two keys, one fish per whoosh. Wrong key = fish flies away. <b>Start the real level!</b>';
  $('#tutPrev').disabled=true;
  $('#tutNext').disabled=false;
  $('#tutNext').textContent='Start Cooking';
}
function showTut(){
  demoStop();
  initAudio();if(audioCtx.state==='suspended')audioCtx.resume();
  $('#tutPrev').disabled=true;      /* linear: no skipping ahead */
  $('#tutNext').disabled=true;      /* enabled only when the tutorial finishes */
  $('#tutNext').textContent='Next';
  demoActive=true;
  const gen=demoGen;
  gameEl.classList.add('demo-mode');
  $('#demoPanel').classList.remove('hidden');
  demoLoop(gen);
}
function openTutorial(){
  $('#startScreen').classList.add('hidden');
  $('#clearScreen').classList.add('hidden');
  showTut();
}
function closeTutorial(){
  demoStop();
  $('#startScreen').classList.remove('hidden');
  focusGame();
}
$('#btnHowTo').addEventListener('click',openTutorial);
$('#tutPrev').addEventListener('click',()=>{ if(!demoActive)closeTutorial(); });
$('#tutNext').addEventListener('click',()=>{ if(!demoActive)startGame(); });
$('#bigL').addEventListener('click',e=>{e.stopPropagation();demoCatch('L');});
$('#bigR').addEventListener('click',e=>{e.stopPropagation();demoCatch('R');});
$('#btnNext').addEventListener('click',()=>{
  sessionId++;clearPendingTimers();stopBgm();
  $('#clearScreen').classList.add('hidden');
  running=true;startPlate();startLoop();focusGame();
});
$('#keyL').addEventListener('click',e=>{e.stopPropagation();keySignal('L');judge('L');});
$('#keyR').addEventListener('click',e=>{e.stopPropagation();keySignal('R');judge('R');});
/* ：=，=（） */
gameEl.addEventListener('click',e=>{
  if(e.target.closest('.overlay'))return;
  if(!$('#demoPanel').classList.contains('hidden'))return;
  if(!running){ startGame(); return; }   /*  */
  const r=gameEl.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width;
  keySignal(x<0.5?'L':'R');
  if(x<0.5)judge('L');else judge('R');
});
/* ： window ，；， */
function handleKey(e){
  if(e.__kbHandled)return;   /* window/document ， */
  /* tutorial page: arrows page through steps, Esc returns to start */
  if(!$('#demoPanel').classList.contains('hidden')){
    const isL=e.code==='ArrowLeft'||e.key==='a'||e.key==='A';
    const isR=e.code==='ArrowRight'||e.key==='d'||e.key==='D';
    if(!isL&&!isR&&e.code!=='Escape')return;
    e.__kbHandled=true;if(e.repeat)return;e.preventDefault();
    if(e.code==='Escape'){closeTutorial();return;}
    demoCatch(isL?'L':'R');   /* correct key advances, wrong key does not */
    return;
  }
  const isL=e.code==='ArrowLeft'||e.key==='a'||e.key==='A';
  const isR=e.code==='ArrowRight'||e.key==='d'||e.key==='D';
  if(!isL&&!isR)return;
  e.__kbHandled=true;
  if(e.repeat)return;
  e.preventDefault();
  focusGame();
  keySignal(isL?'L':'R');pressAnim(isL?'L':'R');
  if(!running){ startGame(); return; }   /* ， START  */
  judge(isL?'L':'R');
}
window.addEventListener('keydown',handleKey,true);
document.addEventListener('keydown',handleKey,true);   /* ：document  */
/* ，"" */
window.addEventListener('load',()=>setTimeout(focusGame,0));
/* ：、 */
function focusGame(){
  gameEl.setAttribute('tabindex','0');
  try{ gameEl.focus({preventScroll:true}); }catch(err){ gameEl.focus(); }
  if(document.activeElement!==gameEl){
    document.body.setAttribute('tabindex','0');
    try{ document.body.focus({preventScroll:true}); }catch(err){ document.body.focus(); }
  }
}
window.addEventListener('focus',focusGame);
document.addEventListener('pointerdown',focusGame,true);
function resize(){
  const s=Math.min(window.innerWidth/960,window.innerHeight/540,.96);
  $('#wrap').style.transform=`scale(${s})`;
}
window.addEventListener('resize',resize);resize();

