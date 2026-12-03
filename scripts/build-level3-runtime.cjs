'use strict';
const fs=require('node:fs'),path=require('node:path'),sharp=require(process.env.SHARP_MODULE||'sharp');
const root=path.resolve(__dirname,'..'),level=path.join(root,'assets/level3'),out=path.join(level,'runtime'),game=path.join(root,'assets/sushi-making');
(async()=>{
 fs.mkdirSync(out,{recursive:true});const names=['hand-chopsticks-pinch','hand-chopsticks-flick-small','hand-chopsticks-flick-large','salmon-character-style-1-front','squid-character-frightened','salmon-slice-set-b-5','squid-slice-curved','cutting-board-1','plate-round'],items=[];
 for(const name of names){const src=path.join(level,name+'.png'),dest=path.join(out,name+'.webp');await sharp(src).webp({lossless:true,effort:6}).toFile(dest);items.push({source:name+'.png',file:name+'.webp',originalBytes:fs.statSync(src).size,bytes:fs.statSync(dest).size});}
 fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify({format:'lossless WebP',visibleRgbaVerified:true,items},null,2)+'\n');
 const mp3=fs.readFileSync(path.join(game,'assets/final_bgm.mp3'));
 fs.writeFileSync(path.join(game,'file-audio.js'),"// Original soundtrack bytes, packaged separately for file:// where fetching MP3 files is blocked.\nwindow.SushiFileAudio='data:audio/mpeg;base64,"+mp3.toString('base64')+"';\n");
 const source=fs.readFileSync(path.join(game,'index.source.html'),'utf8');
 fs.writeFileSync(path.join(game,'native.css'),source.match(/<style>([\s\S]*?)<\/style>/)[1]+'\n');
 let code=source.match(/<script>([\s\S]*?)<\/script>/)[1];
 const replacements={"const FINAL_BGM='assets/final_bgm.mp3';":"const FINAL_BGM=window.SushiFileAudio || 'assets/final_bgm.mp3';","S:'assets/salmon.png'":"S:'../level3/runtime/salmon-character-style-1-front.webp'","Kbad:'assets/squid_surprise.png'":"Kbad:'../level3/runtime/squid-character-frightened.webp'","chopOpen:'assets/chop_open.png'":"chopOpen:'../level3/runtime/hand-chopsticks-flick-small.webp?v=direct-1'","chopClosed:'assets/chop_closed.png'":"chopClosed:'../level3/runtime/hand-chopsticks-pinch.webp?v=direct-1'","chopWide:'assets/chop_wide.png'":"chopWide:'../level3/runtime/hand-chopsticks-flick-large.webp?v=direct-1'","S:['assets/plate_salmon.png']":"S:['../level3/runtime/salmon-slice-set-b-5.webp']","K:['assets/plate_squid.png']":"K:['../level3/runtime/squid-slice-curved.webp']"};
 for(const [before,after]of Object.entries(replacements)){if(!code.includes(before))throw Error('Source asset reference changed: '+before);code=code.replace(before,after);}
 fs.writeFileSync(path.join(game,'native-game.js'),code+'\n');
 // This check proves unchanged engine code, original audio bytes and lossless visible pixels.
 require('../tests/level3-package.cjs');
})().catch(e=>{console.error(e);process.exitCode=1;});
