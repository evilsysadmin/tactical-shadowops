import test from 'node:test';
import assert from 'node:assert/strict';
import {AMMO_LOTS,ammoLotProfile} from '../src/ammunitionCatalog.js';
import {normalizeAmmoStock,buyAmmoLots,sellAmmoLots,reserveAmmoLots} from '../src/ammunitionStock.js';
import {ECONOMY_KEY,readEconomy,buyStockLots,sellStockLots,buyAccessoryLicense,beginEconomyRun,beginEconomyRunWithStock,settleEconomyRun} from '../src/economy.js';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};};
const id=AMMO_LOTS[0].id,price=ammoLotProfile(id).price,refund=Math.floor(price*.6);
test('lot inventory is additive, immutable and bounded by stock and credits',()=>{
 const wallet={balance:1000,ammoStock:{},issued:4,settled:3},before=JSON.stringify(wallet);
 const first=buyAmmoLots(wallet,id,2);assert.ok(first.accepted);assert.equal(first.record.balance,1000-2*price);
 const next=buyAmmoLots(first.record,id);assert.equal(next.record.ammoStock[id],3);
 const sold=sellAmmoLots(next.record,id,2);assert.ok(sold.accepted);assert.equal(sold.refund,refund*2);assert.equal(sold.record.ammoStock[id],1);
 assert.equal(sellAmmoLots(sold.record,id,2).reason,'stock');
 assert.deepEqual(sellAmmoLots(sold.record,id).record.ammoStock,{});
 assert.equal(sold.record.issued,4);assert.equal(sold.record.settled,3);
 assert.equal(JSON.stringify(wallet),before);
 assert.equal(buyAmmoLots({...wallet,balance:0},id).reason,'funds');
 for(const q of [-1,0,1.5,NaN,Infinity,'2'])assert.equal(buyAmmoLots(wallet,id,q).reason,'quantity');
 for(const unknown of ['__proto__','constructor',null])assert.equal(buyAmmoLots(wallet,unknown).reason,'unknown');
 assert.equal(buyAmmoLots(wallet,id,Number.MAX_SAFE_INTEGER).reason,'overflow');
 assert.equal(sellAmmoLots({balance:Number.MAX_SAFE_INTEGER,ammoStock:{[id]:1}},id).reason,'overflow');
});
test('legacy wallets and malformed stock migrate without creating inventory',()=>{
 const s=storage();s.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:800,issued:2,settled:1,ownedWeapons:['mp5']}));
 assert.deepEqual(readEconomy(s).ammoStock,{});assert.equal(readEconomy(s).balance,800);
 const data=JSON.parse('{"__proto__":9,"constructor":10,"missing":4}');data[id]=3;data[AMMO_LOTS[1].id]=-2;
 assert.deepEqual(normalizeAmmoStock(data),{[id]:3});
 assert.deepEqual(normalizeAmmoStock({[id]:Infinity}),{});
});
test('stock transactions survive reload and mission rewards with the existing wallet',()=>{
 const s=storage();s.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:1000,ownedWeapons:['kyonshang']}));
 assert.ok(buyStockLots(s,id,2).accepted);
 assert.ok(buyAccessoryLicense(s,'optic').accepted);
 const run=beginEconomyRun(s);assert.ok(settleEconomyRun(s,run,{success:true}).accepted);
 assert.equal(readEconomy(s).ammoStock[id],2);
 // NEXO's shelf rotated after the operation; restock this lot to test persistence.
 s.setItem(ECONOMY_KEY,JSON.stringify({...JSON.parse(s.getItem(ECONOMY_KEY)),vendorStock:{ammo:{[id]:4}}}));
 const before=readEconomy(s).balance;
 const bad={getItem:s.getItem,setItem(){throw Error('quota');}};
 assert.equal(sellStockLots(bad,id).reason,'storage');assert.equal(buyStockLots(bad,id).reason,'storage');
 assert.equal(readEconomy(s).balance,before);assert.equal(readEconomy(s).ammoStock[id],2);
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
test('run issuance and stock reservation persist together, and stale retries do not debit twice',()=>{
 const s=storage();s.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:500,ammoStock:{[id]:3}}));
 const before=readEconomy(s);const bad={getItem:s.getItem,setItem(){throw Error('quota');}};
 assert.equal(beginEconomyRunWithStock(bad,{[id]:2},before.issued).reason,'storage');assert.deepEqual(readEconomy(s),before);
 assert.equal(beginEconomyRunWithStock(s,{[id]:4},before.issued).reason,'stock');assert.deepEqual(readEconomy(s),before);
 const result=beginEconomyRunWithStock(s,{[id]:2},before.issued);assert.ok(result.accepted);assert.equal(result.id,before.issued+1);assert.equal(readEconomy(s).ammoStock[id],1);
 assert.equal(beginEconomyRunWithStock(s,{[id]:1},before.issued).reason,'stale');assert.equal(readEconomy(s).ammoStock[id],1);
 assert.ok(settleEconomyRun(s,result.id,{success:true}).accepted);assert.equal(readEconomy(s).ammoStock[id],1);assert.equal(readEconomy(s).balance,800);
});
