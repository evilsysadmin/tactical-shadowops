import test from 'node:test';
import assert from 'node:assert/strict';
import {movementStanceFor} from '../src/perks.js';
import {movementTilesPerAp,movementCost} from '../src/turns.js';
import {skillBenefit} from '../src/hud.js';
import {makeSim} from '../src/sim.js';

test('trained stealth introduces an intermediate game movement rate without replacing Ghost or carrying rules',()=>{
 const a={crouch:true,skills:{stealth:64},perks:[]};
 const rate=()=>movementTilesPerAp(movementStanceFor(a));
 assert.equal(rate(),1);a.skills.stealth=65;assert.equal(rate(),1.25);
 assert.equal(movementCost({x:0,y:0},[{x:5,y:0}],movementStanceFor(a),()=>null).ap,4);
 assert.match(skillBenefit('stealth',a.skills),/1,25 u\/AP/);
 a.perks=['ghost'];assert.equal(rate(),1.5);
 a.carrying=1;assert.equal(rate(),.5);
 delete a.carrying;a.dragging=0;assert.equal(rate(),.5);
 delete a.dragging;a.crouch=false;assert.equal(rate(),1.5);
});
test('actual move preview and reachable board samples agree for ordinary, trained, Ghost and carrying movement',()=>{
 const map=['###########','#.........#','#.........#','#.........#','###########'];
 const s=makeSim(map,{mode:'turns',patrols:[],objectiveTile:{x:9,y:3}});
 const [a]=s.state.agents;
 Object.assign(a,{ap:4,crouch:true,skills:{...a.skills,stealth:64}});
 const at=x=>[...s.reachableSamples()].filter(Boolean).find(p=>p.x===x&&p.y===1.5);
 const before=JSON.stringify(s.state);
 assert.equal(s.previewMove(7.5,1.5).ok,false);assert.equal(at(7.5),undefined);
 assert.equal(JSON.stringify(s.state),before);
 a.skills.stealth=65;
 assert.equal(s.previewMove(7.5,1.5).ap,4);assert.equal(at(7.5)?.ap,4);
 assert.equal(at(8.5),undefined);
 a.perks=['ghost'];assert.equal(s.previewMove(8.5,1.5).ok,true);assert.equal(at(8.5)?.ap,4);
 a.carrying=1;assert.equal(at(7.5),undefined);
 assert.equal(s.previewMove(4.5,1.5).ap,4);assert.equal(at(4.5)?.ap,4);
});
