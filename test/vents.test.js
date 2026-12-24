import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {parseLevel,LEVELS} from '../src/levels.js';
import blackEnvelope from '../src/maps/black-envelope.json' with {type:'json'};
// Combat zones are open ground: nobody crawls in, the job is a gunfight.
test('every map has an air vent between two floor tiles',()=>{
 for(const l of LEVELS.filter(l=>!l.combatZone)){assert.ok(l.vents.length>=1,l.id);for(const v of l.vents)for(const e of v.ends)assert.equal(l.grid[Math.floor(e.y)][Math.floor(e.x)],'.',l.id+' '+v.id);}
});
test('crawling through moves the operative to the other grate for 2 AP',()=>{
 const s=makeSim(MAP,{mode:'turns'});s.sealDeployment();const a=s.state.agents[0],[from,to]=s.state.vents[0].ends;
 assert.equal(s.previewVent(0).reason,'none');
 a.x=from.x;a.y=from.y;const plan=s.previewVent(0);assert.equal(plan.ok,true);assert.equal(plan.ap,2);assert.deepEqual(plan.exit,to);
 assert.equal(s.crawl(0),true);assert.equal(a.x,to.x);assert.equal(a.y,to.y);assert.equal(a.ap,4);assert.equal(a.crouch,true);
 assert.equal(s.previewVent(0).ok,true,'and back from the other end');assert.deepEqual(s.previewVent(0).exit,from);
});
test('no crawling with a body, while hacking or short on AP',()=>{
 const s=makeSim(MAP,{mode:'turns'});s.sealDeployment();const a=s.state.agents[0],[from]=s.state.vents[0].ends;a.x=from.x;a.y=from.y;
 a.dragging=0;assert.equal(s.previewVent(0).reason,'busy');a.dragging=null;
 a.ap=1;assert.equal(s.previewVent(0).reason,'budget');
});
test('the loader rejects vents off plain floor',()=>{
 const bad=v=>()=>parseLevel({...blackEnvelope,vents:[v]});
 assert.throws(bad({id:'v',a:[0,0],b:[2,11],rooms:['x','y']}),/plain floor/);
 assert.throws(bad({id:'v',a:[2,11],b:[2,11],rooms:['x','y']}),/coincide/);
 assert.throws(bad({id:'v',a:[2,11],b:[18,3]}),/two rooms/);
});
