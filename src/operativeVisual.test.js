import test from 'node:test';
import assert from 'node:assert/strict';
import {operativeVisual,drawOperativeSelection} from './operativeVisual.js';
const agent={name:'Vega',hp:100};
test('active operatives have distinct accent colors and stronger selection cues',()=>{
 const a=operativeVisual(0,true,agent),b=operativeVisual(1,true,{...agent,name:'Echo'}),idle=operativeVisual(0,false,agent);
 assert.notEqual(a.ringColor,b.ringColor);
 assert.ok(a.ringAlpha>idle.ringAlpha);
 assert.ok(a.ringWidth>idle.ringWidth);
 assert.ok(a.alpha>idle.alpha);
 assert.equal(a.label,'VEGA');
});
test('real synchronization and downed states remain explicit',()=>{
 assert.equal(operativeVisual(0,false,{...agent,waiting:true}).label,'VEGA · LISTO');
 assert.equal(operativeVisual(0,false,{...agent,holdAt:{x:1,y:2}}).label,'VEGA · ESPERA');
 const down=operativeVisual(0,false,{...agent,hp:0,waiting:true});
 assert.equal(down.label,'VEGA · ABATIDO');
 assert.equal(down.alpha,1);
});
test('complete ring distinguishes selection from a small teammate identity arc',()=>{
 const calls=[],gfx=Object.fromEntries(['lineStyle','strokeCircle','beginPath','arc','strokePath'].map(k=>[k,(...args)=>calls.push([k,...args])]));
 drawOperativeSelection(gfx,10,20,operativeVisual(0,true,agent),true);
 assert.deepEqual(calls.at(-1),['strokeCircle',10,20,21]);
 calls.length=0;
 drawOperativeSelection(gfx,10,20,operativeVisual(1,false,agent),false);
 assert.deepEqual(calls.map(c=>c[0]),['lineStyle','beginPath','arc','strokePath']);
});

test('nameplates move above an operative when a unit stands just below',async()=>{
 const {nameplatePlacement,NAMEPLATE_OFFSET}=await import('./operativeVisual.js');
 assert.deepEqual(nameplatePlacement(100,100,[]),{y:100+NAMEPLATE_OFFSET,originY:0});
 assert.deepEqual(nameplatePlacement(100,100,[{x:110,y:140}]),{y:100-NAMEPLATE_OFFSET,originY:1},'teammate below');
 assert.deepEqual(nameplatePlacement(100,100,[{x:180,y:140}]),{y:100+NAMEPLATE_OFFSET,originY:0},'a unit off to the side does not matter');
 assert.deepEqual(nameplatePlacement(100,100,[{x:100,y:140},{x:100,y:60}]),{y:100+NAMEPLATE_OFFSET,originY:0},'boxed in: keep the usual place');
});
