import {buyFromBroker} from './atCounter.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeMagazines,planMagazines,magazineRounds,changeSpares,planMagazineChange,nexoMagazinePrice,takesMagazines} from '../src/magazines.js';
import {deploymentRoundNeeds} from '../src/deploymentRounds.js';
import {brokerOffers} from '../src/brokers.js';
import {magazineActions} from '../src/squadStockView.js';
const slot=(weapon,more={})=>({weapon,magazine:7,reserve:7,...more}),none=()=>({weapon:null,magazine:0,reserve:0});
const squad=(a,b)=>[{name:'Vega',loadout:{slots:{primary:a,secondary:none()}}},{name:'Echo',loadout:{slots:{primary:b,secondary:none()}}}];
const wallet=(magazines,items=[{serial:1,model:'kyonshang',condition:60},{serial:2,model:'kyonshang',condition:60}])=>{const weapons={};for(const i of items)weapons[i.model]=(weapons[i.model]??0)+1;return {balance:500,issued:3,settled:3,magazines,equipmentUnits:{weapons,accessories:{}},weaponInstances:{version:1,nextSerial:9,items}};};
const seats={Vega:{primary:1,secondary:null},Echo:{primary:2,secondary:null}};
const room={canConfigureArmory:()=>true};
test('old crews keep the spares they used to deploy with, once',()=>{
 assert.deepEqual(normalizeMagazines(undefined,{kyonshang:2,glock17:1,'zabala-12':1}),{kyonshang:2,glock17:3});
 assert.deepEqual(normalizeMagazines({},{kyonshang:2}),{});assert.deepEqual(normalizeMagazines({'zabala-12':3,glock17:-1,nope:2},{}),{});
 assert.equal(takesMagazines('torque-38'),false);assert.equal(takesMagazines('zabala-12'),false);
});
test('the same magazine never hangs from two belts',()=>{
 const {plan,free}=planMagazines(squad(slot('kyonshang'),slot('kyonshang')),wallet({kyonshang:1}),seats);
 assert.equal(plan.Vega.primary.carried+plan.Echo.primary.carried,1);assert.deepEqual(free,{});
});
test('spares decide the reserve; a gun without its own uses one',()=>{
 const agents=squad(slot('kyonshang',{spares:3}),slot('kyonshang',{spares:0})),w=wallet({kyonshang:3});w.weaponInstances.items[1]={...w.weaponInstances.items[1],magazineOut:true};
 const needs=deploymentRoundNeeds(agents,'normal',planMagazines(agents,w,seats).plan);
 assert.deepEqual(needs.map(n=>[n.magazine,n.reserve]),[[7,21],[0,0]]);
 assert.deepEqual(magazineRounds(slot('kyonshang'),{inside:false,carried:2}),{magazine:7,reserve:7});
});
test('hanging one more leaves the other operative as they were',()=>{
 const agents=squad(slot('kyonshang'),slot('kyonshang')),sim={state:{agents},...room},w=wallet({kyonshang:3});
 assert.equal(changeSpares(sim,w,seats,0,'primary',1).ok,true);assert.equal(agents[0].loadout.slots.primary.spares,2);assert.equal(agents[1].loadout.slots.primary.spares,1);
 assert.equal(changeSpares(sim,w,seats,0,'primary',1).reason,'none-left');assert.equal(changeSpares(sim,w,seats,1,'primary',-1).ok,true);
});
test('a magazine comes out of a gun once and goes back once',()=>{
 const out=planMagazineChange(wallet({}),'take',2);assert.equal(out.accepted,true);assert.deepEqual(out.record.magazines,{kyonshang:1});assert.equal(out.record.weaponInstances.items[1].magazineOut,true);
 assert.equal(planMagazineChange(out.record,'take',2).reason,'unchanged');
 const back=planMagazineChange(out.record,'put',2);assert.deepEqual(back.record.magazines,{});assert.equal('magazineOut' in back.record.weaponInstances.items[1],false);
 assert.equal(planMagazineChange({...wallet({}),issued:4},'take',2).reason,'deployed');
});
test('buying charges the quoted price for a model you own',()=>{
 const price=nexoMagazinePrice('kyonshang'),buy=planMagazineChange(wallet({}),'buy','kyonshang',price);
 assert.equal(buy.record.balance,500-price);assert.equal(buy.record.magazines.kyonshang,1);
 assert.equal(planMagazineChange(wallet({}),'buy','glock17',nexoMagazinePrice('glock17')).reason,'unknown');assert.equal(planMagazineChange(wallet({}),'buy','kyonshang',1).reason,'stale');
});
test('a broker sells spares for the guns they deal in and you own',()=>{
 const w={...wallet({},[{serial:1,model:'tt33',condition:50},{serial:2,model:'glock17',condition:90}]),mercenary:{clients:{Rook:{completed:1}}}};
 const offers=brokerOffers(w,'chata').filter(o=>o.kind==='magazine');assert.deepEqual([...new Set(offers.map(o=>o.model))],['tt33']);
 const deal=buyFromBroker(w,'chata',offers[0].id,offers[0].price);assert.equal(deal.record.magazines.tt33,1);assert.equal(brokerOffers(deal.record,'chata').filter(o=>o.kind==='magazine').length,2);
 assert.ok(offers[0].price<nexoMagazinePrice('tt33'));
});
test('the rack menu offers to pull or refit the magazine, never on a shotgun',()=>{
 const options={magazine:()=>true},w=wallet({});
 assert.deepEqual(magazineActions(w.weaponInstances.items[0],w,options).map(a=>[a.id,a.enabled]),[['magazine-take',true],['magazine-buy',true]]);
 assert.equal(magazineActions({...w.weaponInstances.items[0],magazineOut:true},w,options)[0].enabled,false);
 assert.deepEqual(magazineActions({serial:5,model:'zabala-12'},w,options),[]);
});
