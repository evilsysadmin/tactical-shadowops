import test from 'node:test';
import assert from 'node:assert/strict';
import {reconScope,reconFacts,reconQuote,RECON_COST} from '../src/reconnaissance.js';
import {readEconomy,buyReconnaissance,beginEconomyRun} from '../src/economy.js';
const storage=()=>{const data=new Map();return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}};
test('dossier purchases are atomic, scoped, upgradeable and expire on deployment',()=>{
 const s=storage(),key=reconScope(['black-envelope',0,'standard']),other=reconScope(['black-envelope',1234,'standard']);
 assert.equal(reconQuote(readEconomy(s),key).tier,0);
 const first=buyReconnaissance(s,key,0);assert.equal(first.accepted,true);
 assert.equal(first.record.balance,100-RECON_COST);
 assert.equal(buyReconnaissance(s,key,0).reason,'stale');
 assert.equal(reconQuote(readEconomy(s),other).tier,0);
 assert.equal(reconQuote(readEconomy(s),other).replacing,true);
 const next=buyReconnaissance(s,key,1);assert.equal(next.accepted,true);
 assert.equal(next.record.balance,100-2*RECON_COST);
 assert.equal(buyReconnaissance(s,key,2).reason,'complete');
 assert.equal(readEconomy(s).recon.tier,2);
 assert.ok(beginEconomyRun(s));
 assert.equal(reconQuote(readEconomy(s),key).tier,0);
});
test('failed save never charges or grants intel; facts contain only measured counts',()=>{
 const s=storage(),key=reconScope(['test']);
 const result=buyReconnaissance({getItem:s.getItem,setItem(){throw Error('quota')}},key,0);
 assert.equal(result.reason,'storage');assert.equal(readEconomy(s).balance,100);
 const state={guards:[{x:3,y:7}],security:{alarms:[],terminals:[{}]},vents:[{}]};
 assert.deepEqual(reconFacts(state,0),[]);
 assert.deepEqual(reconFacts(state,1),['Vigilantes del escenario: 1','Alarmas: 0']);
 assert.deepEqual(reconFacts(state,2),['Vigilantes del escenario: 1','Alarmas: 0','Terminales: 1','Conductos: 1']);
 assert.equal(reconScope(['x'.repeat(600)]),null);
});

test('advanced dossier counts recorded enemy archetypes without positions or invented classifications',()=>{
 const state={guards:[{profile:{id:'veteran',name:'fake'},x:42,y:17},{profile:{id:'patrol'}},{profile:{id:'veteran'}},{profile:{id:'unknown'}},{}]};
 const before=JSON.stringify(state);
 assert.deepEqual(reconFacts(state,0),[]);
 assert.deepEqual(reconFacts(state,1),['Vigilantes del escenario: 5']);
 assert.deepEqual(reconFacts(state,2),['Vigilantes del escenario: 5','Patrulla: 1','Veterano: 2','Sin clasificar: 2']);
 assert.equal(JSON.stringify(state),before);
 assert.deepEqual(reconFacts({guards:[]},2),['Vigilantes del escenario: 0']);
 assert.deepEqual(reconFacts({guards:[{}]},2),['Vigilantes del escenario: 1']);
});
