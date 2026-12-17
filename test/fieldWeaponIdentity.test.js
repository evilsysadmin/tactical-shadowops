import test from 'node:test';
import assert from 'node:assert/strict';
import {captureFieldWeaponIdentities,fieldWeaponIdentity} from '../src/fieldWeaponIdentity.js';
import {initializeWeaponInstances} from '../src/weaponInstances.js';
const counts={kyonshang:2},ledger=initializeWeaponInstances(counts).ledger;
const wallet={issued:1,settled:0,equipmentUnits:{weapons:counts},weaponInstances:{...ledger,items:ledger.items.map((row,i)=>i===0?{...row,nickname:'La Vieja'}:row)},weaponDeployment:{run:1,assignments:{Vega:{primary:1},Echo:{primary:2}}}};
const agent=(name,slot)=>({name,loadout:{slots:{primary:slot}}});
test('field appearance follows the exact deployed copy, not model or another seat',()=>{
 const snapshot=captureFieldWeaponIdentities(wallet,1);
 const first=fieldWeaponIdentity(snapshot,1,agent('Vega',{weapon:'kyonshang'}),'primary');
 const second=fieldWeaponIdentity(snapshot,1,agent('Echo',{weapon:'kyonshang'}),'primary');
 assert.equal(first.serial,1);assert.equal(first.nickname,'La Vieja');
 assert.equal(second.serial,2);assert.equal(second.nickname,'');
 assert.equal(fieldWeaponIdentity(snapshot,2,agent('Vega',{weapon:'kyonshang'}),'primary'),null);
 assert.equal(fieldWeaponIdentity(snapshot,1,agent('Vega',{weapon:'kyonshang',lootWeapon:{guard:1}}),'primary'),null);
 assert.equal(fieldWeaponIdentity(snapshot,1,agent('Vega',{weapon:'service'}),'primary'),null);
 assert.equal(fieldWeaponIdentity(snapshot,1,agent('Vega',{weapon:'kyonshang',identified:false}),'primary'),null);
 assert.deepEqual(fieldWeaponIdentity(snapshot,1,agent('Vega',{weapon:'kyonshang'}),'primary'),first);
});
test('no appearance when issued binding is missing, corrupt, settled or unidentified',()=>{
 assert.equal(captureFieldWeaponIdentities({...wallet,settled:1},1),null);
 assert.equal(captureFieldWeaponIdentities({...wallet,weaponDeployment:null},1),null);
 assert.equal(captureFieldWeaponIdentities(wallet,2),null);
 const masked={...wallet,weaponInstances:{...wallet.weaponInstances,items:wallet.weaponInstances.items.map(i=>i.serial===1?{...i,identified:false}:i)}};
 assert.equal(fieldWeaponIdentity(captureFieldWeaponIdentities(masked,1),1,agent('Vega',{weapon:'kyonshang'}),'primary'),null);
});
