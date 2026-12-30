import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {makeOperation} from '../src/operation.js';
import {applyCareer,missionExperience,XP} from '../src/career.js';
import {missionReport} from '../src/report.js';
import {sensorSees,sensorSeesBody,sensorAngle,hackAp,hackSeconds,HACK_SECONDS} from '../src/security.js';
const at=(a,x,y)=>{a.x=x;a.y=y;};
const north=s=>s.state.security.sensors.find(x=>x.id==='sensor-north');

test('sensor cone respects sweep, range, stance, walls and active state',()=>{
 const s=makeSim(MAP),sensor=north(s),a=s.state.agents[0];
 const ahead=t=>{const ang=sensorAngle(sensor,t);return {x:sensor.x+Math.cos(ang)*2.5,y:sensor.y+Math.sin(ang)*2.5};};
 at(a,...Object.values(ahead(0)));assert.ok(sensorSees(sensor,a,0,s.sight));
 a.crouch=true;at(a,sensor.x+3,sensor.y);assert.ok(sensorSees(sensor,a,0,s.sight)===false);a.crouch=false;
 at(a,8.5,4.5);assert.equal(sensorSees(sensor,a,0,s.sight),false);
 at(a,...Object.values(ahead(0)));sensor.active=false;assert.equal(sensorSees(sensor,a,0,s.sight),false);
 assert.notEqual(sensorAngle(sensor,1.5),sensorAngle(sensor,0));
});
test('sensor contact raises exposure and dispatches one nearby patrol guard',()=>{
 const s=makeSim(MAP),sensor=north(s),a=s.state.agents[0];
 at(a,sensor.x+2,sensor.y);s.state.paused=false;s.tick(.05);
 assert.ok(a.exposure>0);assert.ok(sensor.alerted);
 assert.equal(s.state.guards.filter(g=>g.mode==='investigate').length,1);
 const events=s.state.warningEvents;s.tick(.05);assert.equal(s.state.warningEvents,events);
});
test('turn hack spends Inteligencia-scaled AP and disables linked sensors',()=>{
 const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0];
 assert.equal(s.previewHack(0).reason,'none');
 at(a,8.6,7.5);const plan=s.previewHack(0);assert.ok(plan.ok);assert.equal(plan.ap,3);
 assert.ok(north(s).active);assert.ok(s.hack(0));assert.equal(a.ap,3);
 assert.ok(s.state.security.sensors.every(x=>!x.active));assert.equal(a.record.hacks,1);
 assert.equal(s.previewHack(0).reason,'none');
 const vet=makeSim(MAP,{mode:'turns'});applyCareer(vet,{Vega:{hacks:30}});assert.equal(vet.state.agents[0].skills.intelligence,80);
 at(vet.state.agents[0],8.6,7.5);assert.equal(vet.previewHack(0).ap,hackAp({intelligence:80}));assert.equal(hackAp({intelligence:80}),1);
});
test('realtime hack channels, is faster with Inteligencia and breaks on movement',()=>{
 const run=career=>{const s=makeSim(MAP);applyCareer(s,career);s.state.guards=[];const a=s.state.agents[0];at(a,8.6,7.5);assert.ok(s.hack(0));s.state.paused=false;let t=0;while(a.hack&&t<10){s.tick(.05);t+=.05;}assert.equal(a.record.hacks,1);return t;};
 const rookie=run({}),tech=run({Vega:{hacks:30}});
 assert.ok(Math.abs(rookie-HACK_SECONDS)<.11);assert.ok(tech<rookie);assert.equal(hackSeconds({intelligence:80}),HACK_SECONDS/1.3);
 const s=makeSim(MAP);s.state.guards=[];const a=s.state.agents[0];at(a,8.6,7.5);assert.ok(s.hack(0));assert.equal(s.previewHack(0).reason,'busy');
 s.select(0);assert.ok(s.order(5.5,8.5));s.state.paused=false;s.tick(.05);assert.equal(a.hack,null);assert.ok(s.state.security.terminals[0].hacked===false);
});
test('hacks earn XP and feed Inteligencia; other maps and seeded operations stay fair',()=>{
 const s=makeSim(MAP,{mode:'turns'});at(s.state.agents[0],8.6,7.5);assert.ok(s.hack(0));s.state.phase='lost';
 assert.equal(missionExperience(s.state,0,missionReport(s.state)).total,XP.deployment+XP.hack);
 assert.equal(makeSim(['#####','#...#','#####']).state.security.sensors.length,0);
 for(const code of [0,1234,5678,9999])assert.equal(makeOperation(code).state.security.sensors.length,2);
});

test('explicit Use selects a reachable device even when another device is closer',()=>{
 const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0];
 at(a,6.5,10.5);s.state.guards=[];
 s.state.security.terminals=[{id:'near',x:6.5,y:10.8,links:[],hacked:false}];
 const b=s.state.security.breakers[0];assert.ok(s.sight(a,b));
 assert.equal(s.previewHack(0).target,'near');
 const request={kind:'breaker',target:b.id};
 assert.equal(s.previewHack(0,request).target,b.id);
 assert.equal(s.hack(0,{kind:'breaker',target:'missing'}),false);assert.equal(a.ap,6);
 assert.ok(s.hack(0,request));assert.equal(b.hacked,true);assert.equal(s.state.security.terminals[0].hacked,false);assert.equal(a.ap,3);
});
test('explicit device request never falls back to another target or bypasses AP and range',()=>{
 const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0];at(a,8.6,7.5);
 const request={kind:'breaker',target:s.state.security.breakers[0].id};
 assert.equal(s.previewHack(0,request).reason,'none');assert.equal(s.hack(0,request),false);assert.equal(a.ap,6);assert.equal(s.state.security.terminals[0].hacked,false);
 a.ap=1;const terminal={kind:'terminal',target:s.state.security.terminals[0].id};assert.equal(s.previewHack(0,terminal).reason,'budget');assert.equal(s.hack(0,terminal),false);assert.equal(a.ap,1);
});


test('explicit camera hack disables only the chosen sensor and preserves alert history',()=>{
 const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0];
 const sensor={id:'chosen',x:a.x,y:a.y,active:true,alerted:true};
 const other={...sensor,id:'other'};s.state.security.sensors=[sensor,other];
 const request={kind:'sensor',target:sensor.id};
 a.ap=1;assert.equal(s.previewHack(0,request).reason,'budget');assert.equal(s.hack(0,request),false);assert.equal(sensor.active,true);assert.equal(a.ap,1);
 a.ap=6;sensor.x=a.x+20;assert.equal(s.previewHack(0,request).reason,'none');assert.equal(s.hack(0,request),false);assert.equal(a.ap,6);
 sensor.x=a.x;const warnings=s.state.warningEvents;assert.ok(s.previewHack(0,request).ok);assert.ok(s.hack(0,request));
 assert.equal(sensor.active,false);assert.equal(sensor.alerted,false);assert.equal(other.active,true);assert.equal(a.ap,3);assert.equal(a.record.hacks,1);assert.equal(s.state.warningEvents,warnings);
 assert.equal(s.previewHack(0,request).ok,false);assert.equal(s.hack(0,request),false);
});


test('camera shot consumes one round and AP, makes noise, but does not award a guard kill',()=>{
 const s=makeSim(['########','#......#','#......#','########'],{mode:'turns',patrols:[]}),a=s.state.agents[0];
 const c={id:'cam',x:a.x+1,y:a.y,active:true,alerted:true},other={...c,id:'other'};s.state.security.sensors=[c,other];
 const ammo=a.loadout.magazine,neutralized=s.state.neutralized,kills=a.record.neutralizations;
 a.ap=1;assert.equal(s.previewCameraShot(0,c.id).reason,'budget');assert.equal(s.shootCamera(0,c.id),false);assert.equal(a.loadout.magazine,ammo);
 a.ap=6;assert.equal(s.previewCameraShot(0,c.id).ok,true);assert.ok(s.shootCamera(0,c.id));
 assert.equal(c.destroyed,true);assert.equal(c.active,false);assert.equal(other.active,true);assert.equal(a.ap,4);assert.equal(a.loadout.magazine,ammo-1);
 assert.equal(s.state.playerShots,1);assert.equal(s.state.shotCount,1);assert.equal(s.state.noiseCount,1);assert.equal(s.state.compromised,true);assert.equal(s.state.neutralized,neutralized);assert.equal(a.record.neutralizations,kills);assert.equal(s.state.shots[0].targetIndex,-1);
 assert.equal(s.shootCamera(0,c.id),false);
});
test('camera shot rejects walls and no ammo at any distance, and reserved round',()=>{
 const s=makeSim(['########','#...#..#','#...#..#','########'],{mode:'turns',patrols:[]}),a=s.state.agents[0],c={id:'cam',x:5.5,y:1.5,active:true};s.state.security.sensors=[c];
 assert.equal(s.previewCameraShot(0,c.id).reason,'blocked');c.x=20;assert.equal(s.previewCameraShot(0,c.id).reason,'blocked');
 c.x=3.5;a.loadout.magazine=0;assert.equal(s.previewCameraShot(0,c.id).reason,'ammo');a.loadout.reserve=0;assert.equal(s.previewCameraShot(0,c.id).reason,'dry');c.x=30;assert.equal(s.previewCameraShot(0,c.id).reason,'dry','no rounds is said before distance');c.x=3.5;a.loadout.magazine=1;a.overwatch=true;assert.equal(s.previewCameraShot(0,c.id).reason,'reserved');assert.equal(s.shootCamera(0,c.id),false);assert.equal(c.active,true);
});


test('camera jammer is finite, silent and suppresses both live and body detection',()=>{
 const s=makeSim(['########','#......#','#......#','########'],{mode:'turns',patrols:[]}),a=s.state.agents[0];
 const c={id:'cam',x:a.x+1,y:a.y,active:true,alerted:true,angle:Math.PI,sweep:0,period:1,arc:1,range:4},other={...c,id:'other'};s.state.security.sensors=[c,other];
 assert.ok(sensorSees(c,a,0,()=>true));a.ap=1;assert.equal(s.previewCameraJam(0,c.id).reason,'budget');assert.equal(s.jamCamera(0,c.id),false);assert.equal(a.jammers,1);
 a.ap=6;assert.ok(s.jamCamera(0,c.id));assert.equal(a.ap,4);assert.equal(a.jammers,0);assert.equal(c.jamRounds,3);assert.equal(c.active,true);assert.equal(other.jamRounds,undefined);assert.equal(s.state.noiseCount,0);assert.equal(s.state.playerShots,0);assert.equal(sensorSees(c,a,0,()=>true),false);assert.equal(sensorSeesBody(c,{x:a.x,y:a.y,hp:0},0,()=>true),false);
 assert.equal(s.jamCamera(0,other.id),false);
 const snap=s.snapshot();assert.ok(s.restore(snap));assert.equal(s.state.agents[0].jammers,0);assert.equal(s.state.security.sensors[0].jamRounds,3);
 for(let round=0;round<3;round++){
  for(let i=0;i<100&&s.state.turn.stage!=='player';i++)s.tick(.1);
  assert.ok(s.endTurn());for(let i=0;i<100&&s.state.turn.stage!=='player';i++)s.tick(.1);
  assert.equal(s.state.security.sensors[0].jamRounds,2-round);
 }
 assert.equal(s.state.security.sensors[0].active,true);assert.equal(s.previewCameraJam(0,other.id).reason,'empty');
});
