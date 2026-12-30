import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnemyProfile,validEncounterTier} from '../src/enemyProfiles.js';
import {REGIONS,regionOf,withRegion,withoutRegion} from '../src/localGuns.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {jobSite,HOME} from '../src/worldMap.js';
import {weaponDefinition} from '../src/loadout.js';
const gun=e=>e.inventory.equipment.find(x=>x.group==='weapons').id;
test('every place on the map either has its own guns or none, never a broken tag',()=>{
 assert.equal(withRegion('street',HOME),'street@iberia');assert.equal(withRegion('private',{city:'Luna'}),'private');assert.equal(withRegion('private',null),'private');
 for(const j of SIDE_JOBS)assert.ok(validEncounterTier(withRegion('street',jobSite(j))),j.id);
 assert.equal(regionOf('street@atlantida'),null);assert.equal(validEncounterTier('street@atlantida'),false);assert.equal(withoutRegion('private:budget@iberia'),'private:budget');
 for(const r of Object.values(REGIONS))for(const id of [...r.street,...r.guard])assert.equal(weaponDefinition(id)?.category,'pistols',id);
});
test('Spanish streets show Spanish iron, but not only that, and never 9 × 19 mm',()=>{
 let local=0,all=0;
 for(let seed=1;seed<=400;seed++)for(let i=0;i<4;i++){const e=createEnemyProfile(i,{tier:'street@iberia',seed});if(e.steel)continue;const id=gun(e);all++;if(REGIONS.iberia.street.includes(id))local++;
  assert.notEqual(weaponDefinition(id).caliber,'9 × 19 mm');assert.equal(e.inventory.roundsCaliber,weaponDefinition(id).caliber);assert.ok(Number.isInteger(e.inventory.weaponConditions[id][0]));assert.ok(e.bodySlots.equipment['weapons:'+id]);
  assert.deepEqual(createEnemyProfile(i,{tier:'street@iberia',seed}),e);
  assert.deepEqual(e.inventory.weaponConditions[id],Object.values(createEnemyProfile(i,{tier:'street',seed}).inventory.weaponConditions)[0],'the same state as elsewhere');}
 assert.ok(local/all>.18&&local/all<.7,String(local/all));
});
test('soldiers and bodyguards keep what they were issued wherever they are',()=>{
 for(const tier of ['consulate','hotel'])for(let seed=1;seed<60;seed++)for(let i=0;i<4;i++){const e=createEnemyProfile(i,{tier:tier+'@iberia',seed});if(e.profile.id!=='private-guard')assert.equal(gun(e),gun(createEnemyProfile(i,{tier,seed})));}
});
