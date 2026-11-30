import test from 'node:test';
import assert from 'node:assert/strict';
import {BLACK_ENVELOPE,parseLevel,makeLevel,resolveLevel} from '../src/levels.js';
import {floorKind,ambientLight,drawEnvironment} from '../src/environment.js';
import {interiorPlan,drawInterior} from '../src/interior.js';
import {makeSim} from '../src/sim.js';

test('runtime level drives art and simulation lighting without registry mutation',()=>{
 const level=parseLevel({
  id:'runtime-fixture',name:'Fixture',title:'Fixture',subtitle:'Fixture',button:'fixture',bestKey:'fixture',objectiveRoom:'Archive',exitRoom:'Entry',
  grid:['########','#E.....#','#......#','#...F..#','#.....D#','########'],
  floor:'archive',zones:[{kind:'office',x:1,y:1,w:3,h:3}],
  furniture:[{x:4,y:3,frame:'crate',w:.7,h:.7}],patrols:[],
  lights:[{x:2.5,y:1.5,color:'#ffdb9e',radius:2,strength:.3,zone:'office'}],
  security:{breakers:[{id:'b',x:2.5,y:2.5,zones:['office']}]}
 });
 const sim=makeLevel(level,makeSim);
 assert.equal(resolveLevel(level),level);assert.equal(resolveLevel('missing'),BLACK_ENVELOPE);
 assert.equal(floorKind(2,1,level),'office');assert.equal(floorKind(5,3,level),'archive');
 assert.equal(ambientLight(2.5,1.5,level).alpha,.3);
 assert.ok(sim.lightAt(2.5,1.5)>0);
 sim.state.security.breakers[0].hacked=true;assert.equal(sim.lightAt(2.5,1.5),0);
 assert.equal(interiorPlan(sim.cell,level).props.length,1);
 const g=new Proxy({}, {get:()=> (...args)=>assert.ok(args.every(Number.isFinite))});
 drawEnvironment(g,sim,24);assert.equal(drawInterior(g,sim,24,()=>false),1);
});
