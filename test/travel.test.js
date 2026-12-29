import test from 'node:test';
import assert from 'node:assert/strict';
import {ECONOMY_KEY,readEconomy,travelTo,travelHome,beginEconomyRunWithStock,settleEconomyRun,crossHome,homewardGuns} from '../src/economy.js';
import {CONTACTS} from '../src/cityContacts.js';
import {MOTELS,ZONES,canVisit,localTime,travelQuote} from '../src/travel.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
const storage=(extra={})=>{const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:600,issued:3,settled:3,ownedWeapons:['kyonshang','ak47','tt33'],ammoWarehouse:1,ammoStock:{'762x25-standard':0,'25acp-standard':20,'762x39-standard':30},mercenary:{reputation:40},...extra})]]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
const essence=w=>({weapons:w.equipmentUnits.weapons,items:w.weaponInstances.items,ammo:w.ammoStock,magazines:w.magazines,sold:w.starterUnitsSold??0});
const serial=(w,model)=>w.weaponInstances.items.find(i=>i.model===model).serial;
const club=SIDE_JOBS.find(j=>j.id==='rook-club-papers'),order={id:club.id,scenario:club.scenario};
test('only the bags travel, and coming back finds everything as it was',()=>{
 const s=storage(),before=readEconomy(s),tt=serial(before,'tt33'),go=travelTo(s,'Perpiñán',[tt]);assert.equal(go.accepted,true,go.reason);
 const there=readEconomy(s);assert.equal(there.away.city,'Perpiñán');assert.deepEqual(there.equipmentUnits.weapons,{tt33:1});assert.equal(there.balance,600-travelQuote('Perpiñán',['tt33']).total);
 assert.ok(Object.keys(there.ammoStock).every(id=>!id.startsWith('25acp')));assert.equal(travelTo(s,'Marsella').accepted,false);
 const back=travelHome(s);assert.equal(back.accepted,true);const after=readEconomy(s);assert.equal(after.away,undefined);assert.deepEqual(essence(after),essence(before));assert.equal(travelHome(s).accepted,false);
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
 const after=readEconomy(s);assert.equal(after.away.city,'Perpiñán');assert.equal(after.mercenary.homeward,undefined);assert.equal(after.balance,w.balance+club.pay);
 travelHome(s);const road=readEconomy(s);assert.deepEqual(homewardGuns(road).map(g=>[g.model,g.traced]),[['tt33',true]]);
 assert.ok(crossHome(s,road.settled,[tt]).accepted);assert.deepEqual(Object.keys(readEconomy(s).equipmentUnits.weapons).sort(),['ak47','kyonshang']);
});
test('a damaged list of what stayed home is refused, never doubled',()=>{
 const s=storage();travelTo(s,'Marsella',[serial(readEconomy(s),'tt33')]);const w=readEconomy(s),raw={version:1,...w,away:{...w.away,home:{...w.away.home,items:w.weaponInstances.items}}};s.setItem(ECONOMY_KEY,JSON.stringify(raw));assert.equal(readEconomy(s).away,undefined);
});
test('every town has its own clock',()=>{const noon=new Date('2026-07-01T10:00:00Z');assert.equal(localTime('Europe/Madrid',noon),'12:00');assert.equal(localTime(ZONES['Estambul'],noon),'13:00');assert.equal(localTime(ZONES['Buenos Aires'],noon),'07:00');});
