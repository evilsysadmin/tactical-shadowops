import test from 'node:test';
import assert from 'node:assert/strict';
import {tripChance,tripStop} from '../src/borderStop.js';
import {guideFee,travelPasses,travelQuote} from '../src/travel.js';
import {ECONOMY_KEY,readEconomy,travelTo} from '../src/economy.js';
const guns=['tt33','ak47'],store=over=>{const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:900,issued:3,settled:3,equipmentUnits:{version:1,weapons:{tt33:1,ak47:1}},mercenary:{reputation:40},brokerTies:{colette:{trust:1}},...over})]]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
const serials=s=>readEconomy(s).weaponInstances.items.filter(i=>guns.includes(i.model)).map(i=>i.serial);
test('money or a goat track lowers the risk, and empty bags carry none',()=>{
 const at=pass=>tripChance('Perpiñán',guns,{pass});assert.ok(at('open')>at('bribe')&&at('bribe')>at('hidden')&&at('hidden')>0);assert.equal(tripChance('Perpiñán',[]),0);
 assert.ok(tripChance('Perpiñán',guns,{heat:60})>at('open'));assert.ok(tripChance('Perpiñán',['ak47'])>tripChance('Perpiñán',['kyonshang']));
});
test('the hidden pass needs land and somebody on the other side, and costs the same for any load',()=>{
 assert.deepEqual(travelPasses('Perpiñán',false),['open','bribe']);assert.ok(travelPasses('Perpiñán',true).includes('hidden'));assert.equal(guideFee('Dubái'),null);assert.ok(!travelPasses('Dubái',true).includes('hidden'));
 assert.equal(travelQuote('Perpiñán',['tt33'],50,'hidden').hiding,travelQuote('Perpiñán',guns,50,'hidden').hiding);assert.equal(travelQuote('Perpiñán',guns,50,'open').hiding,0);assert.equal(travelQuote('Perpiñán',[],50,'hidden').hiding,0);
 assert.equal(travelTo(store({brokerTies:{}}),'Perpiñán',[],null,{pass:'hidden'}).accepted,false);
});
test('a stop is settled once: pay, or talk and risk the guns',()=>{
 let paid=0,lost=0,kept=0;
 for(let trips=0;trips<60;trips++){
  const s=store({trips}),bags=serials(s),first=travelTo(s,'Perpiñán',bags,null,{pass:'open'});if(first.accepted){assert.equal(readEconomy(s).trips,trips+1);continue;}
  assert.equal(first.reason,'stopped');assert.deepEqual(first.stop,travelTo(s,'Perpiñán',bags,null,{pass:'open'}).stop,'asking again deals nothing new');assert.equal(readEconomy(s).away,undefined);
  const s2=store({trips}),pay=travelTo(s2,'Perpiñán',bags,null,{pass:'open',choice:'pay'});assert.ok(pay.accepted&&pay.fine>0);assert.equal(readEconomy(s2).balance,900-pay.quote.total-pay.fine);assert.equal(readEconomy(s2).weaponInstances.items.length,2);paid++;
  const talk=travelTo(s,'Perpiñán',bags,null,{pass:'open',choice:'talk'}),left=readEconomy(s).weaponInstances.items.length;assert.equal(left,first.stop.talked?2:0);if(first.stop.talked)kept++;else{lost++;assert.equal(talk.seized.length,2);}
 }
 assert.ok(paid>5&&lost&&kept,[paid,lost,kept].join());
});
test('who cannot pay can still talk',()=>{for(let n=0;n<80;n++){const stop=tripStop('Dubái',guns,n,{pass:'open',balance:5});if(stop){assert.equal(stop.broke,true);return;}}assert.fail('never stopped');});
