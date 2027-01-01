import test from 'node:test';
import assert from 'node:assert/strict';
import {nexoOffers,nexoSaleRows} from '../src/nexoShelf.js';
import {ECONOMY_KEY,readEconomy,tradeWithNexo} from '../src/economy.js';
const memory=record=>{const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,...record})]]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
const stock={weapons:{makarov:1,sidearm:2},accessories:{'extended-mag':1},ammo:{'9mm-surplus':3}};
const crew=(more={})=>memory({balance:2000,vendorStock:stock,nexoReputation:{version:1,wins:0,recent:[],legacy:true},ownedWeapons:['kyonshang','tt33'],...more});
test('every kind of goods lies on the same counter and changes hands at its tag',()=>{
 const s=crew(),before=readEconomy(s),kinds=nexoOffers(before).map(o=>o.kind);
 for(const k of ['weapon','accessory','ammo','jammer'])assert.ok(kinds.includes(k),k);
 for(const o of nexoOffers(before)){
  const held=readEconomy(s).balance,now=nexoOffers(readEconomy(s)).find(n=>n.id===o.id),done=tradeWithNexo(s,'buy',o.id,now.price);
  assert.equal(done.accepted,true,o.id+' '+done.reason);assert.equal(readEconomy(s).balance,held-now.price);
  assert.equal(nexoOffers(readEconomy(s)).find(n=>n.id===o.id)?.left??0,['mask','gloves'].includes(o.kind)?o.left:o.left-1,o.kind);
 }
 for(const r of nexoSaleRows(readEconomy(s)).filter(r=>r.kind!=='weapon')){
  const held=readEconomy(s).balance,done=tradeWithNexo(s,'sell',r.serial,r.refund);assert.equal(done.accepted,true,r.serial);assert.equal(readEconomy(s).balance,held+r.refund);
 }
});
test('a tag that changed, a missing piece or another city closes no deal',()=>{
 const s=crew(),offer=nexoOffers(readEconomy(s))[0];
 assert.equal(tradeWithNexo(s,'buy',offer.id,offer.price+1).reason,'stale');assert.equal(tradeWithNexo(s,'buy','w:mp7',1).reason,'sold-out');
 assert.equal(tradeWithNexo(s,'sell','a:optic',1).reason,'refused');assert.equal(readEconomy(s).balance,2000);
});
test('a gun sold to him comes back to the counter, dearer',()=>{
 const s=crew(),mine=nexoSaleRows(readEconomy(s)).find(r=>r.model==='tt33');
 assert.equal(tradeWithNexo(s,'sell',mine.serial,mine.refund).accepted,true);
 const back=nexoOffers(readEconomy(s)).find(o=>o.yours);assert.equal(back.model,'tt33');assert.ok(back.price>mine.refund);
 assert.equal(tradeWithNexo(s,'buy',back.id,back.price).accepted,true);assert.ok(!nexoOffers(readEconomy(s)).some(o=>o.yours));
});
test('what he keeps from strangers is not even mentioned',()=>{
 const s=crew({nexoReputation:{version:1,wins:0,recent:[]}}),seen=nexoOffers(readEconomy(s)).filter(o=>o.kind==='weapon').map(o=>o.model);
 assert.deepEqual(seen,['makarov']);
});
