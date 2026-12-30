import test from 'node:test';
import assert from 'node:assert/strict';
import {maintenanceQuote,planMaintenance,repairCost,repairShop,REPAIR_SHOPS,CREW_REPAIR_MAX,REPAIR_DAMAGE} from '../src/equipmentMaintenance.js';
import {initializeWeaponInstances,wearWeaponInstance} from '../src/weaponInstances.js';
import {readEconomy,maintainEquipmentUnit,crewGunsmith,ECONOMY_KEY} from '../src/economy.js';
import {CAREER_KEY,writeCareer} from '../src/career.js';
import {weaponUnitSalePlan} from '../src/equipmentUnitTrade.js';
const counts={glock17:2},ledger=wearWeaponInstance(counts,initializeWeaponInstances(counts).ledger,1,100,60).ledger;
const wallet={balance:1000,issued:1,settled:1,equipmentUnits:{weapons:counts},weaponInstances:ledger};
test('each bench has its ceiling, and nobody makes a gun new',()=>{
 assert.deepEqual(REPAIR_SHOPS.map(s=>[s.id,s.cap,s.risk]),[['crew',50,25],['chata',60,20],['nexo',80,8],['bastian',95,0]]);
 for(const s of REPAIR_SHOPS){const q=maintenanceQuote(wallet,1,{shop:s.id,target:100});assert.equal(q.to,s.cap);assert.equal(maintenanceQuote(wallet,2,{shop:s.id}).reason,'cap');}
 assert.equal(maintenanceQuote(wallet,1,{shop:'nobody'}).reason,'unknown-shop');
 assert.equal(repairShop('crew',85).cap,CREW_REPAIR_MAX);assert.ok(repairShop('crew',85).risk<repairShop('crew').risk);assert.equal(repairShop('nexo',85).cap,80);
});
test('the price follows the value of the gun and climbs with every stretch',()=>{
 assert.equal(repairCost('ak47',20,80),1008);assert.equal(repairCost('glock17',20,80),288);assert.equal(repairCost('torque-38',20,80),53);
 assert.ok(repairCost('ak47',80,95,1.5)>repairCost('ak47',20,50));assert.ok(maintenanceQuote(wallet,1,{target:50}).cost<maintenanceQuote(wallet,1).cost);
 assert.ok(repairCost('kyonshang',20,80)>0);assert.ok(repairCost('veil-4',71,80)>0);
});
test('a quote is exact, stale or unaffordable orders are refused and the original is untouched',()=>{
 const q=maintenanceQuote(wallet,1,{shop:'bastian',target:90});
 assert.equal(maintenanceQuote({...wallet,balance:q.cost-1},1,{shop:'bastian',target:90}).reason,'funds');
 assert.equal(planMaintenance(wallet,1,41,{shop:'bastian'}).reason,'stale');assert.equal(planMaintenance(wallet,1,40,{shop:'bastian',target:90,expectedCost:q.cost-1}).reason,'stale');
 const done=planMaintenance(wallet,1,40,{shop:'bastian',target:90,expectedCost:q.cost});
 assert.equal(done.accepted,true);assert.equal(done.botched,false);assert.equal(done.record.balance,1000-q.cost);assert.deepEqual(done.record.weaponInstances.items.map(i=>i.condition),[90,100]);assert.equal(wallet.weaponInstances.items[0].condition,40);
 assert.equal(maintenanceQuote({...wallet,settled:0,weaponDeployment:{run:1,assignments:{Vega:{primary:1}}}},1).reason,'deployed');
});
test('a botched job costs the same, damages the gun and cannot be rerolled',()=>{
 let bad=0,n=0;for(let settled=1;settled<600;settled++){const w={...wallet,issued:settled,settled},r=planMaintenance(w,1,40,{shop:'chata'});n++;
  assert.deepEqual(r,planMaintenance(w,1,40,{shop:'chata'}));if(!r.botched){assert.equal(r.condition,60);continue;}
  bad++;assert.ok(40-r.condition>=REPAIR_DAMAGE[0]&&40-r.condition<=REPAIR_DAMAGE[1]);assert.ok(r.cost>0&&r.record.balance===1000-r.cost);}
 assert.ok(Math.abs(bad/n-.2)<.05,bad+'/'+n);
});
test('repairing at Joaquim to resell is never a business',()=>{
 for(const model of ['torque-38','glock17','mp5','ak47'])for(const from of [10,30,50,70]){const at=condition=>({balance:99999,issued:1,settled:1,equipmentUnits:{weapons:{[model]:3}},weaponInstances:{version:1,nextSerial:4,items:[1,2,3].map(serial=>({serial,model,condition}))}});
  assert.ok(weaponUnitSalePlan(at(80),1).refund-weaponUnitSalePlan(at(from),1).refund<=maintenanceQuote(at(from),1).cost,model+' '+from);}
});
test('the debit and the new condition share one write, and the crew repairs with its best hand',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const initial=readEconomy(storage),serial=initial.weaponInstances.items[0].serial;
 const worn=wearWeaponInstance(initial.equipmentUnits.weapons,initial.weaponInstances,serial,66,46).ledger;
 storage.setItem(ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,...initial,weaponInstances:worn}));
 const blocked={getItem:storage.getItem,setItem(){throw Error('quota')}},cost=maintenanceQuote(readEconomy(storage),serial,{shop:'crew'}).cost;
 assert.equal(maintainEquipmentUnit(blocked,serial,20,{shop:'crew'}).accepted,false);assert.equal(readEconomy(storage).weaponInstances.items[0].condition,20);
 assert.equal(maintainEquipmentUnit(storage,serial,20,{shop:'bastian'}).reason,'unknown-shop','a contact nobody has met repairs nothing');
 assert.equal(crewGunsmith(storage),50);writeCareer(storage,{Vega:{xp:800,attributeTraining:{spent:600,bonuses:{gunsmith:30}}}});assert.ok(data.has(CAREER_KEY));assert.equal(crewGunsmith(storage),80);
 const done=maintainEquipmentUnit(storage,serial,20,{shop:'crew',target:70});assert.ok(done.accepted,done.reason);
 assert.equal(readEconomy(storage).balance,100-done.cost);assert.equal(readEconomy(storage).weaponInstances.items[0].condition,done.condition);assert.ok(done.cost>=cost);assert.equal(maintainEquipmentUnit(storage,serial,20,{shop:'crew'}).accepted,false);
});
