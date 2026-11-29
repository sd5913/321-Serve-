'use strict';
const fs=require('node:fs'),path=require('node:path'),sharp=require(process.env.SHARP_MODULE||'sharp');
const root=path.resolve(__dirname,'..'),out=path.join(root,'assets/ui/tutorial/mobile');
const source=fs.readFileSync(path.join(root,'scripts/build-level-select.cjs'),'utf8');
const glyphs=Function('return ('+source.match(/const glyphs=(\{[^\n]+\});/)[1]+')')();
Object.assign(glyphs,{D:'M0 0H61L85 24V76L61 100H0ZM30 25V75H49L55 69V31L49 25Z',P:'M0 0H63L83 20V48L63 68H30V100H0ZM30 24V44H49L55 38V30L49 24Z',J:'M42 0H82V80L62 100H16L0 84V57H28V75H42Z'});
const ink='#00133A',cream='#FCEBD1',coral='#FF786E';
const svg=(body,w=240,h=150)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
async function save(name,data){fs.writeFileSync(path.join(out,name+'.svg'),data);await sharp(Buffer.from(data),{density:144}).png().toFile(path.join(out,name+'.png'));}
(async()=>{
 for(const [name,title] of Object.entries({rice:'RICE RICE BABY',regular:'REGULAR RICE',triple:'TRIPLE RICE',bouncing:'BOUNCING RICE',sponge:'WATCH THE SPONGE',fish:'CATCH ME IF YOU CAN',sideways:'LEFT AND RIGHT',up:'JUMP UP',complete:'READY TO SERVE!'})){
 let x=0,paths='';for(const c of title){if(c===' '){x+=36;continue;}if(!glyphs[c])throw Error('Missing '+c);paths+=`<path transform="translate(${x} 0)" d="${glyphs[c]}"/>`;x+=({I:62,T:90,Y:92,R:89,N:84,M:96,W:133,J:82,'!':28}[c]||87)+12;}
 await save('title-'+name,svg(`<g transform="translate(34 12) skewX(-12)" fill="${ink}" fill-rule="evenodd">${paths}</g>`,x+55,130));
 }
 for(const type of ['tap','tap-left','tap-right','swipe-up','swipe-down']){
 const sw=type.startsWith('swipe'),up=type==='swipe-up';
 let body=`<rect x="22" y="10" width="196" height="124" rx="19" fill="${cream}" stroke="${ink}" stroke-width="7"/>`;
 if(type==='tap-left'||type==='tap-right')body+=`<path d="M120 13V131" stroke="${ink}" stroke-width="3"/><path d="${type==='tap-left'?'M41 28H101V116H41Z':'M139 28H199V116H139Z'}" fill="${coral}" opacity=".5"/>`;
 const cx=type==='tap-left'?72:type==='tap-right'?168:120;
 if(sw)body+=`<path d="M120 ${up?108:38}V${up?38:108}m-17 ${up?18:-18}l17 ${up?-18:18}l17 ${up?18:-18}" fill="none" stroke="${ink}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="120" cy="${up?108:38}" r="10" fill="${coral}"/>`;
 else body+=`<circle cx="${cx}" cy="72" r="22" fill="${coral}" stroke="${ink}" stroke-width="5"/><circle cx="${cx}" cy="72" r="7" fill="${ink}"/><path d="M${cx-32} 42l-8 -8m72 8l8 -8m-40 -8v-10" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>`;
 await save(type,svg(body));
 }
 console.log('Built mobile gesture icons and titles (SVG + PNG).');
})().catch(e=>{console.error(e);process.exitCode=1;});
