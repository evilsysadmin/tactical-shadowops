import test from 'node:test';
import assert from 'node:assert/strict';
import {ECONOMY_KEY,readEconomy,tradeWithBroker,beginEconomyRunWithStock,settleEconomyRun} from '../src/economy.js';
import {MAX_VALUABLES,VALUABLES,addValuables,findRows,normalizeValuables,worthOf} from '../src/valuables.js';
import {BROKERS} from '../src/brokers.js';
const storage=(extra={})=>{const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:3,settled:3,ownedWeapons:['kyonshang','tt33'],mercenary:{reputation:40,completed:{'rook-warehouse':1}},...extra})]]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
const away={away:{city:'Marsella',since:3,home:{items:[],ammoStock:{},magazines:{}}}};
test('somebody buys each kind, at home and abroad, and damaged records are cleaned',()=>{
 for(const kind of Object.keys(VALUABLES))assert.ok(BROKERS.filter(b=>b.appraises?.[kind]).length>=3,kind);
 for(const b of BROKERS)for(const kind of Object.keys(b.appraises??{}))assert.ok(VALUABLES[kind],b.id);
 assert.deepEqual(normalizeValuables([{kind:'phone',run:2,x:1},{kind:'ak47',run:1},{kind:'card',run:-1},null]),[{kind:'phone',run:2}]);assert.deepEqual(normalizeValuables('no'),[]);
 assert.equal(addValuables(Array(MAX_VALUABLES).fill({kind:'phone',run:1}),['watch'],2).length,MAX_VALUABLES);assert.equal(addValuables([],['watch'],2)[0].kind,'watch');
});
test('a card cools down; a watch does not',()=>{
 const card={kind:'card',run:4};assert.ok(worthOf(card,4)>worthOf(card,5)&&worthOf(card,5)>worthOf(card,6));assert.equal(worthOf(card,9),0);assert.equal(worthOf({kind:'watch',run:4},90),worthOf({kind:'watch',run:4},4));
 const rows=findRows({settled:5,valuables:[card,card,{kind:'card',run:5},{kind:'phone',run:1}]},{appraises:{card:1}});assert.deepEqual(rows.map(r=>[r.id,r.left,r.cooling]),[['card-5',1,false],['card-4',2,true]]);
});
test('sold one at a time, only face to face, to whoever appraises it',()=>{
 const valuables=[{kind:'card',run:3},{kind:'card',run:3},{kind:'watch',run:2}],s=storage({valuables,...away}),w=readEconomy(s),legrec=BROKERS.find(b=>b.id==='legrec'),[row]=findRows(w,legrec);
 assert.equal(row.left,2);assert.equal(tradeWithBroker(s,'sell-find','legrec',row.id,row.refund+1).reason,'stale');assert.equal(tradeWithBroker(s,'sell-find','legrec','watch-2',1).reason,'refused');assert.equal(tradeWithBroker(s,'sell-find','klaus','watch-2',78).reason,'elsewhere');
 const sold=tradeWithBroker(s,'sell-find','legrec',row.id,row.refund);assert.equal(sold.accepted,true,sold.reason);const after=readEconomy(s);assert.equal(after.balance,100+row.refund);assert.equal(after.valuables.length,2);
});
test('what is in the pockets comes home only with whoever makes it out',()=>{
 for(const success of [true,false]){
  const s=storage(),bags={Vega:{primary:'tt33',secondary:null},Echo:{primary:'kyonshang',secondary:null}},go=beginEconomyRunWithStock(s,{},3,bags,0);assert.equal(go.accepted,true,go.reason);
  settleEconomyRun(s,go.id,{success,shots:0,valuables:['phone','watch','ak47']},null);assert.deepEqual((readEconomy(s).valuables??[]).map(v=>v.kind),success?['phone','watch']:[]);
 }
});
