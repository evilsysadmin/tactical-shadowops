import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim} from '../src/sim.js';
import {coverLabel} from '../src/coverSpot.js';
const ROOM=['################','#E.............#','#..............#','#......FF......#','#..............#','#.............D#','################'];
const make=()=>makeSim(ROOM,{mode:'turns',thinWalls:[],furniture:[],vents:[],objectiveTile:{x:14,y:5},exitTile:{x:1,y:1},patrols:[[[2,3]]],security:null});
test('two crates together shelter as one, whichever is pointed at',()=>{
 const sim=make(),[a,b]=sim.state.agents,g=sim.state.guards[0];a.x=10.5;a.y=2.5;a.ap=6;b.x=1.5;b.y=5.5;g.x=2.5;g.y=3.5;sim.state.selected=0;
 for(const x of [7.5,8.5]){const plan=sim.previewCoverAt(x,3.5,[g]);assert.ok(plan?.ok,'crate at '+x+' '+plan?.reason);assert.equal(plan.exposed,0);assert.ok(plan.x>8.9);}
 assert.ok(sim.takeCover(7.5,3.5,[g]));for(let i=0;i<200&&a.route.length;i++)sim.tick(.05);assert.ok(a.x>8.9);assert.ok(a.brace);
});
test('a crate too far says how much is missing',()=>{
 const sim=make(),[a,b]=sim.state.agents,g=sim.state.guards[0];a.x=13.5;a.y=3.5;a.ap=1;b.x=1.5;b.y=5.5;g.x=2.5;g.y=3.5;sim.state.selected=0;
 const plan=sim.previewCoverAt(8.5,3.5,[g]);assert.equal(plan.reason,'far');assert.ok(plan.missing>0);assert.match(coverLabel(plan),/te faltan? \d+ AP/);
});
