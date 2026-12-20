import test from 'node:test';
import assert from 'node:assert/strict';
import {floorMacro,FLOOR_MACRO} from '../src/environment.js';

const S=48,area=(fn)=>{for(let y=0;y<24;y++)for(let x=0;x<32;x++)fn(x,y);};
const shadeOf=(kind,x,y)=>{const r=floorMacro(kind,x,y,S).find(m=>m.type==='rect');return !r?0:(r.color===0x070c0f?-r.alpha:r.alpha/.55);};

test('floor macro marks are deterministic and stay inside their tile',()=>{
 area((x,y)=>{
  const a=floorMacro('concrete',x,y,S);assert.deepEqual(a,floorMacro('concrete',x,y,S));
  for(const m of a){
   assert.ok(m.alpha>0&&m.alpha<=.5);
   if(m.type==='rect')assert.deepEqual(m.rect,[0,0,S,S]);
   if(m.type==='path')for(const [px,py] of m.points){assert.ok(px>=0&&px<=S&&py>=0&&py<=S+1);}
   if(m.type==='ellipse'){const [cx,cy]=m.at;assert.ok(cx>0&&cx<S&&cy>0&&cy<S);}
  }
 });
});

test('stains appear only on hard floors and cracks only in concrete, sparingly',()=>{
 const count=(kind,type)=>{let n=0;area((x,y)=>{n+=floorMacro(kind,x,y,S).filter(m=>m.type===type).length;});return n;};
 for(const kind of ['office','archive','datacenter','cleanroom']){assert.equal(count(kind,'ellipse'),0,kind+' has no stains');assert.equal(count(kind,'path'),0,kind+' has no cracks');}
 assert.equal(count('service','path'),0,'service floors are not cracked');
 const tiles=32*24,stains=count('concrete','ellipse')/2,cracks=count('concrete','path')/2;
 assert.ok(stains>0&&stains<tiles*FLOOR_MACRO.stainChance*1.6,'stains '+stains);
 assert.ok(cracks>0&&cracks<tiles*FLOOR_MACRO.crackChance*1.6,'cracks '+cracks);
});

test('the large-scale shade is gentle and has no visible block edges',()=>{
 let low=0,high=0;
 area((x,y)=>{
  const v=shadeOf('office',x,y);assert.ok(Math.abs(v)<=FLOOR_MACRO.shade+1e-9);
  low=Math.min(low,v);high=Math.max(high,v);
  if(x<31)assert.ok(Math.abs(v-shadeOf('office',x+1,y))<=FLOOR_MACRO.shade*.6,'step at '+x+','+y);
  if(y<23)assert.ok(Math.abs(v-shadeOf('office',x,y+1))<=FLOOR_MACRO.shade*.6,'step at '+x+','+y);
 });
 assert.ok(low<-.01&&high>.01,'the shade actually varies across the room');
});

test('the premium canvas adapter supports every primitive the environment uses',async()=>{
 const {canvasMaterialGraphics}=await import('../src/environmentAtlas.js');
 const {drawEnvironment}=await import('../src/environment.js');
 const {MAP,makeSim}=await import('../src/sim.js');
 const calls=new Set();
 const ctx=new Proxy({},{get:(_,k)=>(...args)=>{calls.add(k);},set:()=>true});
 const image={width:4*256,height:3*256};
 const g=canvasMaterialGraphics(ctx,image);
 // A missing method here would throw inside the bake's try and silently drop
 // the premium floor textures in the game.
 assert.doesNotThrow(()=>drawEnvironment(g,makeSim(MAP),48,{materials:true}));
 assert.ok(calls.has('ellipse'),'stains are painted through the adapter');
});
