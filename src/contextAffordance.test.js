import test from 'node:test';
import assert from 'node:assert/strict';
import {contextAffordance,drawContextAffordance} from './contextAffordance.js';
const agent={x:1,y:2},terminal={id:'t1',x:1.5,y:2.5,hacked:false},sensor={x:7,y:8,active:true};
const fixture=()=>({state:{agents:[agent],guards:[],mode:'turns',security:{terminals:[terminal],sensors:[sensor]}},selection:()=>[agent],doorAt:()=>null,previewHack:()=>({ok:true,kind:'terminal',target:'t1',ap:3})});
test('highlight uses current availability rather than guessed reach',()=>{
 const sim=fixture();
 assert.equal(contextAffordance(sim,1.5,2.5).command,'Hackear terminal');
 sim.previewHack=()=>({ok:false,kind:'terminal',target:'t1',reason:'budget'});
 assert.equal(contextAffordance(sim,1.5,2.5).command,null);
 assert.equal(contextAffordance(sim,7,8).command,null);
 assert.equal(contextAffordance(sim,0,0),null);
});
test('draws four compact corner brackets without filling the map',()=>{
 const calls=[],gfx={lineStyle:(...a)=>calls.push(a),lineBetween:(...a)=>calls.push(a)};
 drawContextAffordance(gfx,{x:2,y:3,color:0x89e5d6},10);
 assert.deepEqual(calls[0],[1.5,0x89e5d6,.85]);
 assert.equal(calls.length,9);
});
