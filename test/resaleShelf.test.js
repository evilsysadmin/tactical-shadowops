import {tradeWithBroker} from './atCounter.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {ECONOMY_KEY,readEconomy,sellWeaponUnit,buyNexoResale,sanitizeEconomy} from '../src/economy.js';
import {weaponUnitSalePlan} from '../src/equipmentUnitTrade.js';
import {brokerOffers,brokerSaleRows,BROKERS} from '../src/brokers.js';
import {resaleItems,RESALE_RUNS} from '../src/resaleShelf.js';
import {maintenanceQuote,REPAIR_SHOPS} from '../src/equipmentMaintenance.js';
const memory=value=>{const data=new Map([[ECONOMY_KEY,JSON.stringify({version:1,...value})]]);return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};};
const crew=(units=['torque-38','rata-9'])=>{const w=sanitizeEconomy({balance:9000,starterWalletRepaired:true,issued:12,settled:12,ownedWeapons:units,mercenary:{reputation:60,clients:Object.fromEntries(['Rook','Iris','Cipher','Mantis'].map(c=>[c,{attempts:4,completed:4,recent:[]}]))}});
 return {...w,weaponInstances:{...w.weaponInstances,items:w.weaponInstances.items.map(i=>i.model==='torque-38'?{...i,condition:61,traits:['tuned-trigger']}:i)}};};
const unitOf=(w,model)=>w.weaponInstances.items.find(i=>i.model===model);
test('street iron sold to Joaquim waits on his counter, dearer and just as it was',()=>{
 const storage=memory(crew()),before=readEconomy(storage),unit=unitOf(before,'torque-38'),plan=weaponUnitSalePlan(before,unit.serial);
 const sold=sellWeaponUnit(storage,unit.serial,plan.refund);assert.ok(sold.accepted,sold.reason);
 const after=readEconomy(storage),[entry]=resaleItems(after,'nexo');assert.equal(entry.model,'torque-38');assert.ok(entry.price>=plan.refund*1.5);
 assert.equal(buyNexoResale(storage,entry.id,entry.price-1).reason,'stale');
 const back=buyNexoResale(storage,entry.id,entry.price);assert.ok(back.accepted,back.reason);
 const now=readEconomy(storage),again=unitOf(now,'torque-38');
 assert.equal(again.condition,61);assert.deepEqual(again.traits,['tuned-trigger']);assert.equal(now.balance,before.balance+plan.refund-entry.price);
 assert.deepEqual(resaleItems(now,'nexo'),[]);assert.equal(buyNexoResale(storage,entry.id,entry.price).reason,'sold-out');
});
test('a contact also puts it up for sale, to be bought back once',()=>{
 const storage=memory(crew()),row=brokerSaleRows(readEconomy(storage),'chata').find(r=>r.model==='torque-38'&&!r.order);assert.ok(row);
 assert.ok(tradeWithBroker(storage,'sell','chata',row.serial,row.refund).accepted);
 const offer=brokerOffers(readEconomy(storage),'chata').find(o=>o.yours);assert.ok(offer.price>=row.refund*1.5);
 const bought=tradeWithBroker(storage,'buy','chata',offer.id,offer.price);assert.ok(bought.accepted,bought.reason);
 const w=readEconomy(storage);assert.equal(unitOf(w,'torque-38').condition,61);assert.notEqual(unitOf(w,'torque-38').identified,false,'the crew already knew it');
 assert.ok(!brokerOffers(w,'chata').some(o=>o.yours));
});
test('after a few operations somebody else has taken it',()=>{
 const storage=memory(crew()),w=readEconomy(storage),unit=unitOf(w,'torque-38');sellWeaponUnit(storage,unit.serial,weaponUnitSalePlan(w,unit.serial).refund);
 const kept=readEconomy(storage),later=n=>sanitizeEconomy({...kept,issued:12+n,settled:12+n});
 assert.equal(resaleItems(later(RESALE_RUNS-1),'nexo').length,1);assert.equal(resaleItems(later(RESALE_RUNS),'nexo').length,0);
});
test('buying back, repairing and reselling never pays',()=>{
 for(const model of ['torque-38','rata-9','star-bm','zabala-12','mp5','glock17'])for(const condition of [20,45,70,100]){
  const base=crew([model,'kyonshang']),w={...base,weaponInstances:{...base.weaponInstances,items:base.weaponInstances.items.map(i=>i.model===model?{...i,condition}:i)}};
  const row=BROKERS.map(b=>[b.id,brokerSaleRows(w,b.id).find(r=>r.model===model&&!r.order)]).find(([,r])=>r);if(!row)continue;
  const storage=memory(w);assert.ok(tradeWithBroker(storage,'sell',row[0],row[1].serial,row[1].refund).accepted);
  const price=resaleItems(readEconomy(storage),row[0])[0].price,serial=row[1].serial;
  const best=to=>{const at={...w,weaponInstances:{...w.weaponInstances,items:w.weaponInstances.items.map(i=>i.serial===serial?{...i,condition:to}:i)}};return Math.max(weaponUnitSalePlan(at,serial).refund,...BROKERS.map(b=>brokerSaleRows(at,b.id).find(r=>r.serial===serial&&!r.order)?.refund??0));};
  assert.ok(price>best(condition));for(const q of REPAIR_SHOPS.map(s=>maintenanceQuote(w,serial,{shop:s.id,gunsmith:85})).filter(q=>q.cost!==null))assert.ok(price+q.cost>best(q.to),model+' '+condition+' '+q.shop);
 }
});
