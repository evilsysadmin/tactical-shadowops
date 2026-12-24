import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {guardFireRange,mustHalt,alertedByNoise} from '../src/guardAlert.js';
import {ENEMY_DEFAULT_RANGE,enemyGameDamage} from '../src/enemyGameDamage.js';
import {weaponDefinition} from '../src/loadout.js';
const armed=id=>({inventory:{equipment:[{group:'weapons',id,quantity:1}]}});

// One guard faces one operative in the open; every other actor is out of play.
function standoff(){
 const s=makeSim(MAP,{mode:'turns'}),g=s.state.guards[0],a=s.state.agents[0],b=s.state.agents[1];s.state.combatRollSeed=11848;
 for(const o of s.state.guards.slice(1))Object.assign(o,{hp:0,mode:'down',discovered:true,stashed:true});
 a.x=g.x+1.5;a.y=g.y;g.angle=0;g.points=[{x:g.x,y:g.y}];g.index=0;
 Object.assign(b,{x:2.5,y:8.5}); // lower-left room, behind a closed door
 return {s,g,a};
}
function enemyPhase(s){assert.ok(s.endTurn());for(let i=0;i<40&&s.state.turn.stage==='enemy'&&s.state.phase==='active';i++)s.tick(.1);}

test('rules of engagement: the weapon sets the range; alerted guards never give the halt',()=>{
 assert.equal(guardFireRange({}),ENEMY_DEFAULT_RANGE);
 assert.equal(guardFireRange(armed('mp5')),weaponDefinition('mp5').range);
 assert.equal(guardFireRange(armed('cobre-9')),weaponDefinition('cobre-9').range);
 assert.equal(guardFireRange({...armed('mp5'),alerted:true}),guardFireRange(armed('mp5')),'alert changes when they shoot, not how far');
 assert.equal(mustHalt({}),true);
 assert.equal(mustHalt({halted:true}),false);
 assert.equal(mustHalt({alerted:true}),false);
 assert.ok(alertedByNoise('shot')&&alertedByNoise('hostile'));
 assert.ok(!alertedByNoise('lure')&&!alertedByNoise('takedown'));
});

test('a calm guard that spots an operative gives the halt and holds fire for one enemy turn',()=>{
 const {s,g,a}=standoff();
 a.exposure=.99;
 enemyPhase(s);
 assert.equal(g.engaged,true);
 assert.equal(g.halted,true);
 assert.equal(a.hp,100,'no shot on the turn of the halt');
 assert.match(s.state.events.map(e=>e.msg).join('\n'),/¡Alto!/);
 enemyPhase(s);
 assert.ok(a.hp<100,'fires on the next enemy turn while the operative stays in sight');
 assert.equal(s.state.events.filter(e=>/¡Alto!/.test(e.msg)).length,1,'the halt is given once');
});

test('a guard alerted by gunfire opens fire as soon as it sees an operative',()=>{
 const {s,g,a}=standoff();
 g.alerted=true;
 enemyPhase(s);
 assert.equal(g.engaged,true);
 assert.ok(!g.halted);
 assert.ok(a.hp<100,'no halt and no detection wait');
 assert.doesNotMatch(s.state.events.map(e=>e.msg).join('\n'),/¡Alto!/);
});

test('the carried weapon decides how far a guard can shoot',()=>{
 for(const [id,distance,hits] of [['mp5',5.8,true],['cobre-9',3.5,false]]){
  const {s,g,a}=standoff();
  // Clear corridor along row 4 from x=1.5 to the door at x=10.
  Object.assign(g,{...armed(id),x:1.5,y:4.5,angle:0,points:[{x:1.5,y:4.5}],alerted:true,engaged:true,mode:'combat',halted:true,moraleHesitationRound:0});
  a.x=g.x+distance;a.y=g.y;a.exposure=1;s.state.compromised=true;g.lastSeen={x:a.x,y:a.y};
  const x0=g.x;enemyPhase(s);
  if(hits){assert.ok(a.hp<100,id+' reaches '+distance+' tiles');assert.equal(g.x,x0,'fires from where it stands');}
  else assert.ok(g.x>x0+.5,id+' cannot reach '+distance+' tiles: it has to close in first');
 }
});

function revive(o,x,y){Object.assign(o,{hp:100,mode:'patrol',stashed:false,discovered:false,engaged:false,x,y,points:[{x,y}],index:0,route:[]});}
test('a gunshot alerts the guards that hear it; a silent takedown does not',()=>{
 {
  const {s,g,a}=standoff(),other=s.state.guards[1];revive(other,g.x+2,g.y+2);other.angle=Math.PI;
  assert.ok(s.attack(0),'operative fires at the guard');
  for(let i=0;i<10;i++)s.tick(.1);
  assert.equal(other.alerted,true);
 }
 {
  const {s,g,a}=standoff(),other=s.state.guards[1];revive(other,g.x+2,g.y+2);other.angle=Math.PI;
  g.angle=0;a.x=g.x-.7;a.y=g.y;
  assert.ok(s.takedown(0),'silent takedown from behind');
  for(let i=0;i<10;i++)s.tick(.1);
  assert.ok(!other.alerted);
  assert.ok(!g.shotDown);
 }
});

test('seeing a comrade shot down alerts a guard',()=>{
 const {s,g}=standoff();
 const body=s.state.guards[1];Object.assign(body,{hp:0,mode:'down',stashed:false,discovered:true,shotDown:true,x:g.x+1.2,y:g.y});
 g.angle=0;
 enemyPhase(s);
 assert.equal(g.alerted,true);
});

test('when one guard opens fire, every comrade that sees it joins in without the halt',()=>{
 const {s,g,a}=standoff();
 // Shooter in the corridor of row 4; the agent stands in front of it.
 Object.assign(g,{x:4.5,y:4.5,angle:0,points:[{x:4.5,y:4.5}],engaged:true,mode:'combat',halted:true,lastSeen:{x:6.5,y:4.5},moraleHesitationRound:0});
 a.x=6.5;a.y=4.5;a.exposure=1;s.state.compromised=true;
 // Two comrades behind the shooter, facing it, and not looking at the agent yet.
 const others=[s.state.guards[1],s.state.guards[2]].filter(Boolean);
 assert.ok(others.length>=2,'map provides two more guards');
 [[1.5,4.5],[2.5,5.5]].forEach(([x,y],i)=>{const o=others[i];revive(o,x,y);o.angle=Math.atan2(g.y-o.y,g.x-o.x);o.moraleHesitationRound=0;});
 enemyPhase(s);
 for(const o of others){
  assert.equal(o.engaged,true,'comrade joins the firefight');
  assert.equal(o.alerted,true);
  assert.ok(!o.halted,'no halt once a comrade has opened fire');
 }
 assert.ok(100-a.hp>enemyGameDamage(g),'more than the first guard hits the operative: '+(100-a.hp));
});

test('a guard whose weapon cannot reach keeps its halt, closes in, and shoots once in range',()=>{
 const s=makeSim(MAP,{mode:'turns'}),[a,b]=s.state.agents,[g,...rest]=s.state.guards;s.state.combatRollSeed=11848;
 for(const o of rest)Object.assign(o,{hp:0,mode:'down',discovered:true,stashed:true});
 Object.assign(b,{x:2.5,y:8.5});Object.assign(a,{x:3.5,y:2.5,exposure:.99});
 Object.assign(g,armed('torque-38'),{x:7.5,y:2.5,angle:Math.PI,route:[],points:[[7,2]],index:0,moraleHesitationRound:0});
 const start=Math.hypot(g.x-a.x,g.y-a.y);
 assert.ok(start>guardFireRange(g),'operative starts beyond the revolver');
 enemyPhase(s);
 assert.equal(g.engaged,true);assert.equal(g.haltWarning,true,'the halt stays on while it closes in');
 assert.equal(a.hp,100);
 assert.ok(Math.hypot(g.x-a.x,g.y-a.y)<start,'walks toward the operative');
 enemyPhase(s);
 assert.ok(a.hp<100,'fires once it has the operative in range');
 assert.equal(g.haltWarning,false);
});
