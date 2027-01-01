import test from 'node:test';
import assert from 'node:assert/strict';
import {askedPay} from './owed.js';
import {discardAwayWeapons,repairShopKnown,ECONOMY_KEY,readEconomy,travelTo,travelHome,beginEconomyRunWithStock,settleEconomyRun,crossHome,homewardGuns} from '../src/economy.js';
import {CONTACTS} from '../src/cityContacts.js';
import {MOTELS,ZONES,canVisit,localTime,travelQuote} from '../src/travel.js';
import {tradeWithBroker} from '../src/economy.js';
import {LOCAL_BROKERS} from '../src/localBrokers.js';
import {BROKERS,brokerHere,brokerKnown,brokerOffers,brokerSaleRows,buyFromBroker} from '../src/brokers.js';
import {weaponDefinition} from '../src/loadout.js';
import {weaponReferenceValue} from '../src/armoryEconomy.js';
import {ammoLotId} from '../src/ammunitionCatalog.js';
import {jobSite} from '../src/worldMap.js';
import {destinations} from '../src/destinations.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
// Somebody known in every town.
const TIES=Object.fromEntries(LOCAL_BROKERS.map(b=>[b.id,{trust:1}]));
const storage=(extra={})=>{const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:600,issued:3,settled:3,ownedWeapons:['kyonshang','ak47','tt33'],ammoWarehouse:1,ammoStock:{'762x25-standard':0,'25acp-standard':20,'762x39-standard':30},mercenary:{reputation:40,clients:{Rook:{attempts:3,completed:3}}},brokerTies:TIES,...extra})]]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
const essence=w=>({weapons:w.equipmentUnits.weapons,items:w.weaponInstances.items,ammo:w.ammoStock,magazines:w.magazines,sold:w.starterUnitsSold??0});
const serial=(w,model)=>w.weaponInstances.items.find(i=>i.model===model).serial;
const club=SIDE_JOBS.find(j=>j.id==='rook-club-papers'),order={id:club.id,scenario:club.scenario};
test('only the bags travel, and coming back finds everything as it was',()=>{
 const s=storage(),before=readEconomy(s),tt=serial(before,'tt33'),go=travelTo(s,'Perpiñán',[tt]);assert.equal(go.accepted,true,go.reason);
 const there=readEconomy(s);assert.equal(there.away.city,'Perpiñán');assert.deepEqual(there.equipmentUnits.weapons,{tt33:1});assert.equal(there.balance,600-travelQuote('Perpiñán',['tt33']).total);
 assert.ok(Object.keys(there.ammoStock).every(id=>!id.startsWith('25acp')));assert.equal(travelTo(s,'Marsella').accepted,false);
 const back=travelHome(s);assert.equal(back.accepted,true);const after=readEconomy(s);assert.equal(after.away,undefined);assert.deepEqual(essence(after),essence(before));assert.equal(travelHome(s).accepted,false);
});
test('La Chata is a night bus away: no border, no bribe, and nothing to buy from her at home',()=>{
 const s=storage(),q=travelQuote('Madrid',['ak47']);assert.equal(q.watch,0);assert.equal(q.palms+q.hiding,0);assert.ok(q.total<=20);
 assert.equal(brokerHere(readEconomy(s),'chata'),false);const trip=travelTo(s,'Madrid');assert.equal(trip.accepted,true,trip.reason);assert.equal(trip.stop,null);assert.equal(brokerHere(readEconomy(s),'chata'),true);assert.equal(repairShopKnown(readEconomy(s),'chata'),true);assert.equal(repairShopKnown(readEconomy(s),'nexo'),false);
 travelHome(s);assert.equal(repairShopKnown(readEconomy(s),'chata'),false);
});
test('empty bags, any city with somebody to see, and never without the fare',()=>{
 for(const city of Object.keys(CONTACTS)){assert.ok(canVisit(city)&&MOTELS[city]&&ZONES[city],city);const s=storage(),before=readEconomy(s);assert.equal(travelTo(s,city).accepted,true,city);assert.deepEqual(readEconomy(s).weaponInstances.items,[]);travelHome(s);assert.deepEqual(essence(readEconomy(s)),essence(before));}
 assert.equal(travelTo(storage({balance:10}),'Dubái').reason,'funds');assert.equal(travelTo(storage(),'Afganistán').reason,'unknown');assert.equal(travelTo(storage(),'Marsella',[99]).reason,'stale');
 assert.ok(travelQuote('Dubái',['ak47']).total>travelQuote('Dubái',[]).total);
});
test('there, only the jobs of that town, with no trip to pay and only what is in the bags',()=>{
 const s=storage(),tt=serial(readEconomy(s),'tt33');travelTo(s,'Perpiñán',[tt]);const w=readEconomy(s),bags={Vega:{primary:'tt33',secondary:null},Echo:{primary:null,secondary:null}};
 assert.equal(beginEconomyRunWithStock(s,{},3,bags,0,undefined,{id:'rook-docks',scenario:'docks-v1'}).accepted,false);
 assert.equal(beginEconomyRunWithStock(s,{},3,{...bags,Echo:{primary:'ak47',secondary:null}},0,undefined,order).accepted,false,'the rifle is at home');
 const go=beginEconomyRunWithStock(s,{},3,bags,0,undefined,order);assert.equal(go.accepted,true,go.reason);assert.equal(readEconomy(s).mercenary.active.costs,undefined);assert.equal(travelHome(s).accepted,false);
 settleEconomyRun(s,go.id,{success:true,compromised:true,shots:14,alarm:true,neutralized:5,takedowns:1,funding:'salvage',equipmentUse:{Vega:{primary:5}}},null,order);
 const after=readEconomy(s);assert.equal(after.away.city,'Perpiñán');assert.equal(after.mercenary.homeward,undefined);assert.equal(after.balance,w.balance+askedPay(w,club)-Math.round(askedPay(w,club)*.15),'and the mess is deducted');
 travelHome(s);const road=readEconomy(s);assert.deepEqual(homewardGuns(road).map(g=>[g.model,g.traced]),[['tt33',true]]);
 assert.ok(crossHome(s,road.settled,[tt]).accepted);assert.deepEqual(Object.keys(readEconomy(s).equipmentUnits.weapons).sort(),['ak47','kyonshang']);
});
test('a damaged list of what stayed home is refused, never doubled',()=>{
 const s=storage();travelTo(s,'Marsella',[serial(readEconomy(s),'tt33')]);const w=readEconomy(s),raw={version:1,...w,away:{...w.away,home:{...w.away.home,items:w.weaponInstances.items}}};s.setItem(ECONOMY_KEY,JSON.stringify(raw));assert.equal(readEconomy(s).away,undefined);
});
test('every town has its own clock',()=>{const noon=new Date('2026-07-01T10:00:00Z');assert.equal(localTime('Europe/Madrid',noon),'12:00');assert.equal(localTime(ZONES['Estambul'],noon),'13:00');assert.equal(localTime(ZONES['Buenos Aires'],noon),'07:00');});
test('each town has its counter: met by going, dealt with only in person',()=>{
 for(const b of LOCAL_BROKERS)for(const id of b.weapons)assert.ok(weaponDefinition(id)&&weaponReferenceValue(id)>0,b.id+' '+id);
 const s=storage({balance:3000});let w=readEconomy(s);assert.equal(brokerHere(w,'goran'),false);
 travelTo(s,'Belgrado');w=readEconomy(s);assert.ok(brokerKnown(w,'goran')&&brokerHere(w,'goran'));assert.equal(brokerHere(w,'chata'),false);
 const gun=brokerOffers(w,'goran').find(o=>o.kind==='weapon'),caliber=weaponDefinition(gun.model).caliber;assert.ok(gun);
 assert.ok(brokerOffers(w,'goran').some(o=>o.kind==='ammo'),'rounds even with empty hands');
 const got=tradeWithBroker(s,'buy','goran',gun.id,gun.price);assert.equal(got.accepted,true,got.reason);assert.equal(readEconomy(s).equipmentUnits.weapons[gun.model],1);assert.ok(caliber);
 travelHome(s);w=readEconomy(s);assert.ok(w.equipmentUnits.weapons[gun.model]>=1);assert.equal(tradeWithBroker(s,'buy','goran',brokerOffers(w,'goran')[0]?.id,1).accepted,false);
});
test('every counter always has something that shoots',()=>{
 for(const b of LOCAL_BROKERS)for(let settled=0;settled<30;settled++){const s=storage({issued:settled,settled,balance:3000});assert.ok(travelTo(s,b.cities[0]).accepted);const w=readEconomy(s),offers=brokerOffers(w,b.id),guns=offers.filter(o=>o.kind==='weapon');assert.ok(guns.length,b.id+settled);
  assert.ok(offers.some(o=>o.kind==='ammo'&&guns.some(g=>o.lot===ammoLotId(weaponDefinition(g.model).caliber,o.lot.split('-').at(-1)))),b.id+' rounds '+settled);}
});
test('no buying in one town to sell in another at a profit',()=>{
 for(let n=0;n<20;n++)for(const b of LOCAL_BROKERS){const s=storage({issued:n,settled:n,balance:9000});travelTo(s,b.cities[0]);const w=readEconomy(s);
  for(const o of brokerOffers(w,b.id).filter(o=>o.kind==='weapon')){const got=buyFromBroker(w,b.id,o.id,o.price);assert.ok(got.accepted,got.reason);const serial=w.weaponInstances.nextSerial;
   const rows=BROKERS.flatMap(x=>brokerSaleRows({...got.record,mercenary:{...got.record.mercenary}},x.id)).filter(r=>r.serial===serial).map(r=>r.refund);assert.ok(rows.every(r=>r<o.price),b.id+' '+o.model);}}
});
test('nobody waits for strangers: a town shows up with a contact or with work',()=>{
 let seen=false,unknown=false;for(let n=0;n<30&&!seen;n++){const s=storage({issued:n,settled:n,brokerTies:{},mercenary:{reputation:n*3}}),w=readEconomy(s),list=destinations(w);assert.ok(list.length<9);assert.ok(list.every(d=>d.job&&!d.broker));if(!list.some(d=>d.city==='Dubái')){unknown=true;assert.equal(travelTo(s,'Dubái').reason,'unknown');}
  if(!list.some(d=>d.city==='Perpiñán'))continue;seen=true;assert.equal(brokerKnown(w,'colette'),false);assert.ok(travelTo(s,'Perpiñán').accepted);
  const o=brokerOffers(readEconomy(s),'colette').find(o=>o.price<=readEconomy(s).balance);assert.ok(tradeWithBroker(s,'buy','colette',o.id,o.price).accepted);travelHome(s);assert.ok(brokerKnown(readEconomy(s),'colette'),'she remembers');}
 assert.ok(seen&&unknown);
});

test('a motel sale or disposal affects only the weapons brought along',()=>{
 const s=storage(),before=readEconomy(s),tt=serial(before,'tt33');assert.equal(travelTo(s,'Perpiñán',[tt]).accepted,true);const away=readEconomy(s);assert.equal(discardAwayWeapons(s,[serial(before,'ak47')]).accepted,false);const sold=discardAwayWeapons(s,[tt],true);assert.ok(sold.accepted&&sold.earned>0);assert.equal(sold.record.balance,away.balance+sold.earned);assert.equal(discardAwayWeapons(s,[tt]).accepted,false);assert.equal(travelHome(s).accepted,true);assert.deepEqual(Object.keys(readEconomy(s).equipmentUnits.weapons).sort(),['ak47','kyonshang']);
});
