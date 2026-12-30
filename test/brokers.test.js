import {buyFromBroker,sellToBroker,promiseToBroker,tradeWithBroker} from './atCounter.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {settleTies} from '../src/brokerTies.js';
import {STREET_IDENTIFICATION_COST} from '../src/equipmentIdentification.js';
import {brokerWord,BROKERS as ALL,brokerOrder,brokerKnown,brokerOffers,brokerSaleRows,newBrokers} from '../src/brokers.js';
import {identifyEquipmentUnit,sanitizeEconomy,readEconomy,ECONOMY_KEY} from '../src/economy.js';
import {weaponUnitSalePlan,equipmentUnitTradePlan} from '../src/equipmentUnitTrade.js';
import {maintenanceQuote,REPAIR_SHOPS} from '../src/equipmentMaintenance.js';
import {NEXO_WEAPON_CATALOG} from '../src/armoryEconomy.js';
// The four counters at home; the ones abroad are covered in travel.test.js.
const BROKERS=ALL.filter(b=>!b.local&&!b.desk);
const JOBS=[['rook-warehouse','Rook'],['iris-consulate','Iris'],['iris-villa-letters','Iris'],['cipher-bank-intel','Cipher'],['cipher-mall-courier','Cipher'],['mantis-war-town','Mantis'],['mantis-war-fort','Mantis']];
const wallet=(settled=8,extra={})=>{const clients={},closed={};JOBS.forEach(([id,c],i)=>{const n=clients[c]?.attempts??0;clients[c]={attempts:n+1,completed:n+1,recent:[{id,run:i+1,success:true,paid:1},...(clients[c]?.recent??[])]};closed[id]={id,run:i+1,success:true,paid:1};});return sanitizeEconomy({version:1,balance:20000,issued:settled,settled,ownedWeapons:['kyonshang','sidearm'],mercenary:{reputation:60,clients,closed},...extra});};
const memory=record=>{const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,...record})]]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
test('contacts are introductions: nobody at first, then the scrap dealer first and the good ones later',()=>{
 const fresh=sanitizeEconomy(null);assert.ok(BROKERS.every(b=>!brokerKnown(fresh,b.id)&&!brokerOffers(fresh,b.id).length));
 const w=wallet();assert.ok(BROKERS.every(b=>brokerKnown(w,b.id)));assert.equal(newBrokers(fresh,w).filter(b=>!b.local&&!b.desk).length,4);
 const early={nexoReputation:{version:1,wins:3},mercenary:{clients:{Rook:{attempts:1,completed:1},Iris:{attempts:1,completed:1}}}};assert.deepEqual(BROKERS.filter(b=>b.known({...early,nexoReputation:{version:1,wins:2}})),[]);assert.deepEqual(BROKERS.filter(b=>b.known(early)).map(b=>b.id),['chata']);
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
 const read=identifyEquipmentUnit(storage,after.weaponInstances.items.at(-1).serial,STREET_IDENTIFICATION_COST);assert.ok(read.accepted,read.reason);
 const known=readEconomy(storage),row=brokerSaleRows(known,'chata').find(r=>r.model===offer.model);assert.ok(row.refund>row.nexo);
 assert.equal(tradeWithBroker(storage,'sell','chata',row.serial,row.refund+1).reason,'stale');
 const sold=tradeWithBroker(storage,'sell','chata',row.serial,row.refund);assert.ok(sold.accepted);assert.equal(readEconomy(storage).balance,known.balance+row.refund);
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
   const best=condition=>{const at=having(condition);return Math.max(weaponUnitSalePlan(at,serial).refund,...BROKERS.flatMap(b=>brokerSaleRows(at,b.id)).filter(r=>r.serial===serial).map(r=>r.refund));};
   assert.ok(d.price>best(d.condition),d.model+' '+d.condition);
   for(const q of REPAIR_SHOPS.map(s=>maintenanceQuote(having(d.condition),serial,{shop:s.id,gunsmith:85})).filter(q=>q.cost!==null))assert.ok(d.price+q.cost>best(q.to),d.model+' '+d.condition+' '+q.shop);}
 }
});
const withTie=(settled,id,tie,extra={})=>({...wallet(settled,extra),brokerTies:{[id]:tie}});
test('trust: one point per operation however much is bought, better prices and a piece put aside',()=>{
 let w=wallet(9);const first=brokerOffers(w,'sable').filter(o=>o.kind==='ammo');
 for(const o of first.slice(0,2)){const r=buyFromBroker(w,'sable',o.id,o.price);assert.ok(r.accepted,r.reason);w=r.record;}
 assert.equal(w.brokerTies.sable.trust,1);assert.deepEqual(sanitizeEconomy(w).brokerTies,w.brokerTies);
 for(const b of BROKERS){const cold=brokerOffers(wallet(9),b.id),warm=brokerOffers(withTie(9,b.id,{trust:8}),b.id);
  for(const o of cold){const same=warm.find(x=>x.id===o.id);assert.ok(same&&same.price<=o.price);assert.ok(!o.aside);}
  if(b.weapons.length)assert.equal(warm.filter(o=>o.aside).length,1);}
 assert.equal(sanitizeEconomy({...wallet(9),brokerTies:{nobody:{trust:5},chata:{trust:99,order:{model:3}},bastian:'x'}}).brokerTies,undefined);
});
test('bargains turn up now and then, cheaper than the usual price',()=>{
 for(const b of BROKERS){let seen=0;for(let s=9;s<69;s++){const o=brokerOffers(wallet(s),b.id).find(x=>x.bargain);if(o){seen++;const bought=buyFromBroker(wallet(s),b.id,o.id,o.price);assert.ok(bought.accepted,bought.reason);assert.ok(!brokerOffers(bought.record,b.id).some(x=>x.id===o.id));}}assert.ok(seen>6&&seen<35,b.id+' '+seen);}
});
test('an order is a promise: accepted once, paid well when delivered, remembered when missed',()=>{
 const storage=memory(wallet(9)),order=brokerOrder(readEconomy(storage),'bastian');assert.ok(order&&!order.promised);assert.equal(brokerOrder(wallet(9),'grillo'),null);
 assert.ok(tradeWithBroker(storage,'promise','bastian').accepted);let w=readEconomy(storage);
 assert.equal(tradeWithBroker(storage,'promise','bastian').reason,'no-order');assert.deepEqual(brokerOrder(w,'bastian'),{...brokerOrder(w,'bastian'),model:order.model,min:order.min,promised:true,left:4});
 const give=condition=>{const serial=w.weaponInstances.nextSerial,model=order.model;return sanitizeEconomy({...w,equipmentUnits:{...w.equipmentUnits,weapons:{...w.equipmentUnits.weapons,[model]:(w.equipmentUnits.weapons[model]??0)+1}},weaponInstances:{...w.weaponInstances,nextSerial:serial+1,items:[...w.weaponInstances.items,{...w.weaponInstances.items[0],serial,model,condition}]}});};
 const poor=give(Math.max(1,order.min-1)),good=give(100),serial=w.weaponInstances.nextSerial;
 assert.ok(!brokerSaleRows(poor,'bastian').some(r=>r.serial===serial&&r.order));
 const row=brokerSaleRows(good,'bastian').find(r=>r.serial===serial);assert.ok(row?.order,'row');assert.ok(row.refund>row.nexo*1.2,row.refund+' / '+row.nexo);assert.equal(row.refund,order.upTo);
 const done=sellToBroker(good,'bastian',serial,row.refund);assert.ok(done.accepted&&done.order);assert.deepEqual(done.record.brokerTies.bastian,{trust:3,last:9,round:done.record.brokerTies.bastian.round});
 assert.equal(brokerOrder(done.record,'bastian'),null,'no second note until the next round');
 assert.deepEqual(settleTies({bastian:{trust:3,order:{model:'usp',min:80,due:13}}},12).bastian.order.due,13);
 assert.deepEqual(settleTies({bastian:{trust:3,order:{model:'usp',min:80,due:13}}},13),{bastian:{trust:1,missed:true}});
});
test('no contact pays more for an order than the piece costs on any contact’s shelf',()=>{
 for(let s=9;s<45;s++)for(const b of BROKERS)for(const o of brokerOffers(withTie(s,b.id,{trust:10}),b.id).filter(x=>x.kind==='weapon'))for(const c of BROKERS.filter(x=>x.wants?.[0].includes(o.model))){
  const w=withTie(s,c.id,{trust:0,order:{model:o.model,min:1,due:s+4}}),serial=w.weaponInstances.nextSerial,unit=buyFromBroker({...w,brokerTies:{...w.brokerTies,[b.id]:{...w.brokerTies[b.id],trust:10}},balance:20000},b.id,o.id,o.price);
  if(!unit.accepted)continue;const row=brokerSaleRows(unit.record,c.id).find(r=>r.serial===serial);if(row?.order)assert.ok(row.refund<=o.price,c.id+' '+o.model+' '+row.refund+'>'+o.price);
 }
});
test('whoever asked for a piece takes it unanalysed; without the order it has to be checked first',()=>{
 const base=wallet(9),serial=base.weaponInstances.nextSerial,order={model:'torque-38',min:46,due:13,site:'warehouse-v1'};
 const carry=(tie,condition=57)=>sanitizeEconomy({...base,brokerTies:{chata:tie},equipmentUnits:{...base.equipmentUnits,weapons:{...base.equipmentUnits.weapons,'torque-38':(base.equipmentUnits.weapons['torque-38']??0)+1}},weaponInstances:{...base.weaponInstances,nextSerial:serial+1,items:[...base.weaponInstances.items,{...base.weaponInstances.items[0],serial,model:'torque-38',condition,identified:false}]}});
 const find=w=>brokerSaleRows(w,'chata').find(r=>r.serial===serial),w=carry({trust:1,order}),row=find(w);assert.ok(row?.order);
 const done=sellToBroker(w,'chata',serial,row.refund);assert.ok(done.accepted&&done.order);assert.equal(done.record.brokerTies.chata.order,undefined);
 assert.equal(find(carry({trust:1})),undefined);assert.equal(find(carry({trust:1,order},45)),undefined);
});
test('a promise comes with a tip about a place',()=>{
 for(const id of ['chata','bastian','sable']){let s=9;while(!brokerOrder(wallet(s),id))s++;const made=promiseToBroker(wallet(s),id);assert.ok(made.accepted);assert.match(made.record.brokerTies[id].order.site,/-v1$/);assert.equal(sanitizeEconomy(made.record).brokerTies[id].order.site,made.record.brokerTies[id].order.site);}
});

test('a shady contact gives a figure and an opinion, and sells the piece unanalysed',()=>{
 const w=wallet(),chata=BROKERS.find(b=>b.id==='chata'),offer=brokerOffers(w,'chata').find(o=>o.kind==='weapon');
 const word=brokerWord(chata,offer);assert.ok(word.damage>0);assert.doesNotMatch(word.state+word.facts,/\d/,'never a percentage');
 const bought=buyFromBroker(w,'chata',offer.id,offer.price),unit=bought.record.weaponInstances.items.at(-1);
 assert.equal(unit.identified,false);assert.equal(unit.condition,offer.condition);
 assert.equal(sanitizeEconomy(bought.record).weaponInstances.items.at(-1).identified,false,'the save keeps it');
 assert.ok(!brokerSaleRows(bought.record,'chata',{}).some(r=>r.serial===unit.serial),'nobody buys back a mystery');
 const fine=brokerOffers(w,'bastian').find(o=>o.kind==='weapon');
 assert.notEqual(buyFromBroker(w,'bastian',fine.id,fine.price).record.weaponInstances.items.at(-1).identified,false,'the gunsmith vouches for his');
});
test('orders ask in words, and any piece that deserves them is accepted',async()=>{
 const {conditionFloor,conditionWanted,conditionImpression}=await import('../src/weaponConditionEffects.js');
 for(let c=1;c<=100;c++){assert.ok(conditionFloor(c)<=c);assert.equal(conditionWanted(conditionFloor(c)),conditionImpression(c));}
 assert.equal(conditionWanted(48),'Usada, pero entera','an older promise never sounds easier than it is');
});
