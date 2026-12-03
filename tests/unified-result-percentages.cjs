'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../assets/ui/receipt-results.js'),'utf8');
const normalize=source.slice(source.indexOf('function normalize'),source.indexOf('function type('));
const calculate=source.slice(source.indexOf('function calculate'),source.indexOf('function formulaNote'));
const context={};vm.createContext(context);vm.runInContext(normalize+calculate+';this.calculate=calculate;',context);
for(const [hits,total,extra,accuracy,onBeat]of[[80,100,20,67,80],[80,100,0,80,80],[100,100,20,83,100],[0,100,100,0,0],[0,0,0,0,0],[1,3,1,25,33],[2,3,1,50,67]]){
 const result=context.calculate({hits,total,extra});assert.equal(result.accuracy,accuracy);assert.equal(result.onBeat,onBeat);assert.equal(Object.values(result.percentages).reduce((a,b)=>a+b,0),total?100:0);
}
for(let total=1;total<=130;total++)for(let hits=0;hits<=total;hits++){
 const result=context.calculate({hits,total,extra:20,labels:Array(hits).fill('on-beat').concat(Array(total-hits).fill('off-beat'))});assert.ok(result.accuracy<=result.onBeat);assert.equal(result.counts['off-beat'],total-hits);assert.equal(Object.values(result.percentages).reduce((a,b)=>a+b,0),100);
}
console.log('PASS unified formulas, independent extra penalties, missed/wrong actions, rounding and zero-result cases.');
