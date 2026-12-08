import test from 'node:test';import assert from 'node:assert/strict';import {MAP,makeSim} from '../src/sim.js';import {interiorPlan,drawInterior,furnitureShadowLayers,furnitureFinish,furnitureBaseLayers} from '../src/interior.js';
test('seventeen pieces occupy eighteen already blocked tiles including the wide desk',()=>{const s=makeSim(MAP),{props}=interiorPlan(s.cell);assert.equal(props.length,17);const covered=props.flatMap(p=>Array.from({length:p.span||1},(_,n)=>({x:p.x+n,y:p.y,mounted:p.mounted})));assert.equal(covered.length,18);assert.equal(new Set(covered.map(p=>p.x+','+p.y)).size,18);for(const p of covered){assert.equal(s.cell(p.x,p.y),p.mounted?'#':'F');assert.equal(s.opaque(p.x,p.y),true);}assert.equal(props.find(p=>p.frame==='largeDesk').span,2);});
test('wide prop is omitted if either footprint becomes walkable',()=>{const s=makeSim(MAP);assert.equal(interiorPlan((x,y)=>x===15&&y===5?'.':s.cell(x,y)).props.some(p=>p.frame==='largeDesk'),false);});
test('decorations are clipped to map and do not alter state',()=>{const s=makeSim(MAP),before=JSON.stringify(s.state);let count=0;const g=new Proxy({},{get:()=> (...args)=>assert.ok(args.every(Number.isFinite))});assert.equal(drawInterior(g,s,48,()=>{count++;return false;}),17);assert.equal(count,17);assert.equal(JSON.stringify(s.state),before);assert.equal(interiorPlan(()=>'.').props.length,0);});

test('room-specific flat details stay on clear floor and never claim obstacles',()=>{
 const s=makeSim(MAP),{details}=interiorPlan(s.cell);
 assert.ok(details.length>=18);assert.equal(new Set(details.map(p=>p.kind)).size,6);
 for(const p of details){assert.equal(s.cell(p.x,p.y),'.');assert.equal(s.geometry.blocked(p.x+.5,p.y+.5,'navigation'),false);assert.ok(!s.state.agents.some(a=>Math.floor(a.x)===p.x&&Math.floor(a.y)===p.y));}
 assert.equal(interiorPlan(()=> '#').details.length,0);
 const removed=details[0];assert.equal(interiorPlan((x,y)=>x===removed.x&&y===removed.y?'F':s.cell(x,y)).details.length,details.length-1);
});

test('furniture contact shadows use bounded layered opacity at different scales',()=>{
 const sim=makeSim(MAP);
 for(const bounds of sim.geometry.obstacles.filter(o=>o.kind==='furniture'))for(const S of [24,48,96]){
  const layers=furnitureShadowLayers(bounds,S);
  assert.equal(layers.length,3);
  assert.ok(layers[0].alpha<layers[1].alpha&&layers[1].alpha<layers[2].alpha);
  for(const {rect:[x,y,w,h]} of layers){
   const left=Math.floor(bounds.x)*S,top=Math.floor(bounds.y)*S;
   assert.ok(w>0&&h>0);
   assert.ok(x>=left&&y>=top&&x+w<=left+S+1e-8&&y+h<=top+S+1e-8);
  }
  assert.ok(layers[0].rect[2]>=layers[2].rect[2]);
  assert.ok(layers[0].rect[3]>=layers[2].rect[3]);
 }
});

test('static furniture finishes are distinct, deterministic and footprint bounded',()=>{
 const frames=['desk','largeDesk','crate','cabinet','server','lowCabinet'];
 for(const frame of frames)for(const variant of [0,1]){
  const marks=furnitureFinish(frame,variant);assert.deepEqual(marks,furnitureFinish(frame,variant));assert.ok(marks.length>=8);
  for(const {rect:[x,y,w,h],alpha,color} of marks){assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=1+1e-8&&y+h<=1+1e-8);assert.ok(alpha>0&&alpha<=1);assert.ok(Number.isInteger(color));}
 }
 assert.notDeepEqual(furnitureFinish('crate',0),furnitureFinish('crate',1));
 assert.notDeepEqual(furnitureFinish('crate'),furnitureFinish('desk'));
 assert.notDeepEqual(furnitureFinish('server'),furnitureFinish('cabinet'));
});
test('premium furniture retains the existing callback and does not draw fallback finish',()=>{
 const s=makeSim(MAP),before=JSON.stringify(s.state);let fallback=0,premium=0,accepted=0;
 const counter=fn=>new Proxy({},{get:()=>fn});
 drawInterior(counter(()=>fallback++),s,48,()=>false);
 drawInterior(counter(()=>premium++),s,48,()=>{accepted++;return true;});
 assert.equal(accepted,17);assert.ok(fallback>premium);assert.equal(JSON.stringify(s.state),before);
});

test('raised furniture bases stay entirely within real collision bounds at each scale',()=>{
 const s=makeSim(MAP);
 for(const b of s.geometry.obstacles.filter(o=>o.kind==='furniture'))for(const S of [24,48,96]){
  const layers=furnitureBaseLayers(b,S);assert.equal(layers.length,6);
  assert.deepEqual(layers[0].rect,[b.x*S,b.y*S,b.w*S,b.h*S]);
  for(const {rect:[x,y,w,h],alpha,color} of layers){
   assert.ok(w>0&&h>0);assert.ok(x>=b.x*S-1e-8&&y>=b.y*S-1e-8&&x+w<=(b.x+b.w)*S+1e-8&&y+h<=(b.y+b.h)*S+1e-8);
   assert.ok(alpha>0&&alpha<=1&&Number.isInteger(color));
  }
  assert.notEqual(layers[1].color,layers[4].color);
 }
});
