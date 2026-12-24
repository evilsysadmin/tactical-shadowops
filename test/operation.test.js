import test from 'node:test';import assert from 'node:assert/strict';
import {MAP,makeSim} from '../src/sim.js';
import {CLASSIC,CLASSIC_PATROLS,OBJECTIVE_SITES,operationPlan,makeOperation,isFair,isOperationCode,operationLabel,randomOperationCode,mulberry32} from '../src/operation.js';
const sample=Array.from({length:60},(_,i)=>1000+i*149);

test('classic operation reproduces the original mission exactly',()=>{
 const a=makeOperation(CLASSIC),b=makeSim(MAP);
 assert.deepEqual(a.objective,b.objective);
 assert.deepEqual(a.state.guards.map(g=>g.points),b.state.guards.map(g=>g.points));
 assert.ok([...a.doors.values()].every(d=>!d.open));
 assert.equal(a.operation.label,'Clásica');
});
test('codes are validated and labelled',()=>{
 for(const ok of [0,1000,4821,9999])assert.ok(isOperationCode(ok));
 for(const bad of [1,999,10000,-1,1.5,NaN,'1234'])assert.equal(isOperationCode(bad),false);
 assert.throws(()=>operationPlan(42),RangeError);
 assert.equal(operationLabel(4821),'BE-4821');
 const r=mulberry32(7);for(let i=0;i<50;i++)assert.ok(isOperationCode(randomOperationCode(r)));
});
test('the same code always rebuilds the same operation',()=>{
 for(const code of sample.slice(0,10))assert.deepEqual(operationPlan(code),operationPlan(code));
});
test('variants change dossier site, patrols and doors across codes',()=>{
 const plans=sample.map(operationPlan);
 const sites=new Set(plans.map(p=>p.objective.x+','+p.objective.y));
 assert.ok(sites.size>=4,'dossier sites should vary');
 assert.ok(plans.some(p=>p.openDoors.length>0)&&plans.some(p=>p.openDoors.length===0));
 assert.ok(plans.some(p=>JSON.stringify(p.patrols)!==JSON.stringify(CLASSIC_PATROLS)));
 for(const p of plans)assert.ok(OBJECTIVE_SITES.some(s=>s.x===p.objective.x&&s.y===p.objective.y));
});
test('each guard keeps its own room loop (same corners, rotated or reversed)',()=>{
 for(const p of sample.map(operationPlan))p.patrols.forEach((loop,i)=>{
  const key=l=>l.map(q=>q.join(',')).sort().join(';');
  assert.equal(key(loop),key(CLASSIC_PATROLS[i]));
 });
});
test('every generated operation is fair: unseen at start, dossier and exit reachable',()=>{
 for(const code of sample){
  const plan=operationPlan(code);
  assert.ok(isFair(plan),'unfair '+code);
  const sim=makeOperation(code);
  assert.ok(sim.path(sim.state.agents[0],sim.objective).length>1);
  for(const [x,y] of plan.openDoors)assert.equal(sim.doorAt(x,y).open,true);
 }
});
test('a generated operation can be completed through real movement',()=>{
 const sim=makeOperation(sample[3]);sim.state.guards=[];
 sim.select(0);assert.ok(sim.order(sim.objective.x,sim.objective.y));sim.state.paused=false;
 for(let i=0;i<600&&sim.state.carrier===null;i++)sim.tick(.1);
 assert.equal(sim.state.carrier,0);
 sim.select(-1);assert.ok(sim.order(sim.exit.x,sim.exit.y));
 for(let i=0;i<600&&sim.state.phase==='active';i++)sim.tick(.1);
 assert.equal(sim.state.phase,'won');
});

test('operations keep the chosen mode and never spawn the dossier inside furniture',()=>{
 for(const code of [0,1000,4321,9999]){
  const s=makeOperation(code,{mode:'turns'});
  assert.equal(s.state.mode,'turns');
  assert.ok(s.state.agents.every(a=>a.ap>0));
  assert.equal(s.geometry.blocked(s.objective.x,s.objective.y,'navigation'),false);
 }
});

test('classic operation preserves complete initial combat state in both modes',()=>{
 for(const mode of ['realtime','turns']){
  const original=makeSim(MAP,{mode}),classic=makeOperation(CLASSIC,{mode});
  // Every deployment draws its own combat rolls; everything else must match.
  assert.ok(Number.isSafeInteger(classic.state.combatRollSeed));classic.state.combatRollSeed=original.state.combatRollSeed;
  assert.deepEqual(classic.state,original.state);
  assert.deepEqual([...classic.doors],[...original.doors]);
 }
});
test('seeded operations use identical mission layouts in both combat modes',()=>{
 for(const code of sample.slice(0,12)){
  const real=makeOperation(code),turn=makeOperation(code,{mode:'turns'});
  assert.deepEqual(real.operation,turn.operation);
  assert.deepEqual(real.objective,turn.objective);
  assert.deepEqual(real.state.guards.map(g=>g.points),turn.state.guards.map(g=>g.points));
  assert.deepEqual([...real.doors].map(([k,d])=>[k,d.open]),[...turn.doors].map(([k,d])=>[k,d.open]));
 }
});


test('operation code entry accepts exact codes without numeric coercion',async()=>{
 const {parseOperationCode}=await import('../src/operation.js');
 for(const [input,code] of [['0',0],['1000',1000],['BE-4821',4821],[' be-9999 ',9999]])assert.equal(parseOperationCode(input),code);
 for(const input of ['',null,4821,'1e3','0x1000','1000.0','BE-0000','0999','10000','BE-1000x'])assert.equal(parseOperationCode(input),null);
});


test('seeded secondary intelligence is stable, reachable and in a different room',()=>{
 assert.equal(makeOperation(CLASSIC).state.intel,null);
 for(const code of sample){
  const a=makeOperation(code),b=makeOperation(code,{mode:'turns'}),p=a.state.intel;
  assert.ok(p,'missing intel '+code);assert.deepEqual(p,b.state.intel);assert.notEqual(p.room,a.operation.room);
  assert.equal(a.geometry.blocked(p.x,p.y,'navigation'),false);
  for(const agent of a.state.agents)assert.ok(a.path(agent,p)?.length);
  assert.ok(a.path(p,a.exit)?.length);assert.equal(p.collected,false);
 }
});
test('secondary intel is collected by movement but is not required to win',()=>{
 const sim=makeOperation(4821);sim.state.guards=[];sim.select(0);const intel=sim.state.intel;
 assert.ok(sim.order(intel.x,intel.y));sim.state.paused=false;
 for(let i=0;i<600&&!intel.collected;i++)sim.tick(.1);
 assert.equal(intel.collected,true);assert.equal(sim.state.carrier,null);
 const events=sim.state.events.filter(e=>e.msg.startsWith('Inteligencia secundaria')).length;
 for(let i=0;i<20;i++)sim.tick(.1);
 assert.equal(sim.state.events.filter(e=>e.msg.startsWith('Inteligencia secundaria')).length,events);
 assert.ok(sim.order(sim.objective.x,sim.objective.y));
 for(let i=0;i<600&&sim.state.carrier===null;i++)sim.tick(.1);
 assert.equal(sim.state.carrier,0);sim.select(-1);assert.ok(sim.order(sim.exit.x,sim.exit.y));
 for(let i=0;i<600&&sim.state.phase==='active';i++)sim.tick(.1);
 assert.equal(sim.state.phase,'won');assert.ok(sim.state.intel.collected);
 const direct=makeOperation(4821);direct.state.guards=[];direct.state.carrier=0;direct.state.paused=false;
 for(const a of direct.state.agents){a.x=direct.exit.x;a.y=direct.exit.y;}
 direct.tick(.1);assert.equal(direct.state.phase,'won');assert.equal(direct.state.intel.collected,false);
});


test('alternate extraction is deterministic, reachable and leaves standard layouts untouched',()=>{
 const exits=new Set();for(const code of sample){
  const a=makeOperation(code),b=makeOperation(code,{extraction:'alternate'}),c=makeOperation(code,{extraction:'alternate',mode:'turns'});
  assert.deepEqual(a.exit,{x:1.5,y:1.5});assert.equal(b.operation.extraction,'alternate');assert.deepEqual(b.exit,c.exit);assert.notDeepEqual(a.exit,b.exit);
  assert.deepEqual(a.objective,b.objective);assert.deepEqual(a.state.intel,b.state.intel);assert.deepEqual([...a.doors],[...b.doors]);assert.deepEqual(a.state.guards,b.state.guards);
  assert.ok(b.path(b.objective,b.exit)?.length);assert.ok(b.path(b.state.intel,b.exit)?.length);exits.add(b.exit.x+','+b.exit.y);
 }assert.ok(exits.size>=2);assert.deepEqual(makeOperation(CLASSIC,{extraction:'alternate'}).exit,{x:1.5,y:1.5});
});
test('alternate mission cannot extract at the old entrance and can win at its real exit',()=>{
 const s=makeOperation(4821,{extraction:'alternate'});s.state.guards=[];s.state.carrier=0;s.state.paused=false;
 for(const a of s.state.agents){a.x=1.5;a.y=1.5;}s.tick(.1);assert.equal(s.state.phase,'active');
 s.select(-1);assert.ok(s.order(s.exit.x,s.exit.y));for(let i=0;i<800&&s.state.phase==='active';i++)s.tick(.1);assert.equal(s.state.phase,'won');
});


test('reinforced security is deterministic, adds a fair patrol and preserves mission geometry',()=>{
 for(const code of sample){
  for(const extraction of ['standard','alternate']){
   const a=makeOperation(code,{extraction}),b=makeOperation(code,{extraction,security:'reinforced'}),c=makeOperation(code,{extraction,security:'reinforced',mode:'turns'});
   assert.equal(b.operation.security,'reinforced','missing reinforcement '+code+' '+extraction);assert.equal(b.state.guards.length,5);assert.equal(b.operation.guardCount,5);
   assert.deepEqual(b.state.guards.map(g=>g.points),c.state.guards.map(g=>g.points));assert.deepEqual(a.state.guards,b.state.guards.slice(0,4));
   assert.deepEqual(a.objective,b.objective);assert.deepEqual(a.exit,b.exit);assert.deepEqual(a.state.intel,b.state.intel);assert.deepEqual([...a.doors],[...b.doors]);
   const points=b.state.guards[4].points.map(([x,y])=>({x:x+.5,y:y+.5}));assert.ok(b.geometry.clearTravel(points[0],points[1]));
   b.state.paused=false;for(let i=0;i<50;i++){b.tick(.1);assert.ok(b.state.agents.every(a=>a.exposure===0));}
  }
 }assert.equal(makeOperation(CLASSIC,{security:'reinforced'}).state.guards.length,4);
});
