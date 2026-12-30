import test from 'node:test';
import assert from 'node:assert/strict';
import {BROKERS,brokerCities,brokerOffers,buyFromBroker,normalizeBrokerVisits,brokerSaleRows} from '../src/brokers.js';
import {ECONOMY_KEY,readEconomy} from '../src/economy.js';
import {identificationQuote} from '../src/equipmentIdentification.js';
import {validateWeaponInstances} from '../src/weaponInstances.js';
import {AMMO_BOX_ROUNDS} from '../src/ammunitionCatalog.js';
const wallet=run=>{const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:3000,issued:run,settled:run,ownedWeapons:['kyonshang'],mercenary:{reputation:30},brokerTies:{chata:{trust:1}}})]]);return {...readEconomy({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}),away:{city:'Madrid'}};};
const lotOf=w=>brokerOffers(w,'chata').find(o=>o.kind==='bundle');
test('now and then La Chata has a handful of wrecks at one price',()=>{
 let seen=0;for(let run=1;run<=60;run++){const lot=lotOf(wallet(run));if(!lot)continue;seen++;
  assert.ok(lot.guns.length===2||lot.guns.length===3);assert.equal(new Set(lot.guns.map(g=>g.model)).size,lot.guns.length);assert.ok(lot.guns.every(g=>g.condition>=18&&g.condition<=42));assert.ok(lot.lots.length>=1);assert.ok(lot.price>10&&lot.price<=215,String(lot.price));}
 assert.ok(seen>25&&seen<55,String(seen));
});
test('one payment brings them all, unread and with a box for each calibre',()=>{
 let run=1;while(!lotOf(wallet(run)))run++;const w=wallet(run),lot=lotOf(w),r=buyFromBroker(w,'chata',lot.id,lot.price);assert.equal(r.accepted,true,r.reason);
 const fresh=r.record.weaponInstances.items.filter(i=>i.serial>=w.weaponInstances.nextSerial);assert.deepEqual(fresh.map(i=>[i.model,i.condition,i.identified]),lot.guns.map(g=>[g.model,g.condition,false]));
 assert.ok(validateWeaponInstances(r.record.equipmentUnits.weapons,r.record.weaponInstances));assert.equal(r.record.balance,3000-lot.price);
 for(const l of lot.lots)assert.equal(r.record.ammoStock[l]-(w.ammoStock[l]??0),AMMO_BOX_ROUNDS);
 assert.equal(lotOf(r.record),undefined,'one lot a visit');assert.ok(normalizeBrokerVisits(r.record.brokerVisits,run).taken.includes('chata:g0:0'));
 assert.equal(buyFromBroker({...w,balance:lot.price-1},'chata',lot.id,lot.price).reason,'funds');
});
test('nobody makes money buying lots and selling them back',()=>{
 for(let run=1;run<=60;run++){const w=wallet(run),lot=lotOf(w);if(!lot)continue;const r=buyFromBroker(w,'chata',lot.id,lot.price).record,serials=r.weaponInstances.items.filter(i=>i.identified===false).map(i=>i.serial);
  const cost=lot.price+serials.reduce((n,s)=>n+(identificationQuote(r,s).cost??0),0),read={...r,weaponInstances:{...r.weaponInstances,items:r.weaponInstances.items.map(({identified,...i})=>i)}};
  const back=brokerSaleRows(read,'chata',{},{}).filter(x=>serials.includes(x.serial)&&!x.order).reduce((n,x)=>n+x.refund,0);assert.ok(back<cost,run+': '+back+' of '+cost);}
});
test('only those who deal in unread guns do it',()=>{for(const b of BROKERS.filter(b=>!b.blind&&!b.desk)){const w={...wallet(9),away:{city:brokerCities(b.id)[0]}};assert.ok(!brokerOffers(w,b.id).some(o=>o.kind==='bundle'),b.id);}});
