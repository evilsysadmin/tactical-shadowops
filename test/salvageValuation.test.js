import test from 'node:test';
import assert from 'node:assert/strict';
import {salvageResaleValue} from '../src/salvageValuation.js';
import {weaponResalePrice} from '../src/armoryEconomy.js';
import {accessoryResalePrice} from '../src/accessoryCatalog.js';
import {beginEconomyRun,settleEconomyRun,readEconomy,sellEquipmentUnit} from '../src/economy.js';

const loot=[{group:'weapons',id:'sidearm',quantity:2},{group:'accessories',id:'optic',quantity:1}];
test('valuation follows existing fictional Nexo resale prices without modifying recovered equipment',()=>{
 const before=JSON.stringify(loot);
 assert.equal(salvageResaleValue(loot),2*weaponResalePrice('sidearm')+accessoryResalePrice('optic'));
 assert.equal(JSON.stringify(loot),before);
 assert.equal(salvageResaleValue([]),0);
 for(const invalid of [null,[null],[{group:'weapons',id:'kyonshang',quantity:1}],[{group:'unknown',id:'optic',quantity:1}],[{group:'accessories',id:'optic',quantity:0}],[{group:'accessories',id:'optic',quantity:Number.MAX_SAFE_INTEGER}]])assert.equal(salvageResaleValue(invalid),null);
});
test('recovered stock becomes credits only through actual sale of free units',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const run=beginEconomyRun(storage),settled=settleEconomyRun(storage,run,{success:true,salvage:loot});
 assert.equal(settled.accepted,true);
 const initial=readEconomy(storage).balance;
 const estimate=salvageResaleValue(loot);
 assert.equal(readEconomy(storage).balance,initial);
 for(const {group,id,quantity} of loot)for(let i=0;i<quantity;i++)assert.equal(sellEquipmentUnit(storage,group,id).accepted,true);
 assert.equal(readEconomy(storage).balance,initial+estimate);
 assert.equal(sellEquipmentUnit(storage,'weapons','sidearm').accepted,false);
});
