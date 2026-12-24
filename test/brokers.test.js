import test from 'node:test';
import assert from 'node:assert/strict';
import {BROKERS,brokerKnown,brokerOffers,brokerSaleRows,buyFromBroker,sellToBroker,newBrokers} from '../src/brokers.js';
import {sanitizeEconomy,readEconomy,tradeWithBroker,ECONOMY_KEY} from '../src/economy.js';
import {weaponUnitSalePlan,equipmentUnitTradePlan} from '../src/equipmentUnitTrade.js';
import {maintenanceQuote} from '../src/equipmentMaintenance.js';
import {NEXO_WEAPON_CATALOG} from '../src/armoryEconomy.js';
const JOBS=[['rook-warehouse','Rook'],['iris-consulate','Iris'],['iris-villa-letters','Iris'],['cipher-bank-intel','Cipher'],['cipher-mall-courier','Cipher'],['mantis-war-town','Mantis'],['mantis-war-fort','Mantis']];
const wallet=(settled=8,extra={})=>{const clients={},closed={};JOBS.forEach(([id,c],i)=>{const n=clients[c]?.attempts??0;clients[c]={attempts:n+1,completed:n+1,recent:[{id,run:i+1,success:true,paid:1},...(clients[c]?.recent??[])]};closed[id]={id,run:i+1,success:true,paid:1};});return sanitizeEconomy({version:1,balance:20000,issued:settled,settled,ownedWeapons:['kyonshang','sidearm'],mercenary:{reputation:60,clients,closed},...extra});};
const memory=record=>{const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,...record})]]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
test('contacts are introductions: nobody at first, then the scrap dealer first and the good ones later',()=>{
 const fresh=sanitizeEconomy(null);assert.ok(BROKERS.every(b=>!brokerKnown(fresh,b.id)&&!brokerOffers(fresh,b.id).length));
 const w=wallet();assert.ok(BROKERS.every(b=>brokerKnown(w,b.id)));assert.equal(newBrokers(fresh,w).length,4);
 const early={mercenary:{clients:{Rook:{attempts:1,completed:1},Iris:{attempts:1,completed:1}}}};assert.deepEqual(BROKERS.filter(b=>b.known(early)).map(b=>b.id),['chata']);
 assert.equal(buyFromBroker(fresh,'chata','chata:w0:0',1).reason,'unknown-broker');
});
test('each shelf follows its speciality, stays put on reopening and changes with the next operation',()=>{
 for(const b of BROKERS){const seen=new Set();for(let s=9;s<29;s++){const w=wallet(s),offers=brokerOffers(w,b.id);assert.deepEqual(brokerOffers(w,b.id),offers);seen.add(JSON.stringify(offers));
  for(const o of offers){assert.ok(Number.isSafeInteger(o.price)&&o.price>0);if(o.kind==='weapon'){assert.ok(b.weapons.includes(o.model));assert.ok(o.condition>=b.condition[0]&&o.condition<=b.condition[1]);}}}
  assert.ok(seen.size>8,b.id);}
});
test('nothing can be bought from one contact and resold to anyone at a profit',()=>{
 for(let s=9;s<45;s++)for(const b of BROKERS)for(const offer of brokerOffers(wallet(s),b.id).filter(o=>o.kind==='weapon')){
  const w=wallet(s),bought=buyFromBroker(w,b.id,offer.id,offer.price);assert.ok(bought.accepted,bought.reason);
  const serial=w.weaponInstances.nextSerial,rows=BROKERS.flatMap(o=>brokerSaleRows(bought.record,o.id)).filter(r=>r.serial===serial).map(r=>r.refund);
  assert.ok(Math.max(weaponUnitSalePlan(bought.record,serial).refund,...rows)<offer.price,b.id+' '+offer.model);
 }
});
test('quirks: poor crews get a discount, brutes pay more, veterans of war pay less',()=>{
 const price=(w,id)=>brokerOffers(w,id).reduce((n,o)=>n+o.price,0),loud=['loud','loud','loud'],w=wallet();
 assert.ok(price({...w,balance:100},'chata')<price(w,'chata'));
 const rude={...w,mercenary:{...w.mercenary,conduct:loud}};assert.ok(price(rude,'bastian')>price(w,'bastian'));assert.ok(price(rude,'grillo')>price(w,'grillo'));
 const veteran={...w,mercenary:{...w.mercenary,closed:{...w.mercenary.closed,'mantis-war-mine':{id:'mantis-war-mine',run:8,success:true,paid:1}}}};assert.ok(price(veteran,'sable')<price(w,'sable'));
});
test('a deal is one saved write: money, unit with its condition, and the offer is gone',()=>{
 const storage=memory(wallet()),before=readEconomy(storage),offer=brokerOffers(before,'chata').find(o=>o.kind==='weapon');
 const bought=tradeWithBroker(storage,'buy','chata',offer.id,offer.price);assert.ok(bought.accepted,bought.reason);
 const after=readEconomy(storage);assert.equal(after.balance,before.balance-offer.price);assert.equal(after.weaponInstances.items.at(-1).condition,offer.condition);
 assert.ok(!brokerOffers(after,'chata').some(o=>o.id===offer.id));assert.equal(tradeWithBroker(storage,'buy','chata',offer.id,offer.price).reason,'sold-out');
 const row=brokerSaleRows(after,'chata').find(r=>r.model===offer.model);assert.ok(row.refund>row.nexo);
 assert.equal(tradeWithBroker(storage,'sell','chata',row.serial,row.refund+1).reason,'stale');
 const sold=tradeWithBroker(storage,'sell','chata',row.serial,row.refund);assert.ok(sold.accepted);assert.equal(readEconomy(storage).balance,after.balance+row.refund);
 const ammo=brokerOffers(after,'sable').find(o=>o.kind==='ammo');assert.ok(tradeWithBroker(storage,'buy','sable',ammo.id,ammo.price).accepted);assert.equal(readEconomy(storage).ammoStock[ammo.lot],(after.ammoStock[ammo.lot]??0)+20);
});
test('no deals while deployed and no buying on credit',()=>{
 const w=wallet(),offer=brokerOffers(w,'chata')[0];assert.equal(buyFromBroker({...w,issued:w.settled+1},'chata',offer.id,offer.price).reason,'deployed');
 const poor={...w,balance:160},costly=brokerOffers(poor,'bastian').find(o=>o.price>160);assert.equal(buyFromBroker(poor,'bastian',costly.id,costly.price).reason,'funds');
 assert.equal(sellToBroker(w,'grillo',1,1).reason,'refused');
});
test('buying worn, repairing and reselling is never a business, wherever it was bought',()=>{
 const war={'mantis-war-mine':{id:'mantis-war-mine',run:8,success:true,paid:1}};
 for(let s=9;s<40;s++)for(const balance of [120,20000]){const base=wallet(s),w={...base,balance,mercenary:{...base.mercenary,closed:{...base.mercenary.closed,...war}}},serial=w.weaponInstances.nextSerial;
  const deals=[...BROKERS.flatMap(b=>brokerOffers(w,b.id)).filter(o=>o.kind==='weapon'),...NEXO_WEAPON_CATALOG.map(({id})=>({model:id,...equipmentUnitTradePlan(w,'weapons',id,'buy')})).filter(p=>p.condition)];
  for(const d of deals){const having=condition=>({...w,balance:20000,equipmentUnits:{...w.equipmentUnits,weapons:{...w.equipmentUnits.weapons,[d.model]:(w.equipmentUnits.weapons[d.model]??0)+1}},weaponInstances:{...w.weaponInstances,nextSerial:serial+1,items:[...w.weaponInstances.items,{serial,model:d.model,condition}]}});
   const full=having(100),best=Math.max(weaponUnitSalePlan(full,serial).refund,...BROKERS.flatMap(b=>brokerSaleRows(full,b.id)).filter(r=>r.serial===serial).map(r=>r.refund));
   assert.ok(d.price+maintenanceQuote(having(d.condition),serial).cost>best,d.model+' '+d.condition);}
 }
});
