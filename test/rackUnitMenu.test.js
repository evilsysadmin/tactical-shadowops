import test from 'node:test';
import assert from 'node:assert/strict';
import {weaponServiceActions,weaponSaleAction} from '../src/weaponServiceActions.js';
import {weaponUnitSalePlan} from '../src/equipmentUnitTrade.js';
import {menuPosition} from '../src/rackUnitMenu.js';
import {readEconomy,ECONOMY_KEY,sellWeaponUnit} from '../src/economy.js';
function setup(extra={}){
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)},base=readEconomy(storage);
 const items=[...base.weaponInstances.items,{serial:3,model:'mp5',condition:80},{serial:4,model:'mp5',condition:50},{serial:5,model:'mp5',condition:37,identified:false}];
 storage.setItem(ECONOMY_KEY,JSON.stringify({version:1,...base,balance:1000,equipmentUnits:{weapons:{kyonshang:2,mp5:3},accessories:{}},weaponInstances:{version:1,nextSerial:6,items},...extra}));
 return storage;
}
test('the picked serial is sold, even when it is not the newest copy',()=>{
 const storage=setup(),plan=weaponUnitSalePlan(readEconomy(storage),3);
 assert.ok(plan.ok);assert.equal(plan.serial,3);
 assert.equal(sellWeaponUnit(storage,3,plan.refund+1).reason,'stale');
 assert.equal(readEconomy(storage).balance,1000);
 assert.ok(sellWeaponUnit(storage,3,plan.refund).accepted);
 const after=readEconomy(storage);
 assert.equal(after.balance,1000+plan.refund);assert.equal(after.equipmentUnits.weapons.mp5,2);
 assert.deepEqual(after.weaponInstances.items.filter(i=>i.model==='mp5').map(i=>i.serial),[4,5]);
 assert.equal(sellWeaponUnit(storage,3,plan.refund).accepted,false,'no double payout');
});
test('an assigned serial is refused while its free sibling still sells',()=>{
 const storage=setup(),choices={Vega:{primary:'mp5',primarySerial:3}},wallet=readEconomy(storage);
 assert.equal(weaponUnitSalePlan(wallet,3,choices).reason,'equipped');
 assert.equal(sellWeaponUnit(storage,3,1,choices).reason,'equipped');
 assert.ok(weaponUnitSalePlan(wallet,4,choices).ok);
 assert.equal(weaponUnitSalePlan(wallet,99).reason,'not-owned');
});
test('an unanalysed weapon offers analysis only and never leaks a quote from its condition',()=>{
 const wallet=readEconomy(setup()),unit=wallet.weaponInstances.items.find(i=>i.serial===5);
 const services=weaponServiceActions(unit,wallet,{identify(){},maintain(){},upgrade(){}});
 assert.ok(services.identify.enabled);assert.equal(services.maintain,null);assert.deepEqual(services.upgrades,[]);
 const sale=weaponSaleAction(unit,weaponUnitSalePlan(wallet,5),()=>{});
 assert.equal(sale.enabled,false);assert.equal(sale.refund,null);
});
test('services carry the exact serial and expected state, and explain refusals',()=>{
 const calls=[],options={maintain:(...a)=>calls.push(a)},wallet=readEconomy(setup()),unit=wallet.weaponInstances.items.find(i=>i.serial===4);
 weaponServiceActions(unit,wallet,options).maintain.run();assert.deepEqual(calls,[[4,50]]);
 const poor=weaponServiceActions(unit,{...wallet,balance:0},options).maintain;
 assert.equal(poor.enabled,true,'the bench window shows every price');assert.equal(poor.cost,null);
 assert.equal(weaponServiceActions({...unit,condition:95},{...wallet,weaponInstances:{...wallet.weaponInstances,items:wallet.weaponInstances.items.map(i=>i.serial===4?{...i,condition:95}:i)}},options).maintain,null,'nobody they know improves it');
 const out={...wallet,issued:1,settled:0,weaponDeployment:{run:1,assignments:{Vega:{primary:4}}}};
 assert.equal(weaponServiceActions({...unit,condition:100},{...out,weaponInstances:{...out.weaponInstances,items:out.weaponInstances.items.map(i=>i.serial===4?{...i,condition:100}:i)}},options).maintain,null,'not even greyed out while deployed');
});
test('menu flips near edges and never leaves the viewport',()=>{
 const view={width:1000,height:800},size={width:300,height:400};
 assert.deepEqual(menuPosition({x:100,y:100},size,view),{left:100,top:100});
 assert.deepEqual(menuPosition({x:900,y:700},size,view),{left:600,top:392});
 assert.deepEqual(menuPosition({x:200,y:500},{width:300,height:790},view),{left:200,top:8});
});
