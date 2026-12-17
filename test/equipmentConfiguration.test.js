import test from 'node:test';
import assert from 'node:assert/strict';
import {readEconomy,configureEquipmentUnit,renameEquipmentUnit,ECONOMY_KEY} from '../src/economy.js';
import {planWeaponConfiguration} from '../src/equipmentConfiguration.js';
import {DEFAULT_WEAPON_CONFIGURATION,validWeaponConfiguration,visibleWeaponConfiguration} from '../src/weaponConfiguration.js';
import {validateWeaponInstances,wearWeaponInstance} from '../src/weaponInstances.js';
const storage=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}};
const factory=DEFAULT_WEAPON_CONFIGURATION,custom={version:1,caliber:'light',magazine:'extended'};
test('configuration survives wallet reload on only one serial without changing inventory identity',()=>{
 const s=storage(),before=readEconomy(s),serial=before.weaponInstances.items[0].serial;
 assert.ok(renameEquipmentUnit(s,serial,'La Vieja','').accepted);
 const named=readEconomy(s),old=named.weaponInstances.items.find(u=>u.serial===serial);
 assert.deepEqual(visibleWeaponConfiguration(old),factory);
 assert.ok(configureEquipmentUnit(s,serial,custom,factory).accepted);
 const after=readEconomy(s),unit=after.weaponInstances.items.find(u=>u.serial===serial);
 assert.deepEqual(unit,{...old,configuration:custom});
 assert.equal(after.balance,before.balance);
 assert.deepEqual(after.equipmentUnits,before.equipmentUnits);
 assert.deepEqual(after.weaponInstances.items.filter(u=>u.serial!==serial),named.weaponInstances.items.filter(u=>u.serial!==serial));
 const worn=wearWeaponInstance(after.equipmentUnits.weapons,after.weaponInstances,serial,unit.condition,5);
 assert.ok(worn.ok);assert.deepEqual(worn.ledger.items.find(u=>u.serial===serial).configuration,custom);
 assert.equal(configureEquipmentUnit(s,serial,{...custom,magazine:'compact'},factory).reason,'stale');
 assert.ok(configureEquipmentUnit(s,serial,factory,custom).accepted);
 assert.equal(readEconomy(s).weaponInstances.items.find(u=>u.serial===serial).configuration,undefined);
});
test('unknown, active, malformed and stale configurations cannot mutate the wallet',()=>{
 const s=storage(),wallet=readEconomy(s),serial=wallet.weaponInstances.items[0].serial;
 for(const invalid of [null,{...custom,version:2},{...custom,caliber:'other'},{...custom,extra:true}]){
  assert.equal(validWeaponConfiguration(invalid),false);
  assert.equal(planWeaponConfiguration(wallet,serial,invalid,factory).reason,'invalid-configuration');
 }
 assert.equal(planWeaponConfiguration({...wallet,issued:1,settled:0},serial,custom,factory).reason,'deployed');
 const ledger={...wallet.weaponInstances,items:wallet.weaponInstances.items.map(u=>u.serial===serial?{...u,identified:false}:u)};
 assert.equal(planWeaponConfiguration({...wallet,weaponInstances:ledger},serial,custom,factory).reason,'unknown-unit');
 assert.equal(visibleWeaponConfiguration({...ledger.items[0],configuration:custom}),null);
 const invalidLedger={...ledger,items:ledger.items.map(u=>u.serial===serial?{...u,configuration:{...custom,version:99}}:u)};
 assert.equal(validateWeaponInstances(wallet.equipmentUnits.weapons,invalidLedger),false);
 const blocked={getItem:s.getItem,setItem(){throw Error('quota')}};
 assert.equal(configureEquipmentUnit(blocked,serial,custom,factory).reason,'storage');
 assert.deepEqual(readEconomy(s),wallet);
});
test('service history and cosmetic data survive a configuration transaction',()=>{
 const s=storage(),wallet=readEconomy(s),serial=wallet.weaponInstances.items[0].serial;
 const serviceRecord={deployments:1,successes:1,uses:8,lastRun:1,operators:[]};
 const unit={...wallet.weaponInstances.items[0],serviceRecord,nickname:'Veterana',appearanceSeed:2**32+7};
 const prepared={...wallet,weaponInstances:{...wallet.weaponInstances,items:wallet.weaponInstances.items.map(u=>u.serial===serial?unit:u)}};
 s.setItem(ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,...prepared}));
 assert.ok(configureEquipmentUnit(s,serial,custom,factory).accepted);
 assert.deepEqual(readEconomy(s).weaponInstances.items.find(u=>u.serial===serial),{...unit,configuration:custom});
});
