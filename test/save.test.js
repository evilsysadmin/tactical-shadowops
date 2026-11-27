import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
const play=(s,turns)=>{for(let i=0;i<turns;i++){s.endTurn();for(let j=0;j<60;j++)s.tick(.05);}};
test('a restored mission is identical and keeps evolving identically',()=>{
 const s=makeSim(MAP,{mode:'turns'});s.sealDeployment();s.select(0);assert.ok(s.order(4.5,4.5));for(let i=0;i<40;i++)s.tick(.05);
 const snap=JSON.parse(JSON.stringify(s.snapshot()));
 const t=makeSim(MAP,{mode:'turns'});assert.equal(t.restore(snap),true);
 assert.equal(JSON.stringify(t.state),JSON.stringify(s.state));
 play(s,5);play(t,5);assert.equal(JSON.stringify(t.state),JSON.stringify(s.state));
});
test('door states survive; realtime missions come back paused',()=>{
 const s=makeSim(MAP);const d=s.doors.values().next().value;d.open=true;s.state.paused=false;
 const t=makeSim(MAP);assert.ok(t.restore(JSON.parse(JSON.stringify(s.snapshot()))));
 assert.equal(t.doors.get(d.x+','+d.y)?.open??[...t.doors.values()].find(o=>o.x===d.x&&o.y===d.y).open,true);
 assert.equal(t.state.paused,true);
});
test('a snapshot from another mission shape or version is refused',()=>{
 const s=makeSim(MAP),snap=s.snapshot();
 assert.equal(makeSim(MAP).restore({...snap,v:99}),false);
 assert.equal(makeSim(MAP).restore({...snap,state:{...snap.state,guards:[]}}),false);
 assert.equal(makeSim(MAP).restore(null),false);
});
