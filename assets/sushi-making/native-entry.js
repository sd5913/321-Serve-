(function(){
'use strict';
const base=new URL('.',document.currentScript.src),world=document.getElementById('nativeLayer');
function load(file){return new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=new URL(file,base).href;script.onload=resolve;script.onerror=()=>reject(new Error('Native resource could not load'));document.head.append(script);});}
(async()=>{try{if(location.protocol==='file:')await load('file-audio.js');await load('native-game.js?v=native-parity-1');world.dataset.runtime='ready';}catch{world.dataset.runtime='error';}})();
})();
