import test from 'node:test';
import assert from 'node:assert/strict';
import {ECONOMY_KEY,readEconomy,convertEquipmentCaliber,sellEquipmentUnit} from '../src/economy.js';
import {caliberConversionQuote,planCaliberConversion} from '../src/weaponCaliberConversion.js';
import {deploymentRoundNeeds} from '../src/deploymentRounds.js';
import {weaponDefinition} from '../src/loadout.js';
import {ammoLotId,ammoLotProfile} from '../src/ammunitionCatalog.js';
import {planRoundDraw} from '../src/ammunitionStock.js';

const storage=()=>{const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};};
function wallet(){const s=storage();s.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:500,issued:1,settled:1,ammoWarehouse:1,ammoStock:{},equipmentUnits:{weapons:{kyonshang:2,sidearm:1},accessories:{}}}));return s;}
test('a compatible conversion preserves serial, persists and draws only the new caliber',()=>{
 const s=wallet(),before=readEconomy(s),unit=before.weaponInstances.items.find(x=>x.model==='sidearm');
 const changed=convertEquipmentCaliber(s,unit.serial,'sidearm',{});assert.equal(changed.accepted,true);
 const after=readEconomy(s),converted=after.weaponInstances.items.find(x=>x.serial===unit.serial);
 assert.equal(converted.model,'beretta-92fs-22');assert.equal(converted.condition,unit.condition);
 assert.equal(after.balance,before.balance-120);assert.equal(after.equipmentUnits.weapons.sidearm,undefined);assert.equal(after.equipmentUnits.weapons['beretta-92fs-22'],1);
 const model=weaponDefinition(converted.model),slot={weapon:model.id,magazine:model.capacity,reserve:model.initialReserve};
 const needs=deploymentRoundNeeds([{name:'Vega',loadout:{slots:{primary:slot}}}],'normal');
 assert.equal(needs[0].caliber,'.22 LR');
 const nine=ammoLotId('9 × 19 mm','standard'),rimfire=ammoLotId('.22 LR','standard');
 const draw=planRoundDraw({[nine]:100,[rimfire]:5},needs);
 assert.equal(draw.allocated[0],5);assert.equal(ammoLotProfile(Object.keys(draw.selection)[0]).caliber,'.22 LR');
 const restored=convertEquipmentCaliber(s,unit.serial,'beretta-92fs-22',{});assert.equal(restored.accepted,true);
 assert.equal(readEconomy(s).weaponInstances.items.find(x=>x.serial===unit.serial).model,'sidearm');
});
test('rejects unknown compatibility, assigned, deployed, stale and insufficient funds atomically',()=>{
 const s=wallet(),w=readEconomy(s),unit=w.weaponInstances.items.find(x=>x.model==='sidearm'),raven=w.weaponInstances.items.find(x=>x.model==='kyonshang');
 assert.equal(caliberConversionQuote(w,raven.serial).reason,'unsupported');
 assert.equal(caliberConversionQuote(w,unit.serial,[{Vega:{primary:'sidearm'}}]).reason,'assigned');
 assert.equal(caliberConversionQuote({...w,issued:2},unit.serial).reason,'deployed');
 assert.equal(caliberConversionQuote({...w,balance:0},unit.serial).reason,'funds');
 const altered={...w,weaponInstances:{...w.weaponInstances,items:w.weaponInstances.items.map(i=>i.serial===unit.serial?{...i,traits:['tuned-trigger']}:i)}};
 assert.equal(caliberConversionQuote(altered,unit.serial).reason,'parts');
 const original=JSON.stringify(w);assert.equal(planCaliberConversion(w,unit.serial,'wrong',[]).reason,'stale');assert.equal(JSON.stringify(w),original);
});
test('one serial changes independently and remains a sellable owned unit',()=>{
 const s=wallet(),data=JSON.parse(s.getItem(ECONOMY_KEY));data.equipmentUnits.weapons.sidearm=2;s.setItem(ECONOMY_KEY,JSON.stringify(data));
 const before=readEconomy(s),units=before.weaponInstances.items.filter(x=>x.model==='sidearm');assert.equal(units.length,2);
 assert.ok(convertEquipmentCaliber(s,units[0].serial,'sidearm',{}).accepted);
 const after=readEconomy(s);assert.equal(after.equipmentUnits.weapons.sidearm,1);assert.equal(after.equipmentUnits.weapons['beretta-92fs-22'],1);
 assert.equal(after.weaponInstances.items.find(x=>x.serial===units[1].serial).model,'sidearm');
 const sold=sellEquipmentUnit(s,'weapons','beretta-92fs-22',{});assert.equal(sold.accepted,true);
 assert.equal(readEconomy(s).weaponInstances.items.some(x=>x.serial===units[0].serial),false);
});
test('a failed wallet write never charges for a conversion',()=>{
 const s=wallet(),before=readEconomy(s),unit=before.weaponInstances.items.find(x=>x.model==='sidearm');
 const broken={getItem:s.getItem,setItem(){throw Error('quota')}};
 assert.equal(convertEquipmentCaliber(broken,unit.serial,'sidearm',{}).reason,'storage');
 assert.deepEqual(readEconomy(s),before);
});
test('G17 Gen5 supports .22 LR while unrelated Glock models do not',()=>{
 const s=wallet(),data=JSON.parse(s.getItem(ECONOMY_KEY));data.equipmentUnits.weapons.glock17=1;data.equipmentUnits.weapons.service=1;s.setItem(ECONOMY_KEY,JSON.stringify(data));
 const before=readEconomy(s),g17=before.weaponInstances.items.find(x=>x.model==='glock17'),g18=before.weaponInstances.items.find(x=>x.model==='service');
 assert.equal(caliberConversionQuote(before,g18.serial).reason,'unsupported');
 assert.ok(convertEquipmentCaliber(s,g17.serial,'glock17',{}).accepted);
 const converted=readEconomy(s).weaponInstances.items.find(x=>x.serial===g17.serial);
 assert.equal(converted.model,'glock17-22');assert.equal(weaponDefinition(converted.model).caliber,'.22 LR');
 assert.ok(convertEquipmentCaliber(s,g17.serial,'glock17-22',{}).accepted);
 assert.equal(readEconomy(s).weaponInstances.items.find(x=>x.serial===g17.serial).model,'glock17');
});
