'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),sharp=require(process.env.SHARP_MODULE||'sharp');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
(async()=>{
 const html=read('assets/sushi-making/index.html');assert.ok(Buffer.byteLength(html)<10000);assert.ok(!html.includes('<iframe')&&!html.includes('data:audio'));
 const original=read('assets/sushi-making/index.source.html').match(/<script>([\s\S]*?)<\/script>/)[1],current=read('assets/sushi-making/native-game.js');
 const normalize=s=>s.replace(/Sashimi Shimmy/g,'Sushi Making').replace(/const IMG=\{[\s\S]*?\n\};/,'IMG_ASSET_MAP').replace(/const SLICE=\{[\s\S]*?\n\};/,'SLICE_ASSET_MAP').replace(/const FINAL_BGM=[^;]*;/,'BGM_ASSET').trim();
 assert.equal(normalize(current),normalize(original),'native engine differs beyond display names and image/audio references');
 const encoded=read('assets/sushi-making/file-audio.js').match(/base64,([^']+)'/)[1],hash=b=>crypto.createHash('sha256').update(b).digest('hex');
 assert.equal(hash(Buffer.from(encoded,'base64')),hash(fs.readFileSync(path.join(root,'assets/sushi-making/assets/final_bgm.mp3'))),'file audio must be original MP3 bytes');
 const manifest=JSON.parse(read('assets/level3/runtime/manifest.json'));
 for(const item of manifest.items){const a=await sharp(path.join(root,'assets/level3',item.source)).ensureAlpha().raw().toBuffer(),b=await sharp(path.join(root,'assets/level3/runtime',item.file)).ensureAlpha().raw().toBuffer();assert.equal(a.length,b.length);for(let i=0;i<a.length;i+=4){assert.equal(a[i+3],b[i+3]);if(a[i+3])assert.ok(a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2],item.file+' visible pixels changed');}}
 console.log('PASS: small single-document HTML, native gameplay unchanged, original MP3 bytes, all nine WebPs lossless.');
})().catch(e=>{console.error(e);process.exitCode=1;});
