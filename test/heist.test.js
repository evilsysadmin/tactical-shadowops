import test from 'node:test';
import assert from 'node:assert/strict';
import {HEIST_SITES,heistSite,heistStatus,heistsAt,openHeists,plantHeists} from '../src/heist.js';
import {BROKERS} from '../src/brokers.js';
import {SCENARIOS} from '../src/scenarios.js';
import {freeOperationLock} from '../src/scenarioAccess.js';
import {normalizeTies,settleTies} from '../src/brokerTies.js';
import {collectedWeaponSettlementRecords} from '../src/missionSalvage.js';
import {weaponDefinition} from '../src/loadout.js';
const order={model:'torque-38',min:46,due:9,site:'warehouse-v1'},wallet=(items=[],o=order)=>({brokerTies:{chata:{trust:1,order:o}},weaponInstances:{items}});
const make=(id='warehouse-v1',seed=7)=>SCENARIOS.find(s=>s.id===id).make({mode:'turns',extraction:'standard',security:'standard',encounterTier:'street',encounterSeed:seed});
test('tips name real places the crew can already reach',()=>{
 for(const [broker,sites] of Object.entries(HEIST_SITES)){
  assert.ok(BROKERS.some(b=>b.id===broker&&b.wants));for(const id of sites)assert.ok(SCENARIOS.some(s=>s.id===id),id);
  for(let round=0;round<30;round++)for(const reputation of [0,60]){const site=heistSite({mercenary:{reputation}},broker,round);assert.ok(sites.includes(site));assert.equal(freeOperationLock(site,reputation),null);}
 }
 assert.equal(heistSite({},'grillo',1),null);
});
test('the tip stands only while the crew has nothing that will do',()=>{
 const [tip]=heistsAt(wallet(),'warehouse-v1');assert.equal(tip.model,'torque-38');assert.ok(tip.condition>=46&&tip.condition<=100);
 assert.deepEqual(heistsAt(wallet(),'docks-v1'),[]);
 assert.equal(openHeists(wallet([{model:'torque-38',condition:45}])).length,1,'too worn');
 assert.equal(openHeists(wallet([{model:'torque-38',condition:46,identified:false}])).length,0);
 assert.deepEqual(openHeists(wallet([],{model:'torque-38',min:46,due:9})),[],'older promises have no tip');
});
test('the site survives saving and disappears with a missed order',()=>{
 const ties=normalizeTies({chata:{trust:2,order}},['chata']);assert.deepEqual(ties.chata.order,order);
 assert.equal(normalizeTies({chata:{trust:2,order:{...order,site:'../x y'}}},['chata']).chata.order.site,undefined);
 assert.equal(settleTies(ties,9).chata.order,undefined);
});
test('one person on duty carries the exact piece and nobody else changes',()=>{
 for(const id of new Set(Object.values(HEIST_SITES).flat())){
  const sim=make(id),before=JSON.parse(JSON.stringify(sim.state.guards)),[holder]=plantHeists(sim.state,[{broker:'chata',model:'zabala-12',condition:60}]);
  assert.ok(holder&&!holder.outside);assert.deepEqual(holder.inventory.weaponConditions,{'zabala-12':[60]});assert.equal(holder.inventory.roundsCaliber,weaponDefinition('zabala-12').caliber);
  assert.equal(holder.inventory.equipment.filter(e=>e.group==='weapons').length,1);
  sim.state.guards.forEach((g,i)=>{if(g!==holder)assert.deepEqual(JSON.parse(JSON.stringify(g)),before[i]);});
 }
});
test('taking it off the carrier brings home that weapon, and a reload remembers it',()=>{
 const sim=make(),[holder]=plantHeists(sim.state,[{broker:'chata',model:'torque-38',condition:57}]);
 assert.equal(heistStatus(holder),'hidden');assert.equal(heistStatus(holder,true),'seen');
 const again=make();assert.equal(again.restore(JSON.parse(JSON.stringify(sim.snapshot()))),true);assert.equal(again.state.guards.filter(g=>g.heist).length,1);
 const i=sim.state.guards.indexOf(holder),a=sim.state.agents[0];holder.hp=0;a.x=holder.x;a.y=holder.y;a.ap=6;assert.equal(heistStatus(holder),'down');
 assert.equal(sim.searchBody(0),true);assert.equal(heistStatus(holder),'taken');
 assert.deepEqual(collectedWeaponSettlementRecords(sim.state).map(r=>[r.model,r.condition]),[['torque-38',57]]);
 holder.recoveredObjects=[];assert.equal(heistStatus(holder),'lost');assert.ok(i>=0);
});
