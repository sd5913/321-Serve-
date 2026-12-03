'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'../level04'),bundle=fs.readFileSync(path.join(root,'file-runtime.js'),'utf8');
const start=bundle.indexOf('const packed=')+'const packed='.length,end=bundle.indexOf(';\n',start),assets=JSON.parse(bundle.slice(start,end));
for(const[file,data]of Object.entries(assets))assert.deepEqual(Buffer.from(data,'base64'),fs.readFileSync(path.join(root,file)),file+' differs; run node level04/build-file-runtime.cjs');
assert.ok(assets['vendor/supersonic/core/wasm/clockwork-scsynth.wasm']);assert.ok(assets['assets/Kitchen Party-90bpm.mp3']);
assert.ok(bundle.includes('!e.startsWith("data:")'));
console.log('PASS '+Object.keys(assets).length+' bundled source/audio files are byte-identical to the originals.');
