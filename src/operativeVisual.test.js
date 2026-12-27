import test from 'node:test';
import assert from 'node:assert/strict';
import {operativeVisual,drawOperativeSelection,FEET,nameplateScale,nameplatePlacement,plateWallShare,NAMEPLATE_WALL_LIMIT} from './operativeVisual.js';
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
 const calls=[],gfx=Object.fromEntries(['lineStyle','strokeEllipse','beginPath','moveTo','lineTo','strokePath'].map(k=>[k,(...args)=>calls.push([k,...args])]));
 drawOperativeSelection(gfx,10,20,operativeVisual(0,true,agent),true);
 assert.deepEqual(calls.at(-1),['strokeEllipse',10,20+FEET,44,21],'on the floor, around the feet');
 calls.length=0;
 drawOperativeSelection(gfx,10,20,operativeVisual(1,false,agent),false);
 assert.deepEqual([...new Set(calls.map(c=>c[0]))],['lineStyle','beginPath','moveTo','lineTo','strokePath']);
 assert.ok(calls.filter(c=>c.length===3&&c[0].endsWith('To')).every(c=>c[2]>20+FEET),'only the near side of the ring');
 assert.equal(nameplateScale(1),1);assert.equal(nameplateScale(2.5),.5);
});

test('nameplates move above an operative when a unit stands just below',async()=>{
 const {nameplatePlacement,NAMEPLATE_OFFSET}=await import('./operativeVisual.js');
 assert.deepEqual(nameplatePlacement(100,100,[]),{y:100+NAMEPLATE_OFFSET,originY:0});
 assert.deepEqual(nameplatePlacement(100,100,[{x:110,y:140}]),{y:100-NAMEPLATE_OFFSET,originY:1},'teammate below');
 assert.deepEqual(nameplatePlacement(100,100,[{x:180,y:140}]),{y:100+NAMEPLATE_OFFSET,originY:0},'a unit off to the side does not matter');
 assert.deepEqual(nameplatePlacement(100,100,[{x:100,y:140},{x:100,y:60}]),{y:100+NAMEPLATE_OFFSET,originY:0},'boxed in: keep the usual place');
});

test('a wide nameplate steps aside for a unit further off to the side',async()=>{
 const {nameplatePlacement,NAMEPLATE_OFFSET}=await import('./operativeVisual.js');
 const teammate=[{x:156,y:156}];
 assert.equal(nameplatePlacement(100,100,teammate).originY,0,'a bare name clears a teammate 56 px away');
 assert.deepEqual(nameplatePlacement(100,100,teammate,{width:142,height:24}),{y:100-NAMEPLATE_OFFSET,originY:1},'the wide immersive plate would cover them');
 assert.equal(nameplatePlacement(100,100,[{x:260,y:156}],{width:142,height:24}).originY,0,'beyond the plate width it stays below');
});

test('a nameplate climbs above when furniture fills the space below',()=>{
 const S=32,wall=new Set(['2,3']),solid=(cx,cy)=>wall.has(cx+','+cy);
 // Operative in cell (2,2): the plate below (y=80+29) lands on wall cell (2,3).
 assert.ok(plateWallShare(80,109,60,14,solid,S)>NAMEPLATE_WALL_LIMIT);
 assert.deepEqual(nameplatePlacement(80,80,[],{width:60,height:14,solid,cell:S}),{y:51,originY:1});
 // Open floor below keeps the default.
 assert.deepEqual(nameplatePlacement(80,40,[],{width:60,height:14,solid,cell:S}),{y:69,originY:0});
 // Without map data nothing changes.
 assert.deepEqual(nameplatePlacement(80,80,[],{width:60,height:14}),{y:109,originY:0});
});
test('walls never push a nameplate onto a unit, and a worse spot above is refused',()=>{
 const S=32,solid=(cx,cy)=>cy===3||cy===1;
 assert.deepEqual(nameplatePlacement(80,80,[{x:80,y:40}],{width:60,height:14,solid,cell:S}),{y:109,originY:0});
 assert.deepEqual(nameplatePlacement(80,80,[],{width:60,height:14,solid,cell:S}),{y:109,originY:0});
});
test('wall share is the covered fraction of the plate',()=>{
 const all=()=>true,none=()=>false;
 assert.equal(plateWallShare(50,10,40,10,all,16),1);
 assert.equal(plateWallShare(50,10,40,10,none,16),0);
 assert.equal(plateWallShare(32,0,32,16,(cx)=>cx===2,16),.5);
});

test('two names in adjacent squares never overlap, even when boxed in',()=>{
 const size={width:142,height:24},place=(x,y,others,plates)=>{const p=nameplatePlacement(x,y,others,{...size,plates}),row={x,top:p.y-p.originY*size.height,...size};plates.push(row);return row;};
 const apart=(a,b)=>Math.abs(a.x-b.x)>=(a.width+b.width)/2||a.top+a.height<=b.top||b.top+b.height<=a.top;
 for(const [dx,dy] of [[40,0],[-40,0],[0,40],[0,-40],[40,40],[-40,40],[80,0],[4,0]])for(const extra of [[],[{x:120,y:160}],[{x:120,y:160},{x:120,y:40}]]){
  const plates=[],a={x:100,y:100},b={x:100+dx,y:100+dy},one=place(a.x,a.y,[b,...extra],plates),two=place(b.x,b.y,[a,...extra],plates);
  assert.ok(apart(one,two),dx+','+dy+' with '+extra.length+' rivals');
 }
});
