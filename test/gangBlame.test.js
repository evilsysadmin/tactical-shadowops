import test from 'node:test';
import assert from 'node:assert/strict';
import {gangFor,gangHolds,gangOdds,hitGang,normalizeScene,sceneAfter,GANG_COOLS,GANG_SLIP} from '../src/framing.js';
import {ECONOMY_KEY,readEconomy,blameGang} from '../src/economy.js';
const store=seed=>{const m=new Map([[ECONOMY_KEY,JSON.stringify(seed)]]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
test('only cases of one gang and nothing else, and never the gang that was robbed',()=>{
 assert.equal(gangFor(['9 × 18 mm','7,62 × 25 mm'],'Barcelona'),'east');assert.equal(gangFor(['.38 Special'],'Madrid'),'bikers');
 assert.equal(gangFor(['9 × 18 mm','.38 Special'],'Barcelona'),null);assert.equal(gangFor(['9 × 19 mm'],'Barcelona'),null,'everybody has one of those');assert.equal(gangFor([],'Barcelona'),null);
 assert.equal(gangFor(['.38 Special'],'Barcelona',hitGang('bikers')),null);assert.equal(hitGang('street:budget'),'street');assert.equal(hitGang('hotel:budget'),null);
});
test('a noisy night with the right iron has a gang to point at, with no gun to leave',()=>{
 const base={run:3,city:'Barcelona',heat:20,items:[{serial:5,model:'makarov',condition:60}],fired:[5],report:{},mercenary:{}},scene=sceneAfter(base);
 assert.equal(scene.gang,'east');assert.deepEqual(scene.serials,[]);assert.equal(scene.known,undefined);assert.equal(sceneAfter({...base,heat:0}),null);assert.equal(sceneAfter({...base,fired:[]}),null);
 assert.equal(sceneAfter({...base,mercenary:{traced:[5]}}).known,true);assert.deepEqual(normalizeScene(scene,3,3),scene);
});
test('being seen, a gun on file and an old story make it worse',()=>{
 const s={gang:'east',city:'Barcelona',run:3};assert.equal(gangOdds(s),65);assert.equal(gangOdds({...s,seen:true}),45);assert.equal(gangOdds({...s,known:true}),30);assert.equal(gangOdds(s,{east:2}),25);assert.equal(gangOdds({...s,known:true},{east:3}),5);
});
const night=want=>{for(let run=3;run<400;run++){const scene={run,city:'Barcelona',serials:[],calibers:['9 × 18 mm'],seen:false,gang:'east'};if(gangHolds(scene,{})===want)return scene;}};
const wallet=scene=>store({version:1,starterWalletRepaired:true,balance:500,issued:scene.run,settled:scene.run,ownedWeapons:['kyonshang','makarov'],mercenary:{scene,heat:{Barcelona:60}},ballisticEvidence:[{serial:3,city:'Barcelona',run:scene.run,fired:6,left:6,matchAt:scene.run}]});
test('when it holds the night cools down and its cases point elsewhere; the trick wears out',()=>{
 const scene=night(true),st=wallet(scene);assert.equal(readEconomy(st).ballisticEvidence.length,1);
 const r=blameGang(st,scene.run);assert.equal(r.accepted,true,r.reason);assert.equal(r.held,true);const after=readEconomy(st);
 assert.equal(after.mercenary.heat.Barcelona,60-GANG_COOLS);assert.equal(after.ballisticEvidence,undefined);assert.deepEqual(after.mercenary.blamed,{east:1});assert.equal(after.mercenary.scene,undefined);assert.equal(after.weaponInstances.items.length,readEconomy(wallet(scene)).weaponInstances.items.length,'no gun is spent');assert.equal(blameGang(st,scene.run).reason,'stale');
});
test('when it does not, they look harder and keep the cases',()=>{
 const scene=night(false),st=wallet(scene),r=blameGang(st,scene.run);assert.equal(r.held,false);const after=readEconomy(st);assert.equal(after.mercenary.heat.Barcelona,60+GANG_SLIP);assert.equal(after.ballisticEvidence.length,1);assert.deepEqual(after.mercenary.blamed,{east:1});
});
