import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultLoad,clampLoad,planLoads,freeForLoad,pushRound,popRound,clearMagazine,fillMagazine,changeReserve,caliberAvailability} from '../src/magazinePlan.js';
const rounds25=n=>({'25acp-standard':n});
const need=(index,caliber,magazine,reserve)=>({index,key:'primary',weapon:'x',caliber,magazine,reserve,rounds:magazine+reserve});
const stock={'25acp-surplus':10,'25acp-standard':3,'25acp-premium':2};
test('untouched weapons load the best rounds, magazine first',()=>{
 assert.deepEqual(defaultLoad({premium:2,standard:3,surplus:10},{magazine:4,reserve:3}),{magazine:['premium','premium','standard','standard'],reserve:{standard:1,surplus:2}});
 const plan=planLoads(stock,[need(0,'.25 ACP',7,7),need(1,'.25 ACP',7,7)]);
 assert.deepEqual(plan.allocated,[8,7]);assert.deepEqual(plan.selection,{'25acp-surplus':10,'25acp-standard':3,'25acp-premium':2});
});
test('a chosen magazine keeps its order; the other weapon loads from what is left',()=>{
 const needs=[need(0,'.25 ACP',7,7),need(1,'.25 ACP',7,7)];
 let load=clearMagazine(defaultLoad(caliberAvailability(stock,'.25 ACP'),needs[0]));
 load={...load,reserve:{}};
 for(const q of ['surplus','surplus','premium'])load=pushRound(load,q);
 assert.deepEqual(load.magazine,['premium','surplus','surplus'],'the last round pressed fires first');
 const plan=planLoads(stock,needs,[load,null]);
 assert.deepEqual(plan.loads[1],{magazine:['premium','standard','standard','standard','surplus','surplus','surplus'],reserve:{surplus:5}});
 assert.deepEqual(freeForLoad(stock,needs,plan.loads,0),{premium:0,standard:0,hollow:0,subsonic:0,piercing:0,surplus:0});
 assert.deepEqual(popRound(load).magazine,['surplus','surplus']);
 assert.deepEqual(fillMagazine({magazine:['premium'],reserve:{}},{premium:0,standard:1,surplus:9},needs[0]).magazine,['premium','standard','surplus','surplus','surplus','surplus','surplus']);
});
test('the reserve is set by quality, within its size and the stock',()=>{
 const n=need(0,'.25 ACP',7,2);let load={magazine:[],reserve:{}};
 load=changeReserve(load,'standard',1,{standard:1,surplus:5},n);load=changeReserve(load,'standard',1,{standard:0,surplus:5},n);
 assert.deepEqual(load.reserve,{standard:1});
 load=changeReserve(load,'surplus',1,{surplus:5},n);load=changeReserve(load,'surplus',1,{surplus:4},n);
 assert.deepEqual(load.reserve,{standard:1,surplus:1},'never beyond the reserve size');
 assert.deepEqual(changeReserve(load,'standard',-1,{},n).reserve,{surplus:1});
 assert.equal(changeReserve(load,'bogus',1,{bogus:3},n),load);
});
test('a load that no longer fits keeps what still does',()=>{
 assert.deepEqual(clampLoad({magazine:['premium','premium','premium','standard'],reserve:{surplus:9,premium:1}},{premium:2,standard:1,surplus:3},{magazine:3,reserve:2}),{magazine:['premium','premium','standard'],reserve:{surplus:2}});
 assert.deepEqual(clampLoad(null,{surplus:3},{magazine:2,reserve:2}),{magazine:[],reserve:{}});
});
test('a whole magazine of one kind, from the magazine, the warehouse, then the reserve',async()=>{
 const {magazineOf,wholeMagazineCount}=await import('../src/magazinePlan.js');
 const n=need(0,'.25 ACP',7,7),load={magazine:['premium','standard','surplus'],reserve:{subsonic:3,surplus:4}};
 assert.deepEqual(magazineOf(load,'standard',{standard:9},n),{magazine:Array(7).fill('standard'),reserve:{subsonic:3,surplus:4}});
 assert.deepEqual(magazineOf(load,'subsonic',{subsonic:2},n),{magazine:Array(5).fill('subsonic'),reserve:{surplus:4}},'short of stock: as many as there are');
 assert.equal(wholeMagazineCount(load,'premium',{premium:0}),1);
 assert.equal(magazineOf(load,'bogus',{},n),load);
 // The plan hands displaced rounds back: the other weapon can take them.
 const stock={'25acp-premium':1,'25acp-standard':14},needs=[n,need(1,'.25 ACP',7,0)];
 const first=planLoads(stock,needs);const whole=magazineOf(first.loads[0],'standard',freeForLoad(stock,needs,first.loads,0),n);
 const plan=planLoads(stock,needs,[whole,null]);
 assert.deepEqual(plan.loads[0].magazine,Array(7).fill('standard'));assert.equal(plan.loads[1].magazine[0],'premium');
});
test('short stock is shared: both magazines before anybody carries spares, first weapons before second ones',()=>{
 const n=(index,key='primary')=>({index,name:'a'+index,key,caliber:'.25 ACP',magazine:7,reserve:7,rounds:14});
 assert.deepEqual(planLoads(rounds25(14),[n(0),n(1)]).allocated,[7,7]);
 assert.deepEqual(planLoads(rounds25(9),[n(0),n(1)]).allocated,[5,4]);
 assert.deepEqual(planLoads(rounds25(18),[n(0),n(1)]).allocated,[9,9]);
 assert.deepEqual(planLoads(rounds25(14),[n(0),n(0,'secondary'),n(1)]).allocated,[7,0,7]);
 const wish={magazine:['premium'],reserve:{}};assert.deepEqual(planLoads(rounds25(14),[n(0),n(1)],[],[wish,null]).allocated,[7,7]);
});
