import test from 'node:test';
import assert from 'node:assert/strict';
import {AMMO_LOTS,AMMO_BOX_ROUNDS,ammoLotId,ammoLotProfile} from '../src/ammunitionCatalog.js';
import {normalizeAmmoStock,buyAmmoLots,sellAmmoLots,reserveAmmoLots,planRoundDraw,returnCarriedRounds,legacyAmmoGrant,starterAmmoStock,ammoRoundsByCaliber} from '../src/ammunitionStock.js';
import {weaponDefinition} from '../src/loadout.js';
import {ECONOMY_KEY,readEconomy,buyStockLots,sellStockLots,buyAccessoryLicense,beginEconomyRun,beginEconomyRunWithStock,settleEconomyRun} from '../src/economy.js';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};};
const id=ammoLotId('9 × 19 mm','surplus'),price=ammoLotProfile(id).price,refund=Math.floor(price*.6),box=AMMO_BOX_ROUNDS;
const nine=q=>ammoLotId('9 × 19 mm',q);
const mp5Load=weaponDefinition('mp5').capacity+weaponDefinition('mp5').initialReserve;
test('Joaquim trades whole boxes; the warehouse counts rounds',()=>{
 const wallet={balance:1000,ammoStock:{},issued:4,settled:3},before=JSON.stringify(wallet);
 const first=buyAmmoLots(wallet,id,2);assert.ok(first.accepted);assert.equal(first.rounds,2*box);assert.equal(first.record.balance,1000-2*price);
 const next=buyAmmoLots(first.record,id);assert.equal(next.record.ammoStock[id],3*box);
 const sold=sellAmmoLots(next.record,id,2);assert.ok(sold.accepted);assert.equal(sold.refund,refund*2);assert.equal(sold.record.ammoStock[id],box);
 assert.equal(sellAmmoLots(sold.record,id,2).reason,'stock');
 assert.deepEqual(sellAmmoLots(sold.record,id).record.ammoStock,{});
 // A loose handful is not a box: Joaquim will not buy it.
 assert.equal(sellAmmoLots({balance:0,ammoStock:{[id]:box-1}},id).reason,'stock');
 assert.equal(sold.record.issued,4);assert.equal(sold.record.settled,3);
 assert.equal(JSON.stringify(wallet),before);
 assert.equal(buyAmmoLots({...wallet,balance:0},id).reason,'funds');
 for(const q of [-1,0,1.5,NaN,Infinity,'2'])assert.equal(buyAmmoLots(wallet,id,q).reason,'quantity');
 for(const unknown of ['__proto__','constructor',null,'norinco-surplus'])assert.equal(buyAmmoLots(wallet,unknown).reason,'unknown');
 assert.equal(buyAmmoLots(wallet,id,Number.MAX_SAFE_INTEGER).reason,'overflow');
 assert.equal(sellAmmoLots({balance:Number.MAX_SAFE_INTEGER,ammoStock:{[id]:box}},id).reason,'overflow');
});
test('old caliber-less lots become boxes of 9 mm and malformed stock is dropped',()=>{
 const data=JSON.parse('{"__proto__":9,"constructor":10,"missing":4}');data[id]=3;data[AMMO_LOTS[1].id]=-2;
 assert.deepEqual(normalizeAmmoStock(data),{[id]:3});
 assert.deepEqual(normalizeAmmoStock({[id]:Infinity}),{});
 assert.deepEqual(normalizeAmmoStock({'norinco-surplus':2,'service-standard':1,'norinco-standard':1,'magnum-select':1,[id]:5}),{[nine('surplus')]:5+2*box,[nine('standard')]:2*box,[nine('premium')]:box});
 assert.deepEqual(normalizeAmmoStock(normalizeAmmoStock({'magnum-select':1})),{[nine('premium')]:box},'migration is idempotent');
});
test('a new crew gets junk rounds for its Ravens; an old save a full load per weapon it owns',()=>{
 const fresh=readEconomy(storage());
 assert.deepEqual(fresh.ammoStock,starterAmmoStock());assert.deepEqual(ammoRoundsByCaliber(fresh.ammoStock),{'.25 ACP':40});
 const s=storage();s.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:800,issued:2,settled:2,equipmentUnits:{weapons:{kyonshang:2,mp5:1},accessories:{}},ammoStock:{'norinco-surplus':1}}));
 assert.deepEqual(readEconomy(s).ammoStock,{[ammoLotId('.25 ACP','standard')]:28,[nine('surplus')]:box,[nine('standard')]:mp5Load});
 assert.deepEqual(legacyAmmoGrant({mp5:1,unknown:3,glock17:-1}),{[nine('standard')]:mp5Load});
 // Granted once: a warehouse save keeps what it has, even nothing.
 s.setItem(ECONOMY_KEY,JSON.stringify({...JSON.parse(s.getItem(ECONOMY_KEY)),ammoWarehouse:1,ammoStock:{}}));
 assert.deepEqual(readEconomy(s).ammoStock,{});
});
test('stock transactions survive reload and mission rewards with the existing wallet',()=>{
 const s=storage();s.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:1000,ownedWeapons:['kyonshang'],ammoWarehouse:1,ammoStock:{},vendorStock:{ammo:{[id]:4}}}));
 assert.ok(buyStockLots(s,id,2).accepted);
 assert.ok(buyAccessoryLicense(s,'optic').accepted);
 const run=beginEconomyRun(s);assert.ok(settleEconomyRun(s,run,{success:true}).accepted);
 assert.equal(readEconomy(s).ammoStock[id],2*box);
 // Joaquim's shelf rotated after the operation; restock this lot to test persistence.
 s.setItem(ECONOMY_KEY,JSON.stringify({...JSON.parse(s.getItem(ECONOMY_KEY)),vendorStock:{ammo:{[id]:4}}}));
 const before=readEconomy(s).balance;
 const bad={getItem:s.getItem,setItem(){throw Error('quota');}};
 assert.equal(sellStockLots(bad,id).reason,'storage');assert.equal(buyStockLots(bad,id).reason,'storage');
 assert.equal(readEconomy(s).balance,before);assert.equal(readEconomy(s).ammoStock[id],2*box);
 assert.ok(sellStockLots(s,id,2).accepted);assert.deepEqual(readEconomy(s).ammoStock,{});
 assert.equal(readEconomy(s).balance,before+refund*2);
 assert.equal(sellStockLots(s,id).reason,'stock');
 assert.ok(readEconomy(s).ownedAccessories.includes('optic'));
});
test('multi-lot reservation is all-or-nothing and leaves the wallet immutable',()=>{
 const second=AMMO_LOTS[1].id,wallet={balance:100,ammoStock:{[id]:2,[second]:1}},before=JSON.stringify(wallet);
 const result=reserveAmmoLots(wallet,{[id]:2,[second]:1});
 assert.ok(result.accepted);assert.deepEqual(result.reserved,{[id]:2,[second]:1});assert.deepEqual(result.record.ammoStock,{});assert.equal(result.record.balance,100);
 for(const selection of [{[id]:1,[second]:2},{[id]:1,missing:1},{[id]:-1},{[id]:1.5},[],null,JSON.parse('{"__proto__":1}')]){
  const rejected=reserveAmmoLots(wallet,selection);assert.equal(rejected.accepted,false);assert.equal(rejected.record,wallet);
 }
 assert.equal(JSON.stringify(wallet),before);
});
test('weapons draw the best rounds first, in order, and never more than the warehouse holds',()=>{
 const stock={[nine('surplus')]:30,[nine('standard')]:10,[ammoLotId('.25 ACP','surplus')]:5};
 const plan=planRoundDraw(stock,[{caliber:'9 × 19 mm',rounds:24},{caliber:'.25 ACP',rounds:14},{caliber:'9 × 19 mm',rounds:24},{caliber:'.38 Special',rounds:10}]);
 assert.deepEqual(plan.allocated,[24,5,16,0]);
 assert.deepEqual(plan.selection,{[ammoLotId('.25 ACP','surplus')]:5,[nine('surplus')]:30,[nine('standard')]:10});
 assert.deepEqual(planRoundDraw(stock,null),{selection:{},allocated:[]});
 assert.deepEqual(planRoundDraw({},[{caliber:'bogus',rounds:3},{caliber:'9 × 19 mm',rounds:-1}]).allocated,[0,0]);
});
test('rounds carried home return as the best of what was drawn; extra pickups as junk',()=>{
 const drawn={[nine('premium')]:5,[nine('surplus')]:20};
 const back=returnCarriedRounds({[nine('standard')]:3},drawn,{'9 × 19 mm':12,'.38 Special':6,bogus:4,'.22 LR':-1});
 assert.ok(back.ok);assert.equal(back.returned,18);
 assert.deepEqual(back.stock,{[ammoLotId('.38 Special','surplus')]:6,[nine('surplus')]:7,[nine('standard')]:3,[nine('premium')]:5});
 assert.deepEqual(returnCarriedRounds({[id]:1},drawn,undefined),{ok:true,stock:{[id]:1},returned:0});
 assert.equal(returnCarriedRounds({[id]:Number.MAX_SAFE_INTEGER},{},{'9 × 19 mm':1}).ok,false);
});
test('rounds counted by quality come back exactly, never better than they went out',()=>{
 const drawn={[nine('premium')]:2,[nine('surplus')]:10};
 const back=returnCarriedRounds({},drawn,{'9 × 19 mm':{premium:5,surplus:3,standard:1},'.25 ACP':{surplus:4}});
 assert.deepEqual(back.stock,{[ammoLotId('.25 ACP','surplus')]:4,[nine('surplus')]:7,[nine('premium')]:2});assert.equal(back.returned,13);
 assert.equal(returnCarriedRounds({},drawn,{'9 × 19 mm':'many'}).returned,0);
});
test('run issuance draws rounds atomically, and settlement returns what came home',()=>{
 const s=storage();s.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:500,ammoWarehouse:1,ammoStock:{[id]:30}}));
 const before=readEconomy(s);const bad={getItem:s.getItem,setItem(){throw Error('quota');}};
 assert.equal(beginEconomyRunWithStock(bad,{[id]:20},before.issued).reason,'storage');assert.deepEqual(readEconomy(s),before);
 assert.equal(beginEconomyRunWithStock(s,{[id]:31},before.issued).reason,'stock');assert.deepEqual(readEconomy(s),before);
 const result=beginEconomyRunWithStock(s,{[id]:20},before.issued);assert.ok(result.accepted);assert.equal(result.id,before.issued+1);
 assert.equal(readEconomy(s).ammoStock[id],10);assert.deepEqual(readEconomy(s).roundDeployment,{run:result.id,drawn:{[id]:20}});
 assert.equal(beginEconomyRunWithStock(s,{[id]:1},before.issued).reason,'stale');assert.equal(readEconomy(s).ammoStock[id],10);
 const settled=settleEconomyRun(s,result.id,{success:true,roundsCarried:{'9 × 19 mm':7,'.25 ACP':3}});
 assert.ok(settled.accepted);assert.equal(settled.returnedRounds,10);
 assert.deepEqual(readEconomy(s).ammoStock,{[ammoLotId('.25 ACP','surplus')]:3,[id]:17});
 assert.equal(readEconomy(s).roundDeployment,undefined);assert.equal(readEconomy(s).balance,800);
});
test('a failed operation still returns what standing operatives carry; no evidence returns nothing',()=>{
 const s=storage();s.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:0,ammoWarehouse:1,ammoStock:{[nine('standard')]:20}}));
 const run=beginEconomyRunWithStock(s,{[nine('standard')]:20},0);
 assert.ok(settleEconomyRun(s,run.id,{success:false,roundsCarried:{'9 × 19 mm':4}}).accepted);
 assert.deepEqual(readEconomy(s).ammoStock,{[nine('standard')]:4});
 const next=beginEconomyRunWithStock(s,{[nine('standard')]:4},run.id);
 assert.equal(settleEconomyRun(s,next.id,{success:false}).returnedRounds,0);
 assert.deepEqual(readEconomy(s).ammoStock,{});
});
