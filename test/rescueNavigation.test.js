import test from 'node:test';
import assert from 'node:assert/strict';
import {geometryFromMap} from '../src/geometry.js';
import {makeNavigator} from '../src/navigation.js';
import {makeSim} from '../src/sim.js';
import {createRescueTarget,followRescueTarget} from '../src/rescueTarget.js';

const map=['#########','#...#...#','#...+...#','#...#...#','#.......#','#.......#','#########'];
const point=(x,y)=>({x,y});
test('physical walk crosses an open door while ordinary shortcut semantics are unchanged',()=>{
 const door={x:4,y:2,open:false},geometry=geometryFromMap(map,new Map([['4,2',door]]));
 const a=point(3.5,2.5),b=point(5.5,2.5);
 assert.equal(geometry.clearWalk(a,b),false);
 door.open=true;
 assert.equal(geometry.clearWalk(a,b),true);
 assert.equal(geometry.clearTravel(a,b),false);
 door.open=false;
 assert.equal(geometry.clearWalk(a,b),false);
});
test('rescue target follows a routed detour without passing through walls',()=>{
 const geometry=geometryFromMap(map,new Map([['4,2',{x:4,y:2,open:false}]]));
 const navigator=makeNavigator({clearTravel:geometry.clearWalk},9,7);
 const target={...createRescueTarget({id:'witness',name:'Testigo',x:3.5,y:2.5}),released:true,leader:0};
 const leader={x:5.5,y:2.5,hp:100};
 assert.equal(geometry.clearWalk(target,leader),false);
 let detour=false;
 for(let i=0;i<100;i++){
  const before=point(target.x,target.y);
  followRescueTarget(target,[leader],.2,geometry.clearWalk,navigator.find);
  assert.ok(geometry.clearWalk(before,target),'physical path must remain walkable');
  if(target.y>4.1)detour=true;
  if(Math.hypot(target.x-leader.x,target.y-leader.y)<=.651)break;
 }
 assert.equal(detour,true);
 assert.ok(Math.hypot(target.x-leader.x,target.y-leader.y)<=.651);
});
test('a closed sole passage blocks the target until the door is actually open',()=>{
 const grid=['#########','#...#...#','#...+...#','#...#...#','#########'];
 const door={x:4,y:2,open:false},geometry=geometryFromMap(grid,new Map([['4,2',door]]));
 const target={...createRescueTarget({id:'witness',name:'Testigo',x:3.5,y:2.5}),released:true,leader:0},leader={x:5.5,y:2.5,hp:100};
 const find=(a,b)=>makeNavigator({clearTravel:geometry.clearWalk},9,5).find(a,b);
 followRescueTarget(target,[leader],.4,geometry.clearWalk,find);
 assert.equal(target.x,3.5);
 door.open=true;followRescueTarget(target,[leader],.4,geometry.clearWalk,find);
 assert.ok(target.x>3.5);
});
test('simulation escort does not use a vent and remains independent of ordinary missions',()=>{
 const grid=['#########',...Array.from({length:5},()=> '#.......#'),'#########'];
 const vents=[{id:'duct',ends:[{x:2.5,y:1.5,room:'A'},{x:6.5,y:4.5,room:'B'}]}];
 const config={mode:'turns',patrols:[],vents};
 const ordinary=makeSim(grid,config);
 assert.equal(ordinary.previewVent(0).ok,true);
 const sim=makeSim(grid,{...config,rescue:{id:'witness',name:'Testigo',x:3.5,y:1.5}});
 assert.equal(sim.escortRescue(0),true);
 assert.equal(sim.previewVent(0).ok,false);
 assert.equal(sim.crawl(0),false);
 assert.equal(sim.state.agents[0].x,2.5);
});
