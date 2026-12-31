import test from 'node:test';
import assert from 'node:assert/strict';
import {ECONOMY_KEY,readEconomy,beginEconomyRun,beginEconomyRunWithStock,settleEconomyRun} from '../src/economy.js';
const storage=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}};
const armed=(extra={})=>{const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:500,issued:3,settled:3,ownedWeapons:['kyonshang','ak47','tt33'],mercenary:{reputation:40},...extra})]]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
const guns={Vega:{primary:'ak47',secondary:'tt33'},Echo:{primary:null,secondary:'kyonshang'}};
const loud={success:true,funding:'salvage',compromised:true,shots:14,alarm:true,neutralized:5,takedowns:1,bodiesFound:1};
test('a loud campaign night abroad heats its city and leaves a trail, like paid work',()=>{
 const s=storage(),run=beginEconomyRun(s);
 assert.ok(settleEconomyRun(s,run,{...loud,ballisticSite:'lab-v1'}).accepted);
 const m=readEconomy(s).mercenary;
 assert.ok(m.heat['Basilea']>0,'Basilea heats up');
 assert.ok(Array.isArray(m.trail)&&m.trail.length>0,'a trail is left');
});
test('a clean ghost night cools the city instead of heating it',()=>{
 const s=storage(),run=beginEconomyRun(s);
 settleEconomyRun(s,run,{...loud,ballisticSite:'lab-v1'});
 const hot=readEconomy(s).mercenary.heat['Basilea'];
 const next=beginEconomyRun(s);
 settleEconomyRun(s,next,{success:true,funding:'salvage',clean:true,ghost:true,ballisticSite:'lab-v1'});
 assert.ok((readEconomy(s).mercenary.heat['Basilea']??0)<hot);
});
test('a free night with no known site adds no heat (legacy behavior preserved)',()=>{
 const s=storage(),run=beginEconomyRun(s);
 settleEconomyRun(s,run,{success:true,funding:'salvage',shots:14,alarm:true,compromised:true});
 assert.deepEqual(readEconomy(s).mercenary.heat??{},{});
});
test('guns carried home from a campaign night abroad face the crossing',()=>{
 const s=armed(),go=beginEconomyRunWithStock(s,{},3,guns,0,undefined,undefined);
 assert.equal(go.accepted,true,go.reason);
 const done=settleEconomyRun(s,go.id,{...loud,ballisticSite:'lab-v1',equipmentUse:{Vega:{primary:9}}});
 assert.equal(done.accepted,true);
 const home=readEconomy(s).mercenary.homeward;
 assert.ok(home,'a homeward crossing is recorded');
 assert.equal(home.city,'Basilea');
 assert.ok(home.watch>0);
 assert.ok(home.serials.length>0);
});
