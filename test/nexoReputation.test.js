import test from 'node:test';
import assert from 'node:assert/strict';
import {newNexoReputation,recordNexoOutcome,nexoTrustTier,nexoAccessTier,nexoDeliveryDraw} from '../src/nexoReputation.js';
import {initialNexoStock,vendorQuantity,settleNexoSupply} from '../src/vendorStock.js';
import {readEconomy,beginEconomyRun,settleEconomyRun,buyEquipmentUnit,buyStockLots,ECONOMY_KEY} from '../src/economy.js';
import {marketInventory} from '../src/marketInventory.js';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)}};
const good={success:true,clean:true,health:200,alarm:false};
const bad={success:false};
const advance=(state,report,n)=>{for(let i=0;i<n;i++)state=recordNexoOutcome(state,report);return state;};
test('new companies have a small assortment and no access to reserved merchandise',()=>{
 const s=storage(),wallet=readEconomy(s);
 assert.equal(nexoTrustTier(wallet.nexoReputation),0);
 assert.equal(wallet.gadgetStock.vendorJammers,1);
 assert.equal(vendorQuantity(wallet,'weapons','glock17'),1);
 assert.equal(vendorQuantity(wallet,'weapons','p90'),0);
 assert.equal(marketInventory(wallet,'pistols').length,3);
 assert.deepEqual(marketInventory(wallet,'smgs'),[]);
 s.setItem(ECONOMY_KEY,JSON.stringify({version:1,...wallet,balance:10000}));
 assert.equal(buyEquipmentUnit(s,'weapons','p90').reason,'reputation');
 assert.equal(buyStockLots(s,'magnum-select').reason,'reputation');
});
test('trust requires recent reliability as well as cumulative successful extractions',()=>{
 const rookie=newNexoReputation(),trusted=advance(rookie,good,10);
 assert.equal(nexoTrustTier(advance(rookie,good,2)),1);
 assert.equal(nexoTrustTier(advance(rookie,good,5)),2);
 assert.equal(nexoTrustTier(trusted),3);
 assert.equal(nexoTrustTier(advance(trusted,bad,3)),0);
 assert.ok(nexoTrustTier(advance(rookie,{success:true,alarm:true},15))<=1);
 assert.equal(nexoTrustTier(advance(advance(trusted,bad,5),good,5)),3);
});
test('shipments are deterministic, scarce, never above trust, and failures never restock',()=>{
 const wallet={nexoReputation:newNexoReputation(),vendorStock:initialNexoStock(),gadgetStock:{jammers:0,vendorJammers:1}};
 const first=settleNexoSupply(wallet,1,good);
 assert.deepEqual(first,settleNexoSupply(wallet,1,good));
 assert.equal(first.vendorStock.weapons.p90,0);
 assert.equal(first.vendorStock.ammo['magnum-select'],0);
 const fail=settleNexoSupply(first,2,bad);
 assert.deepEqual(fail.vendorStock,first.vendorStock);
 assert.deepEqual(fail.gadgetStock,first.gadgetStock);
 assert.ok(new Set(Array.from({length:20},(_,i)=>nexoDeliveryDraw(i+1))).size>10);
 const second=settleNexoSupply(first,2,good);
 assert.equal(nexoTrustTier(second.nexoReputation),1);
 assert.ok(['service','p226','uzi'].some(id=>second.vendorStock.weapons[id]>0)||second.vendorStock.accessories.optic>0||second.vendorStock.ammo['norinco-standard']>0);
});
test('failed persistence and repeated settlement never award another shipment or reputation',()=>{
 const s=storage(),run=beginEconomyRun(s),before=readEconomy(s);
 const broken={getItem:s.getItem,setItem(){throw Error('quota');}};
 assert.equal(settleEconomyRun(broken,run,good).accepted,false);
 assert.deepEqual(readEconomy(s),before);
 assert.ok(settleEconomyRun(s,run,good).accepted);
 const after=readEconomy(s);
 assert.equal(after.nexoReputation.wins,1);
 assert.equal(settleEconomyRun(s,run,good).accepted,false);
 assert.deepEqual(readEconomy(s),after);
});
test('legacy stock is preserved and trust loss restricts access without deleting owned equipment or shelf stock',()=>{
 const s=storage();s.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:10000,vendorStock:{weapons:{p90:2}},equipmentUnits:{weapons:{p90:1}}}));
 const before=readEconomy(s);
 assert.equal(nexoAccessTier(before.nexoReputation),3);
 assert.equal(vendorQuantity(before,'weapons','p90'),2);
 for(let i=0;i<5;i++){const run=beginEconomyRun(s);assert.ok(settleEconomyRun(s,run,bad).accepted);}
 const after=readEconomy(s);
 assert.equal(nexoAccessTier(after.nexoReputation),0);
 assert.equal(after.vendorStock.weapons.p90,2);
 assert.equal(after.equipmentUnits.weapons.p90,1);
 assert.equal(vendorQuantity(after,'weapons','p90'),0);
 assert.ok(marketInventory(after,'smgs').some(w=>w.id==='p90'),'owned reserved material remains visible for resale');
});
