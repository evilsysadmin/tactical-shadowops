import test from 'node:test';
import assert from 'node:assert/strict';
import {newNexoReputation,recordNexoOutcome,nexoTrustTier,nexoAccessTier,nexoDeliveryDraw,nexoItemTier} from '../src/nexoReputation.js';
import {nexoUsedUnit,initialNexoStock,vendorQuantity,settleNexoSupply,rotateNexoShelf} from '../src/vendorStock.js';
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
 // A nobody: no 9 × 19 mm pistol of any kind, nothing reserved.
 assert.equal(vendorQuantity(wallet,'weapons','sidearm'),0);
 assert.equal(vendorQuantity(wallet,'weapons','glock17'),0);
 assert.equal(vendorQuantity(wallet,'weapons','p90'),0);
 assert.deepEqual(marketInventory(wallet,'pistols').map(w=>w.id),['makarov']);
 const first=nexoUsedUnit(wallet,'makarov');assert.ok(first.condition<70&&first.price>wallet.balance&&first.price<250,'worn, and one job away');
 assert.deepEqual(marketInventory(wallet,'smgs'),[]);
 s.setItem(ECONOMY_KEY,JSON.stringify({version:1,...wallet,balance:10000}));
 assert.equal(buyEquipmentUnit(s,'weapons','p90').reason,'reputation');
 assert.equal(buyStockLots(s,'9mm-premium').reason,'reputation');assert.equal(buyStockLots(s,'9mm-standard').reason,'reputation');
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
test('every operation brings a different shelf, deterministic per run and never above trust',()=>{
 let wallet={nexoReputation:newNexoReputation(),vendorStock:initialNexoStock(),gadgetStock:{jammers:0,vendorJammers:1}};
 const first=settleNexoSupply(wallet,1,good);
 assert.deepEqual(first,settleNexoSupply(wallet,1,good),'reopening or retrying never redraws');
 assert.notDeepEqual(first.vendorStock,wallet.vendorStock);
 const fail=settleNexoSupply(first,2,bad);
 assert.notDeepEqual(fail.vendorStock,first.vendorStock,'a failed job also finds a new shelf');
 assert.deepEqual(fail.gadgetStock,first.gadgetStock,'failures bring no jammer');
 assert.ok(new Set(Array.from({length:20},(_,i)=>nexoDeliveryDraw(i+1))).size>10);
 const shelves=new Set();
 for(let run=1;run<=60;run++){
  const next=settleNexoSupply(wallet,run,run%4?good:bad),tier=nexoTrustTier(next.nexoReputation);
  assert.notDeepEqual(next.vendorStock,wallet.vendorStock,'never the same stock twice in a row');
  for(const [group,items] of Object.entries(next.vendorStock))for(const [id,n] of Object.entries(items))if(n>0)assert.ok(nexoItemTier(group,id)<=tier,group+':'+id+' above trust '+tier);
  shelves.add(JSON.stringify(next.vendorStock));wallet={...wallet,...next};
 }
 assert.ok(shelves.size>40,'shelves vary');
});
test('a nobody never sees a Glock or an SMG; top kit is rare even for the best clients',()=>{
 let glocksOrSmgs=0,top=0,shelves=0;
 for(let run=1;run<=300;run++){
  const nobody=rotateNexoShelf(initialNexoStock(),0,run);
  glocksOrSmgs+=['glock17','service','p226','usp','uzi','mp5','mp7','p90'].reduce((n,id)=>n+nobody.weapons[id],0);
  const best=rotateNexoShelf(initialNexoStock(),3,run);
  top+=['mp5','mp7','p90'].filter(id=>best.weapons[id]>0).length;shelves++;
 }
 assert.equal(glocksOrSmgs,0);
 assert.ok(top>0&&top<shelves,'top kit appears, but not on every shelf');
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
test('legacy shelf survives until the next operation; trust loss never deletes owned equipment',()=>{
 const s=storage();s.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:10000,vendorStock:{weapons:{p90:2}},equipmentUnits:{weapons:{p90:1}}}));
 const before=readEconomy(s);
 assert.equal(nexoAccessTier(before.nexoReputation),3);
 assert.equal(vendorQuantity(before,'weapons','p90'),2);
 for(let i=0;i<5;i++){const run=beginEconomyRun(s);assert.ok(settleEconomyRun(s,run,bad).accepted);}
 const after=readEconomy(s);
 assert.equal(nexoAccessTier(after.nexoReputation),0);
 assert.equal(after.vendorStock.weapons.p90,0,'the old shelf was sold elsewhere; a distrusted crew gets no P90');
 assert.equal(after.equipmentUnits.weapons.p90,1);
 assert.equal(vendorQuantity(after,'weapons','p90'),0);
 assert.ok(marketInventory(after,'smgs','owned').some(w=>w.id==='p90'),'owned reserved material can still be sold');
});
