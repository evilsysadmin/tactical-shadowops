import test from 'node:test';import assert from 'node:assert/strict';import {doorVisual,drawDoor,drawBeacon,ambientPulse,extractionVisual,refreshBeacon} from '../src/sceneryFx.js';import {MAP,makeSim} from '../src/sim.js';
test('door visual follows authoritative state and preserves closed indication until open',()=>{const a=doorVisual({open:false,progress:0},.38),b=doorVisual({open:false,progress:.2},.38),c=doorVisual({open:true,progress:0},.38);assert.equal(a.length,36);assert.ok(b.length>0&&b.length<a.length);assert.equal(c.length,0);assert.equal(doorVisual({open:false,progress:1},.38).fraction,.88);});
test('ambient motion is bounded and reduced motion constant',()=>{for(let t=0;t<10;t+=.1){assert.ok(ambientPulse(t)>=0&&ambientPulse(t)<=1);assert.equal(ambientPulse(t,true),.5);}});
test('scenery draw does not mutate simulation and emits valid geometry',()=>{const s=makeSim(MAP),before=JSON.stringify(s.state),doors=JSON.stringify([...s.doors]);let calls=0;const g=new Proxy({},{get:()=> (...args)=>{assert.ok(args.every(Number.isFinite));calls++;}});for(const d of s.doors.values())drawDoor(g,d,d.x===10,48,s.doorTime);drawBeacon(g,s,48,1);assert.ok(calls>20);assert.equal(JSON.stringify(s.state),before);assert.equal(JSON.stringify([...s.doors]),doors);});

test('extraction palette reflects mandatory objectives and never requires optional intelligence',()=>{const s=makeSim(MAP);assert.equal(extractionVisual(s).ready,false);s.state.carrier=0;assert.equal(extractionVisual(s).ready,true);s.level={requiresIntel:true};s.state.intel={collected:false};assert.equal(extractionVisual(s).ready,false);s.state.intel.collected=true;assert.equal(extractionVisual(s).ready,true);s.state.carrier=null;assert.equal(extractionVisual(s).ready,false);});
test('extraction footprint is cached until objective readiness or scenario changes',()=>{const s=makeSim(MAP);let clears=0;const g=new Proxy({},{get:(_,key)=>key==='clear'?()=>clears++:()=>{}});assert.equal(refreshBeacon(g,s,48),true);assert.equal(refreshBeacon(g,s,48),false);s.state.carrier=0;assert.equal(refreshBeacon(g,s,48),true);assert.equal(refreshBeacon(g,s,48),false);assert.equal(refreshBeacon(g,makeSim(MAP),48),true);assert.equal(clears,3);});

test('closed, moving and open doors have distinct geometry without exposing electronic lock metadata',()=>{
 const closed={x:2,y:3,open:false,progress:0},opening={...closed,progress:.2},open={...closed,open:true};
 assert.deepEqual([closed,opening,open].map(d=>doorVisual(d,.38).state),['closed','opening','open']);
 const trace=(door,vertical)=>{const calls=[];const g=new Proxy({},{get:(_,key)=>(...args)=>{assert.ok(args.every(Number.isFinite));if(key==='fillRect'){const [x,y,w,h]=args;assert.ok(w>=0&&h>=0);assert.ok(x>=96&&y>=144&&x+w<=144+1e-8&&y+h<=192+1e-8);}calls.push([key,...args]);}});drawDoor(g,door,vertical,48,.38);return calls;};
 for(const vertical of [false,true]){
  const a=trace(closed,vertical),b=trace(opening,vertical),c=trace(open,vertical);
  assert.notDeepEqual(a,b);assert.notDeepEqual(b,c);assert.notDeepEqual(a,c);
  assert.deepEqual(trace({...closed,locked:true},vertical),a,'no additional lock intelligence is exposed');
 }
});
