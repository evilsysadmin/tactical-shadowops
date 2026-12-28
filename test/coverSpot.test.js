import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim} from '../src/sim.js';
import {coverLabel,bracedAngle} from '../src/coverSpot.js';
const ROOM=['############','#E.........#','#..........#','#....F.....#','#..........#','#.........D#','############'];
const make=()=>{const sim=makeSim(ROOM,{mode:'turns',thinWalls:[],vents:[],furniture:[{x:5,y:3,frame:'desk',w:.86,h:.7}],objectiveTile:{x:10,y:5},exitTile:{x:1,y:1},patrols:[[[9,3]]],security:{sensors:[],terminals:[],computers:[],alarms:[],breakers:[],locks:[]}});
 const [a,b]=sim.state.agents;Object.assign(a,{x:3.5,y:1.5});Object.assign(b,{x:1.5,y:5.5});Object.assign(sim.state.guards[0],{x:9.5,y:3.5,angle:0});sim.state.selected=0;return sim;};
test('pointing at a desk offers the side away from the visible rival, and ordering there works',()=>{
 const sim=make(),plan=sim.previewCoverAt(5.7,3.2,sim.state.guards);
 assert.equal(plan.ok,true);assert.deepEqual([plan.x,plan.y],[4.5,3.5]);assert.notEqual(plan.cover,'some');
 assert.match(coverLabel(plan),/^Cubrirse tras la mesa · (total|parcial) · \d AP$/);
 assert.ok(sim.order(plan.x,plan.y));for(let i=0;i<120;i++)sim.tick(.05);
 const now=sim.previewCoverAt(5.5,3.5,sim.state.guards);assert.equal(now.reason,'already');assert.equal(coverLabel(now),'Ya estás a cubierto');
});
test('the rival decides the side: from the west, cover is to the east',()=>{
 const sim=make();Object.assign(sim.state.guards[0],{x:1.5,y:3.5});const plan=sim.previewCoverAt(5.5,3.5,sim.state.guards);assert.deepEqual([plan.x,plan.y],[6.5,3.5]);
});
test('without a visible rival the nearest side is offered and nothing hidden is revealed',()=>{
 const sim=make(),a=sim.previewCoverAt(5.5,3.5,[]);Object.assign(sim.state.guards[0],{x:1.5,y:3.5});const b=sim.previewCoverAt(5.5,3.5,[]);
 assert.equal(a.ok,true);assert.equal(a.cover,'unknown');assert.deepEqual([a.x,a.y,a.ap],[b.x,b.y,b.ap]);
});
test('open floor is not cover and an unaffordable object says so',()=>{
 const sim=make();assert.equal(sim.previewCoverAt(7.5,2.5,[]),null);assert.equal(sim.previewCoverAt(NaN,1,[]),null);
 sim.state.agents[0].ap=1;sim.state.agents[0].x=1.5;assert.equal(sim.previewCoverAt(5.5,3.5,sim.state.guards).reason,'far');
});
test('walls and corners are cover too, by pointing at them or at the floor beside them',()=>{
 // A pillar at (6,3): solid wall in the open.
 const PILLAR=ROOM.map((r,y)=>y===3?'#.....#....#':r),s=makeSim(PILLAR,{mode:'turns',thinWalls:[],vents:[],furniture:[],objectiveTile:{x:10,y:5},exitTile:{x:1,y:1},patrols:[[[9,3]]]});
 Object.assign(s.state.agents[0],{x:3.5,y:1.5});Object.assign(s.state.agents[1],{x:1.5,y:5.5});Object.assign(s.state.guards[0],{x:9.5,y:3.5,angle:0});s.state.selected=0;
 const wall=s.previewCoverAt(6.5,3.5,s.state.guards);assert.equal(wall.ok,true);assert.equal(wall.x,5.5);assert.match(coverLabel(wall),/^Cubrirse tras la pared · total/);
 const floor=s.previewCoverAt(5.5,3.5,s.state.guards);assert.equal(floor.ok,true);assert.deepEqual([floor.x,floor.y],[5.5,3.5]);assert.deepEqual(floor.object,{x:6.5,y:3.5,wall:true});
 assert.equal(s.previewCoverAt(7.5,3.5,s.state.guards),null,'the exposed side is just floor');assert.equal(s.previewCoverAt(6.5,3.5,[]),null,'without a rival in view a wall is just a wall');
});

test('someone sent behind a desk stays down there looking at the rival, until they leave',()=>{
 const sim=make(),a=sim.state.agents[0];
 assert.ok(sim.takeCover(5.7,3.2,sim.state.guards));assert.equal(bracedAngle(a),null,'still on the way');
 for(let i=0;i<120;i++)sim.tick(.05);
 assert.ok(Math.abs(bracedAngle(a))<1e-9,'over the desk, towards the east');assert.equal(a.crouch,false,'looks only: the stance rules do not change');
 sim.state.turn.stage='player';a.ap=5;assert.ok(sim.order(4.5,1.5));assert.equal(a.brace,undefined);
});
test('without a visible rival they look at the furniture, and already being there also gets them down for free',()=>{
 const sim=make(),a=sim.state.agents[0];Object.assign(a,{x:4.5,y:3.5});const ap=a.ap;
 assert.equal(sim.previewCoverAt(5.5,3.5,[]).reason,'already');assert.ok(sim.takeCover(5.5,3.5,[]));
 assert.equal(a.ap,ap);assert.ok(Math.abs(bracedAngle(a))<1e-9);a.hp=0;assert.equal(bracedAngle(a),null);
 assert.equal(sim.takeCover(7.5,2.5,[]),false);
});

test('the pointed side is the one taken, round the end of whatever is packed together',()=>{
 const sim=makeSim(['############','#E.........#','#..........#','#...FF.....#','#..........#','#.........D#','############'],{mode:'turns',thinWalls:[],vents:[],furniture:[{x:4,y:3,frame:'crate',w:.76,h:.76},{x:5,y:3,frame:'crate',w:.76,h:.76}],objectiveTile:{x:10,y:5},exitTile:{x:1,y:1},patrols:[[[9,1]]],security:{sensors:[],terminals:[],computers:[],alarms:[],breakers:[],locks:[]}});
 const [a,b]=sim.state.agents;Object.assign(a,{x:5.5,y:2.5});Object.assign(b,{x:1.5,y:5.5});sim.state.selected=0;
 const at=(x,y,g=[])=>{const p=sim.previewCoverAt(x,y,g);return [p.reason,p.x,p.y];};
 assert.deepEqual(at(5.2,3.5),[null,3.5,3.5]);assert.deepEqual(at(5.8,3.5),[null,6.5,3.5]);assert.deepEqual(at(5.5,3.8),[null,5.5,4.5]);assert.deepEqual(at(5.5,3.2),['already',5.5,2.5]);
 const g=Object.assign(sim.state.guards[0],{x:1.5,y:3.5});const safe=sim.previewCoverAt(5.2,3.5,[g]);assert.notEqual(safe.x,3.5,'never sent to the side a rival is looking at');
 assert.ok(sim.takeCover(5.2,3.5,[]));for(let i=0;i<160;i++)sim.tick(.05);assert.deepEqual([a.x,a.y],[3.5,3.5]);assert.ok(Math.abs(bracedAngle(a))<.01,'facing the crate');
});

test('furniture built into a wall offers cover like any other, side included',()=>{
 const sim=makeSim(['############','#E.........#','#..........#','#...##.....#','#..........#','#.........D#','############'],{mode:'turns',thinWalls:[],vents:[],furniture:[],builtins:[{x:4,y:3,frame:'crate'},{x:5,y:3,frame:'cabinet'}],objectiveTile:{x:10,y:5},exitTile:{x:1,y:1},patrols:[[[9,1]]],security:{sensors:[],terminals:[],computers:[],alarms:[],breakers:[],locks:[]}});
 const [a,b]=sim.state.agents;Object.assign(a,{x:5.5,y:2.5});Object.assign(b,{x:1.5,y:5.5});sim.state.selected=0;
 const plan=sim.previewCoverAt(5.2,3.5,[]);assert.deepEqual([plan.ok,plan.x,plan.y],[true,3.5,3.5]);assert.match(coverLabel(plan),/tras la caja/);
 assert.equal(sim.previewCoverAt(0.5,3.5,[]),null,'a bare wall is still just a wall');
});
