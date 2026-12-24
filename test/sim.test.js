import test from 'node:test';import assert from 'node:assert/strict';import {MAP,makeSim} from '../src/sim.js';
test('mission map is rectangular and objective reachable',()=>{const g=makeSim(MAP);assert.ok(MAP.every(r=>r.length===20));assert.ok(g.path(g.state.agents[0],g.objective).length>1);assert.equal(g.order(0,0),false);assert.equal(g.sight({x:9.5,y:2.5},{x:11.5,y:2.5}),false);});
test('pause and movement',()=>{const g=makeSim(MAP);assert.ok(g.order(5.5,1.5));g.tick(.1);assert.equal(g.state.agents[0].x,2.5);g.state.paused=false;g.tick(.1);assert.ok(g.state.agents[0].x>2.5);});
test('objective and extraction',()=>{const g=makeSim(MAP);g.state.paused=false;Object.assign(g.state.agents[0],g.objective);g.tick(.01);assert.equal(g.state.carrier,0);g.state.agents.forEach(a=>Object.assign(a,g.exit));g.tick(.01);assert.equal(g.state.phase,'won');});
test('detection triggers combat without ending mission',()=>{const g=makeSim(MAP);g.state.paused=false;g.state.guards=[{x:4.5,y:1.5,angle:Math.PI,points:[[4,1]],index:0,route:[]}];g.state.agents[0].exposure=.99;g.tick(.1);assert.equal(g.state.phase,'active');assert.equal(g.state.compromised,true);assert.equal(g.state.guards[0].engaged,true);});
test('append keeps route and records successive waypoints',()=>{const g=makeSim(MAP);assert.ok(g.order(5.5,1.5));const first=g.state.agents[0].route.slice();assert.ok(g.order(8.5,1.5,true));assert.deepEqual(g.state.agents[0].route.slice(0,first.length),first);assert.equal(g.state.agents[0].waypoints.length,2);assert.deepEqual(g.state.agents[0].route.at(-1),{x:8.5,y:1.5});});
test('group destinations are distinct and failed orders preserve plans',()=>{const g=makeSim(MAP);g.select(-1);assert.ok(g.order(5.5,1.5));const [a,b]=g.state.agents;assert.notDeepEqual(a.route.at(-1),b.route.at(-1));const routes=g.state.agents.map(a=>structuredClone(a.route));assert.equal(g.order(0,0,true),false);assert.deepEqual(g.state.agents.map(a=>a.route),routes);});
test('individual stealth and mixed group toggle',()=>{const g=makeSim(MAP);g.toggleCrouch();assert.deepEqual(g.state.agents.map(a=>a.crouch),[true,false]);g.select(-1);g.toggleCrouch();assert.deepEqual(g.state.agents.map(a=>a.crouch),[true,true]);g.toggleCrouch();assert.deepEqual(g.state.agents.map(a=>a.crouch),[false,false]);});
test('stop affects only selected agents',()=>{const g=makeSim(MAP);g.select(-1);g.order(5.5,1.5);g.select(0);g.stop();assert.equal(g.state.agents[0].route.length,0);assert.equal(g.state.agents[0].waypoints.length,0);assert.ok(g.state.agents[1].route.length);});
test('stealth speed and detection range are per agent',()=>{const g=makeSim(MAP);g.toggleCrouch();const guard={x:5.5,y:1.5,angle:Math.PI};const a={x:2,y:1.5,crouch:true};assert.equal(g.sees(guard,a),false);a.crouch=false;assert.equal(g.sees(guard,a),true);g.state.guards=[];g.select(0);g.order(6.5,1.5);g.select(1);g.order(8.5,2.5);g.state.paused=false;g.tick(.1);assert.ok(Math.abs(g.state.agents[0].x-2.595)<1e-6);assert.ok(Math.abs(g.state.agents[1].x-3.765)<1e-6);});

test('closed doors block sight but are included in planned routes',()=>{const g=makeSim(MAP);assert.equal(g.doorAt(10,4).open,false);assert.equal(g.sight({x:9.5,y:4.5},{x:11.5,y:4.5}),false);assert.ok(g.path({x:9.5,y:4.5},{x:11.5,y:4.5}).some(p=>p.x===10.5&&p.y===4.5));});
test('crossing a closed door waits in running time and opens it',()=>{const g=makeSim(MAP),a=g.state.agents[0],d=g.doorAt(10,4);g.state.guards=[];Object.assign(a,{x:9.5,y:4.5});assert.ok(g.order(11.5,4.5));g.tick(.1);assert.equal(d.progress,0);g.state.paused=false;g.tick(.1);assert.equal(a.x,9.5);assert.equal(d.open,false);for(let i=0;i<3;i++)g.tick(.1);assert.equal(d.open,true);assert.equal(a.x,9.5);g.tick(.1);assert.ok(a.x>9.5);assert.ok(g.sight({x:9.5,y:4.5},{x:11.5,y:4.5}));});
test('manual interaction requires proximity and cannot close occupied door',()=>{const g=makeSim(MAP),a=g.state.agents[0];assert.equal(g.interactDoor(10,4),false);Object.assign(a,{x:9.5,y:4.5});assert.equal(g.interactDoor(10,4),true);Object.assign(a,{x:10.5,y:4.5});assert.equal(g.interactDoor(10,4),false);assert.equal(g.doorAt(10,4).open,true);Object.assign(a,{x:9.5,y:4.5});assert.equal(g.interactDoor(10,4),true);assert.equal(g.doorAt(10,4).open,false);});
test('furniture blocks movement and sight',()=>{const g=makeSim(MAP);assert.equal(g.cell(13,2),'F');assert.equal(g.order(13.5,2.5),false);assert.equal(g.sight({x:12.5,y:2.5},{x:14.5,y:2.5}),false);const p=g.path({x:12.5,y:2.5},{x:14.5,y:2.5});assert.ok(p.length>3);assert.ok(p.every(q=>g.cell(Math.floor(q.x),Math.floor(q.y))!=='F'));});
test('guard crossing uses same door timing',()=>{const g=makeSim(MAP);g.state.guards=[{x:9.5,y:4.5,angle:0,points:[[11,4]],index:0,route:[]}];g.state.paused=false;for(let i=0;i<4;i++)g.tick(.1);assert.equal(g.doorAt(10,4).open,true);assert.equal(g.state.guards[0].x,9.5);g.tick(.1);assert.ok(g.state.guards[0].x>9.5);});

test('guard pauses patrol on suspicion and tracks visible agent',()=>{const g=makeSim(MAP);const guard={x:5.5,y:1.5,angle:Math.PI,points:[[5,1],[8,1]],index:1,route:[{x:8.5,y:1.5}],mode:'patrol'};g.state.guards=[guard];g.state.paused=false;g.tick(.1);assert.equal(guard.mode,'suspect');assert.equal(guard.x,5.5);assert.equal(g.state.warningEvents,1);assert.ok(g.state.agents[0].exposure>0);g.tick(.1);assert.equal(g.state.warningEvents,1);});
test('lost sight starts a bounded investigation then resumes patrol',()=>{const g=makeSim(MAP);const guard={x:5.5,y:1.5,angle:Math.PI,points:[[5,1],[8,1]],index:1,route:[],mode:'patrol'};g.state.guards=[guard];g.state.paused=false;g.tick(.1);assert.equal(guard.mode,'suspect');g.state.agents.forEach(a=>Object.assign(a,{x:2.5,y:9.5}));g.tick(.1);assert.equal(guard.mode,'investigate');assert.ok(guard.lastSeen);const location={...guard.lastSeen};for(let i=0;i<100&&guard.route.length;i++)g.tick(.1);assert.ok(Math.hypot(guard.x-location.x,guard.y-location.y)<.01);assert.equal(guard.mode,'investigate');for(let i=0;i<60&&guard.mode==='investigate';i++)g.tick(.1);assert.equal(guard.mode,'patrol');assert.equal(guard.lastSeen,null);});
test('stride advances only with simulation movement',()=>{const g=makeSim(MAP);g.state.guards=[];g.order(6.5,1.5);g.tick(.1);assert.equal(g.state.agents[0].stride,0);g.state.paused=false;g.tick(.1);assert.ok(g.state.agents[0].stride>0);g.state.paused=true;const stride=g.state.agents[0].stride;g.tick(.1);assert.equal(g.state.agents[0].stride,stride);});

test('combat orders respect pause and cease after target is down',()=>{const g=makeSim(MAP),a=g.state.agents[0],enemy=g.state.guards[0];g.state.combatRollSeed=11848;Object.assign(enemy,{x:5.5,y:1.5,angle:0});g.state.guards=[enemy];assert.ok(g.attack(0));g.tick(.1);assert.equal(enemy.hp,100);g.state.paused=false;g.tick(.1);assert.equal(enemy.hp,50);assert.equal(g.state.compromised,true);for(let i=0;i<8;i++)g.tick(.1);assert.equal(enemy.hp,0);assert.equal(g.state.neutralized,1);assert.equal(a.target,null);assert.equal(g.state.phase,'active');});
test('attack refuses blocked sight and moving cancels a queued attack',()=>{const g=makeSim(MAP),enemy=g.state.guards[0];Object.assign(g.state.agents[0],{x:9.5,y:4.5});Object.assign(enemy,{x:11.5,y:4.5});assert.equal(g.attack(0),false);g.doorAt(10,4).open=true;assert.ok(g.attack(0));assert.ok(g.order(9.5,5.5));assert.equal(g.state.agents[0].target,null);});
test('hostile damage can fail the mission',()=>{const g=makeSim(MAP),a=g.state.agents[0],enemy=g.state.guards[0];g.state.combatRollSeed=11848;Object.assign(enemy,{x:3.2,y:1.5,engaged:true});g.state.guards=[enemy];a.hp=20;g.state.paused=false;g.tick(.1);assert.equal(a.hp,0);assert.equal(a.downed,true);assert.equal(g.state.phase,'active');for(let i=0;i<300&&g.state.phase==='active';i++)g.tick(.1);assert.equal(g.state.phase,'failed');});
test('successful extraction still possible without any combat',()=>{const g=makeSim(MAP);g.state.guards=[];g.state.paused=false;Object.assign(g.state.agents[0],g.objective);g.tick(.01);g.state.agents.forEach(a=>Object.assign(a,g.exit));g.tick(.01);assert.equal(g.state.phase,'won');assert.equal(g.state.compromised,false);assert.equal(g.state.shotCount,0);});

test('open floor agent routes use diagonal shortcuts with clearance',()=>{const g=makeSim(MAP);assert.ok(g.order(8.5,2.5));const route=g.state.agents[0].route;assert.ok(route.length<g.path(g.state.agents[0],{x:8.5,y:2.5}).length);assert.ok(route.slice(1).every((p,i)=>g.clearTravel(route[i],p)));});
test('smoothed routes preserve the door and both adjacent centers',()=>{const g=makeSim(MAP);const raw=g.path({x:8.5,y:4.5},{x:12.5,y:4.5});const route=g.smoothRoute(raw,raw[0]);const index=route.findIndex(p=>p.x===10.5&&p.y===4.5);assert.ok(index>0);assert.deepEqual(route[index-1],{x:9.5,y:4.5});assert.deepEqual(route[index+1],{x:11.5,y:4.5});});
test('shortcuts do not cut across furniture or wall corners',()=>{const g=makeSim(MAP);assert.equal(g.clearTravel({x:12.5,y:2.5},{x:14.5,y:2.5}),false);assert.equal(g.clearTravel({x:9.5,y:3.5},{x:11.5,y:4.5}),false);});
test('mission can be completed through actual movement and extraction',()=>{const g=makeSim(MAP);g.state.guards=[];g.select(0);assert.ok(g.order(g.objective.x,g.objective.y));g.state.paused=false;for(let i=0;i<400&&g.state.carrier===null;i++)g.tick(.1);assert.equal(g.state.carrier,0);g.select(-1);assert.ok(g.order(g.exit.x,g.exit.y));for(let i=0;i<500&&g.state.phase==='active';i++)g.tick(.1);assert.equal(g.state.phase,'won');assert.equal(g.state.playerShots,0);});

import {difficultyRecordSuffix} from '../src/difficulty.js';

test('optional high alert increases actual detection buildup by 25 percent without changing sight range',()=>{
 const run=difficulty=>{
  const g=makeSim(MAP);g.state.difficulty=difficulty;g.state.paused=false;
  Object.assign(g.state.guards[0],{x:5.5,y:1.5,angle:Math.PI,points:[[5,1],[8,1]],index:1,route:[{x:8.5,y:1.5}],mode:'patrol'});for(const guard of g.state.guards.slice(1))guard.hp=0;
  const range=g.detectRange(g.state.agents[0]);g.tick(.1);
  const restored=makeSim(MAP);assert.ok(restored.restore(g.snapshot()));assert.equal(restored.state.difficulty,difficulty);
  return {exposure:g.state.agents[0].exposure,range};
 };
 const normal=run('standard'),high=run('high-alert');
 assert.ok(normal.exposure>0);assert.ok(Math.abs(high.exposure-normal.exposure*1.25)<1e-9);assert.equal(high.range,normal.range);
});
test('difficulty record suffix preserves every legacy normal-mode record',()=>{assert.equal(difficultyRecordSuffix(undefined),'');assert.equal(difficultyRecordSuffix('standard'),'');assert.equal(difficultyRecordSuffix('invalid'),'');assert.equal(difficultyRecordSuffix('high-alert'),'.alert');});

test('scarce resources halves only initial reserves after armory choices and only once',()=>{
 const g=makeSim(MAP,{mode:'turns'});g.state.difficulty='scarce-resources';
 assert.ok(g.armoryEquip(0,'primary','mp5'));
 const before=g.state.agents.map(a=>({medkits:a.loadout.medkits,slots:JSON.parse(JSON.stringify(a.loadout.slots))}));
 g.sealDeployment();
 for(const [i,a] of g.state.agents.entries()){
  assert.equal(a.loadout.medkits,before[i].medkits);
  for(const [key,slot] of Object.entries(a.loadout.slots)){assert.equal(slot.magazine,before[i].slots[key].magazine);assert.equal(slot.reserve,Math.floor(before[i].slots[key].reserve/2));}
 }
 const sealed=g.snapshot();g.sealDeployment();assert.deepEqual(g.snapshot(),sealed);
 const resumed=makeSim(MAP,{mode:'turns'});assert.ok(resumed.restore(sealed));resumed.sealDeployment();assert.deepEqual(resumed.snapshot(),sealed);
 const normal=makeSim(MAP);const reserves=normal.state.agents.map(a=>a.loadout.reserve);normal.sealDeployment();assert.deepEqual(normal.state.agents.map(a=>a.loadout.reserve),reserves);
 assert.equal(difficultyRecordSuffix('scarce-resources'),'.scarce');
});

test('timed extraction uses simulation time, ignores pauses and expires before further movement',()=>{
 const g=makeSim(MAP);g.state.difficulty='timed-extraction';g.state.time=179.95;g.state.guards.forEach(a=>a.hp=0);
 g.state.paused=true;g.tick(.1);assert.equal(g.state.time,179.95);assert.equal(g.state.phase,'active');
 const restored=makeSim(MAP);assert.ok(restored.restore(g.snapshot()));restored.state.paused=false;restored.tick(.1);
 assert.equal(restored.state.phase,'failed');assert.equal(restored.state.extractionExpired,true);
 const normal=makeSim(MAP);normal.state.time=180;normal.state.paused=false;normal.tick(.1);assert.equal(normal.state.phase,'active');
});
test('timed extraction allows planning during the last round but expires when it ends',()=>{
 const g=makeSim(MAP,{mode:'turns'});g.state.difficulty='timed-extraction';g.state.guards.forEach(a=>a.hp=0);
 g.state.turn.round=24;g.state.paused=false;g.tick(.1);assert.equal(g.state.phase,'active');
 g.state.turn.stage='enemy';g.state.turn.remaining=.05;g.tick(.1);
 assert.equal(g.state.phase,'failed');assert.equal(g.state.extractionExpired,true);
 assert.equal(difficultyRecordSuffix('timed-extraction'),'.timed');
});
test('timed extraction succeeds before deadline',()=>{
 const g=makeSim(MAP);g.state.difficulty='timed-extraction';g.state.time=179;g.state.paused=false;g.state.guards.forEach(a=>a.hp=0);
 g.state.carrier=0;for(const a of g.state.agents)Object.assign(a,{x:g.exit.x,y:g.exit.y});g.tick(.1);assert.equal(g.state.phase,'won');
});

test('combined difficulty applies exposure, supply and deadline rules together',()=>{
 const g=makeSim(MAP),normal=makeSim(MAP);
 g.state.difficulty='high-alert,scarce-resources,timed-extraction';
 for(const sim of [normal,g]){
  Object.assign(sim.state.guards[0],{x:5.5,y:1.5,angle:Math.PI,points:[[5,1],[8,1]],index:1,route:[{x:8.5,y:1.5}],mode:'patrol'});
  for(const guard of sim.state.guards.slice(1))guard.hp=0;
  sim.sealDeployment();sim.state.paused=false;sim.tick(.1);
 }
 assert.ok(normal.state.agents[0].exposure>0);
 assert.ok(Math.abs(g.state.agents[0].exposure-normal.state.agents[0].exposure*1.25)<1e-9);
 assert.equal(g.state.agents[0].loadout.reserve,Math.floor(normal.state.agents[0].loadout.reserve/2));
 g.state.time=179.95;g.tick(.1);assert.equal(g.state.phase,'failed');assert.equal(g.state.extractionExpired,true);
 assert.equal(difficultyRecordSuffix(g.state.difficulty),'.alert.scarce.timed');
});
