import test from 'node:test';
import assert from 'node:assert/strict';
import {RESALE_PERCENT} from '../src/tradePolicy.js';
import {objectiveSalvage,guardSalvage} from '../src/missionSalvage.js';
import {weaponPrice,weaponResalePrice} from '../src/armoryEconomy.js';
import {accessoryResalePrice} from '../src/accessoryCatalog.js';
import {STARTING_CREDITS,beginEconomyRun,settleEconomyRun,readEconomy,sellEquipmentUnit} from '../src/economy.js';

const storage=()=>{const data=new Map();return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};};
test('Nexo pays 30 percent and a clean primary cache can fund a first sidearm',()=>{
 assert.equal(RESALE_PERCENT,30);
 const cache=objectiveSalvage('primary');
 assert.equal(cache.length,1);
 const item=cache[0],value=accessoryResalePrice(item.id);
 assert.equal(value,75);
 assert.ok(STARTING_CREDITS+value>=weaponPrice('sidearm'));
 const s=storage(),run=beginEconomyRun(s);
 assert.ok(settleEconomyRun(s,run,{success:true,funding:'salvage',salvage:cache}).accepted);
 const before=readEconomy(s).balance;
 assert.equal(before,STARTING_CREDITS);
 assert.equal(sellEquipmentUnit(s,item.group,item.id).refund,value);
 assert.equal(readEconomy(s).balance,before+value);
});
test('recovered equipment sells for less than its catalog price',()=>{
 for(let i=0;i<12;i++)for(const item of guardSalvage(i))if(item.group==='weapons'){
  assert.equal(weaponResalePrice(item.id),Math.floor(weaponPrice(item.id)*.3));
  assert.ok(weaponResalePrice(item.id)<weaponPrice(item.id));
 }
});
