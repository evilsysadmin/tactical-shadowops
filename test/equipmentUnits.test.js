import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeEquipmentUnits,equipmentAvailability,canAllocateEquipment,deploymentStockIssues,deploymentStockStatus} from '../src/equipmentUnits.js';

test('new squad owns exactly two basic pistols and no other equipment units',()=>{
 assert.deepEqual(normalizeEquipmentUnits(null),{weapons:{kyonshang:2},accessories:{}});
});
test('migration preserves legitimate duplicate assignments for licensed models once',()=>{
 const choices={Vega:{primary:'mp5',secondary:'usp',primaryAccessory:'optic'},Echo:{primary:'mp5',primaryAccessory:'optic',secondaryAccessory:'extended-mag'},Unknown:{primary:'usp'}};
 const wallet={ownedWeapons:['mp5','usp','missing'],ownedAccessories:['optic']};
 assert.deepEqual(normalizeEquipmentUnits(wallet,choices),{weapons:{kyonshang:2,mp5:2,usp:1},accessories:{optic:2}});
});
test('explicit counts are authoritative and never recreated from stale legacy licenses or assignments',()=>{
 const wallet={ownedWeapons:['mp5','usp'],ownedAccessories:['optic'],equipmentUnits:{weapons:{mp5:1,usp:0,kyonshang:99,unknown:3},accessories:{optic:-1,'extended-mag':2,missing:4}}};
 const choices={Vega:{primary:'mp5'},Echo:{primary:'mp5'}};
 const before=JSON.stringify(wallet);
 const units=normalizeEquipmentUnits(wallet,choices);
 assert.deepEqual(units,{weapons:{kyonshang:2,mp5:1},accessories:{'extended-mag':2}});
 assert.equal(JSON.stringify(wallet),before);
 assert.deepEqual(normalizeEquipmentUnits({...wallet,equipmentUnits:units},choices),units);
 assert.deepEqual(equipmentAvailability(units,choices,'weapons','mp5'),{owned:1,assigned:2,available:0});
});
test('finite stock prevents a second operative from allocating the same sole unit',()=>{
 const units=normalizeEquipmentUnits({equipmentUnits:{weapons:{mp5:1},accessories:{optic:1}}});
 const choices={Vega:{primary:'mp5',primaryAccessory:'optic'},Echo:{primary:'kyonshang'}};
 assert.equal(canAllocateEquipment(units,choices,'weapons','mp5','Echo','primary'),false);
 assert.equal(canAllocateEquipment(units,choices,'weapons','mp5','Vega','primary'),true);
 assert.equal(canAllocateEquipment(units,choices,'weapons','kyonshang','Vega','primary'),true);
 assert.equal(canAllocateEquipment(units,choices,'accessories','optic','Echo','primaryAccessory'),false);
 assert.equal(canAllocateEquipment(units,choices,'accessories','optic','Vega','secondaryAccessory'),false);
 assert.equal(canAllocateEquipment(units,choices,'weapons','mp5','Unknown','primary'),false);
 assert.equal(canAllocateEquipment(units,choices,'weapons','mp5','Vega','primaryAccessory'),false);
 assert.equal(canAllocateEquipment(units,choices,'__proto__','mp5','Vega','primary'),false);
 assert.deepEqual(equipmentAvailability(units,choices,'weapons','kyonshang'),{owned:2,assigned:1,available:1});
});
test('invalid count entries cannot become inventory',()=>{
 assert.deepEqual(normalizeEquipmentUnits({equipmentUnits:{weapons:{mp5:1.5,usp:Infinity,service:'2',p90:Number.MAX_SAFE_INTEGER+1},accessories:{optic:NaN}}}),{weapons:{kyonshang:2},accessories:{}});
});

test('deployment audit reports only known shortages without inflating stock or mutating assignments',()=>{
 const units=normalizeEquipmentUnits({equipmentUnits:{weapons:{mp5:1},accessories:{optic:1}}});
 const choices={Vega:{primary:'mp5',primaryAccessory:'optic'},Echo:{primary:'mp5',primaryAccessory:'optic',secondary:'usp'}};
 const before=JSON.stringify([units,choices]),issues=deploymentStockIssues(units,choices);
 assert.equal(issues.length,3);
 assert.deepEqual(issues.find(i=>i.id==='mp5'),{group:'weapons',id:'mp5',name:'HK MP5',owned:1,assigned:2,missing:1});
 assert.equal(issues.find(i=>i.id==='usp').owned,0);
 assert.equal(issues.find(i=>i.id==='optic').missing,1);
 assert.equal(JSON.stringify([units,choices]),before);
 assert.deepEqual(deploymentStockIssues(units,{Vega:{primary:'mp5',primaryAccessory:'optic'},Echo:{primary:'kyonshang'}}),[]);
 assert.deepEqual(deploymentStockIssues(units,{}),[]);
});

test('deployment guard blocks over-allocation and clears when the squad has enough units',()=>{
 const choices={Vega:{primary:'mp5',primaryAccessory:'optic'},Echo:{primary:'mp5',primaryAccessory:'optic'}};
 const limited=normalizeEquipmentUnits({equipmentUnits:{weapons:{mp5:1},accessories:{optic:1}}});
 const before=JSON.stringify([limited,choices]),status=deploymentStockStatus(limited,choices);
 assert.equal(status.ok,false);assert.equal(status.issues.length,2);assert.match(status.message,/2 asignadas \/ 1 en propiedad/);
 assert.equal(JSON.stringify([limited,choices]),before);
 const enough=normalizeEquipmentUnits({equipmentUnits:{weapons:{mp5:2},accessories:{optic:2}}});
 assert.deepEqual(deploymentStockStatus(enough,choices),{ok:true,issues:[],message:''});
 assert.deepEqual(deploymentStockStatus(limited,{Vega:{primary:'mp5'},Echo:{primary:'kyonshang'}}),{ok:true,issues:[],message:''});
});
