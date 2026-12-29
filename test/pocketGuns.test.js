import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim} from '../src/sim.js';
import {siteCivilians,POCKET_GUNS,POCKET_CONDITION,worthSearching} from '../src/civilians.js';
import {concealmentOf} from '../src/concealment.js';
import {weaponDefinition} from '../src/loadout.js';
import {salvageDefinition,collectedSalvage,collectedWeaponSettlementRecords,collectedSalvageDisplay} from '../src/missionSalvage.js';
import {looseCarriedLoot} from '../src/carriedLoot.js';
import {validLootAppearanceSeed,stampLootAppearance} from '../src/lootAppearance.js';
const ROOM=['################','#E.............#','#..............#','#..............#','#..............#','#.............D#','################'];
const armed=[{role:'office-worker',points:[[4,1]],cash:10},{role:'dock-worker',points:[[8,3]],cash:24,gun:{id:'star-s',condition:31}}];
const make=()=>makeSim(ROOM,{mode:'turns',thinWalls:[],furniture:[],vents:[],objectiveTile:{x:14,y:5},exitTile:{x:1,y:1},patrols:[[[14,1]]],security:{sensors:[],terminals:[],computers:[],alarms:[],breakers:[],locks:[]},civilians:armed});
const held=()=>{const sim=make();stampLootAppearance(sim.state,9);const [a,b]=sim.state.agents;Object.assign(a,{x:7.6,y:3.5});Object.assign(b,{x:7.6,y:4.4});sim.state.selected=0;assert.ok(sim.subdue(0,1));for(let i=0;i<40;i++)sim.tick(.05);a.ap=b.ap=4;return sim;};
const own=(sim,i)=>looseCarriedLoot(sim.state,sim.state.agents[i]).map(e=>e.id+'×'+e.quantity);
test('few people hide a gun, always a small one in poor shape, the same for one operation',()=>{
 let guns=0,people=0;
 for(let seed=0;seed<600;seed++){const list=siteCivilians('docks-v1',{seed,region:'iberia'});assert.deepEqual(list,siteCivilians('docks-v1',{seed,region:'iberia'}));
  for(const c of list){people++;if(!c.gun)continue;guns++;assert.ok(['star-s','astra-cub','baby-25'].includes(c.gun.id),c.gun.id);assert.ok(c.gun.condition>=POCKET_CONDITION.min&&c.gun.condition<=POCKET_CONDITION.max);}}
 assert.ok(guns/people>.08&&guns/people<.28,String(guns/people));
 for(const id of POCKET_GUNS){assert.ok(salvageDefinition('weapons',id),id);assert.ok(concealmentOf(id)>=66,id);assert.notEqual(weaponDefinition(id).caliber,'9 × 19 mm');}
 assert.ok(siteCivilians('docks-v1').every(c=>!c.gun));
});
test('nothing betrays the gun until the search, and then it belongs to whoever took it',()=>{
 const sim=held();assert.deepEqual(collectedSalvage(sim.state),[]);
 assert.ok(sim.frisk(0,1));assert.equal(sim.frisk(0,1),false);assert.deepEqual(own(sim,0),['star-s×1']);assert.deepEqual(own(sim,1),[]);
 const [record]=collectedWeaponSettlementRecords(sim.state);assert.equal(record.model,'star-s');assert.equal(record.condition,31);assert.ok(validLootAppearanceSeed(record.appearanceSeed));
 assert.deepEqual(collectedSalvage(sim.state),[{group:'weapons',id:'star-s',quantity:1}]);assert.ok(collectedSalvageDisplay(sim.state));
});
test('it can be handed over, used and dropped like any other loot, and survives a save',()=>{
 const sim=held();sim.frisk(0,1);sim.state.agents[0].ap=4;
 assert.ok(sim.transferLoot('weapons','star-s',1,0));assert.deepEqual([own(sim,0),own(sim,1)],[[],['star-s×1']]);
 const snap=JSON.parse(JSON.stringify(sim.snapshot())),back=make();assert.equal(back.restore(snap),true);assert.deepEqual(own(back,1),['star-s×1']);assert.equal(collectedWeaponSettlementRecords(back.state).length,1);
 back.state.agents[1].ap=4;assert.ok(back.discardLoot('weapons','star-s',1));assert.deepEqual(collectedSalvage(back.state),[]);assert.equal(make().restore(JSON.parse(JSON.stringify(back.snapshot()))),true);
 for(const spoil of [p=>{p.recoveredObjects[0].id='ak47';},p=>{p.recoveredObjects.push({...p.recoveredObjects[0],uid:'body:9:9'});},p=>{p.inventory.equipment=[{group:'weapons',id:'star-s',quantity:1}];},p=>{p.hp=1;}]){
  const bad=structuredClone(snap);spoil(bad.state.civilians[1].pocket);assert.equal(make().restore(bad),false,String(spoil));
 }
});
test('with no room it stays in the pocket and can be taken later; money is not paid twice',()=>{
 const sim=held(),a=sim.state.agents[0];a.loadout.medkits=60;
 assert.ok(sim.frisk(0,1));assert.deepEqual(own(sim,0),[]);assert.ok(worthSearching(sim.state.civilians[1]));
 a.loadout.medkits=0;a.ap=4;assert.ok(sim.frisk(0,1));assert.deepEqual(own(sim,0),['star-s×1']);assert.equal(worthSearching(sim.state.civilians[1]),false);
});
