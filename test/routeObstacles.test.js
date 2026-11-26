import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {makeLab} from '../src/lab.js';
import {makeWarehouse} from '../src/warehouse.js';
import {segmentInterval} from '../src/geometry.js';
test('turn previews never draw a route through walls, partitions or furniture',()=>{
 for(const make of [()=>makeSim(MAP,{mode:'turns'}),()=>makeLab({mode:'turns'}),()=>makeWarehouse({mode:'turns'})]){
  const s=make(),a=s.state.agents[0];s.state.guards=[];a.ap=99;
  for(let y=.25;y<s.h;y+=.75)for(let x=.25;x<s.w;x+=.75){
   const p=s.previewMove(x,y);if(!p?.route?.length)continue;let prev={x:a.x,y:a.y};
   for(const q of p.route){for(const o of s.geometry.obstacles){const iv=segmentInterval(prev,q,o,0);assert.ok(!(iv&&iv[1]>1e-6&&iv[0]<1-1e-6),JSON.stringify({x,y,o}));}prev=q;}
  }
 }
});
test('closed doors on a route are listed as actions with their AP cost',()=>{
 const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0];s.state.guards=[];
 const p=s.previewMove(4.5,7.5);assert.ok(p.ok);
 assert.deepEqual(p.obstacles.map(o=>[o.kind,o.x,o.y,o.ap]),[['door',4.5,6.5,1]]);assert.equal(p.doors,1);
 s.doorAt(4,6).open=true;assert.deepEqual(s.previewMove(4.5,7.5).obstacles,[]);
});
test('a stationary guard in the way blocks the route and is marked; order is refused',()=>{
 const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0];
 s.state.guards=[{...s.state.guards[0],x:5.5,y:1.5,hp:100}];a.x=2.5;a.y=1.5;
 const p=s.previewMove(8.5,1.5);assert.equal(p.ok,false);assert.equal(p.reason,'occupied');
 assert.equal(p.obstacles.at(-1).kind,'guard');
 assert.equal(s.order(8.5,1.5),false);assert.match(s.state.message,/vigilante bloquea/);assert.equal(a.ap,6);
 s.state.guards[0].hp=0;assert.ok(s.previewMove(8.5,1.5).ok);
});
