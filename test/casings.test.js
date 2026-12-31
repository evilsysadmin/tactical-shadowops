import test from 'node:test';
import assert from 'node:assert/strict';
import {recordCasing,casingCleanupPlan,cleanedWeaponSlots} from '../src/casings.js';
import {matchBrokerRequest,sanitizeRequestText} from '../src/brokerRequests.js';
import {NEXO_WEAPON_CATALOG} from '../src/armoryEconomy.js';
import {weaponDefinition} from '../src/loadout.js';
test('cleanup takes most of a turn, is local and only clears a fully recovered weapon trail',()=>{
 const a={name:'Vega',x:2,y:3,loadout:{activeSlot:'primary'}},state={shotCount:1,turn:{round:1}};recordCasing(state,a);state.shotCount++;recordCasing(state,a);state.shotCount++;a.x=8;recordCasing(state,a);a.x=2;
 assert.equal(casingCleanupPlan(state,a).pending,2);assert.equal(casingCleanupPlan(state,a).count,0);state.turn.round++;const plan=casingCleanupPlan(state,a);assert.equal(plan.ap,4);assert.deepEqual(plan.ids,[1,2]);for(const c of state.casings)if(plan.ids.includes(c.id))c.collected=true;
 assert.deepEqual(cleanedWeaponSlots(state,{Vega:{primary:3}}),{});state.casings[2].collected=true;assert.deepEqual(cleanedWeaponSlots(state,{Vega:{primary:3}}),{Vega:['primary']});
 assert.deepEqual(cleanedWeaponSlots(state,{Vega:{primary:4}}),{});
});
test('a typed request resolves a specific full model name and strips control characters',()=>{
 const broker={id:'nexo'},wallet={},model=NEXO_WEAPON_CATALOG[0].id,name=weaponDefinition(model).name;
 assert.equal(matchBrokerRequest(wallet,broker,'weapon','Traeme por favor una '+name+'.')?.id,model);assert.equal(matchBrokerRequest(wallet,broker,'weapon','una pistola'),null);assert.equal(sanitizeRequestText('<hola>\u0000'), 'hola');
});
import {makeSim} from '../src/sim.js';
import {makeLevel,levelById} from '../src/levels.js';
test('a real attack leaves a persistent casing; collecting it costs AP and is undoable',()=>{
 const open=()=>makeLevel(levelById('hotel-v1'),makeSim,{mode:'turns',encounterTier:'private',encounterSeed:7});
 const sim=open(),s=sim.state,[a]=s.agents,g=s.guards[0];s.selected=0;a.loadout.slots.primary={weapon:'glock17',magazine:10,reserve:0};let fired=false;
 for(const [dx,dy] of [[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]]){a.x=g.x+dx;a.y=g.y+dy;if(sim.previewAttack(0)?.ok&&sim.attack(0)){fired=true;break;}}
 assert.ok(fired);assert.equal(s.casings.length,1);assert.equal(s.police.left,s.police.rounds);
 for(let i=0;i<60&&s.turn.stage!=='player';i++)sim.tick(.05);
 assert.equal(s.turn.stage,'player');a.ap=6;assert.equal(sim.previewCasingCleanup(0).reason,'next-round');assert.equal(sim.collectCasings(0),false);assert.equal(a.ap,6);
 const round=s.turn.round;assert.ok(sim.endTurn());for(let i=0;i<600&&!(s.turn.stage==='player'&&s.turn.round>round);i++)sim.tick(.05);assert.equal(s.turn.round,round+1);a.ap=6;
 assert.equal(sim.previewCasingCleanup(0).ok,true);assert.equal(sim.collectCasings(0),true);assert.equal(a.ap,2);assert.equal(s.casings[0].collected,true);assert.equal(sim.undo(),true);assert.equal(s.casings[0].collected,false);
 const restored=open();assert.equal(restored.restore(sim.snapshot()),true);assert.equal(restored.state.casings[0].collected,false);
});
