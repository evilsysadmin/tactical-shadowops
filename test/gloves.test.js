import test from 'node:test';import assert from 'node:assert/strict';
import {GLOVES,applyGloves,glovesOdd,leavePrint,printHeat} from '../src/gloves.js';
import {seenLine,tripStop} from '../src/borderStop.js';
import {nexoOffers} from '../src/nexoShelf.js';
import {ECONOMY_KEY,changeMask,readEconomy,tradeWithNexo} from '../src/economy.js';
import {heatGain} from '../src/heat.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {policeResponse} from '../src/police.js';
const worn={gloves:{owned:2,seats:[true,true]}};
test('bare hands leave one print on each thing, gloves none',()=>{
 const s={},agents=[{},{}];applyGloves(agents,{owned:1,seats:[true,false]});
 assert.equal(leavePrint(s,agents[0],'drawer:1'),false);assert.equal(s.prints,undefined);assert.ok(leavePrint(s,agents[1],'drawer:1'));assert.equal(leavePrint(s,agents[1],'drawer:1'),false);assert.deepEqual(s.prints,['drawer:1']);
 assert.equal(printHeat(undefined),0);assert.equal(printHeat(40),12);
});
test('prints matter where somebody looks for them',()=>{
 const clean={success:true,clean:true,shots:0},law=SIDE_JOBS.find(j=>policeResponse(j.scenario)!==null),bar=SIDE_JOBS.find(j=>j.scenario==='biker-club-v1');
 assert.ok(heatGain(law,{...clean,prints:5})>heatGain(law,clean));assert.equal(heatGain(bar,{...clean,prints:5}),heatGain(bar,clean));
});
test('gloves are a question in July and nothing in January',()=>{
 assert.equal(glovesOdd(worn,'Madrid',new Date(Date.UTC(2027,6,15,14))),2);let cold=0;for(let d=1;d<29;d++)cold+=glovesOdd(worn,'Madrid',new Date(Date.UTC(2027,0,d,3)))?0:1;assert.ok(cold>20);assert.equal(glovesOdd({},'Madrid',new Date(Date.UTC(2027,6,15))),0);
 let met=0;for(let n=0;n<400;n++){const a=tripStop('Marsella',[],n),b=tripStop('Marsella',[],n,{gloves:2});assert.equal(!!a,!!b);if(!a)continue;met++;assert.ok(b.talk<a.talk);assert.equal(b.price,a.price);assert.match(seenLine(b),/guantes/);}
 for(let n=0;n<400&&!met;n++){const b=tripStop('Marsella',['usp'],n,{gloves:2});if(b)met++;}assert.ok(met);
});
test('bought by weight and worn one pair each',()=>{
 const data=new Map(),store={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};store.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:100,issued:0,settled:0}));
 const offer=nexoOffers(readEconomy(store)).find(o=>o.kind==='gloves');assert.equal(offer.price,GLOVES.price);for(let i=0;i<2;i++)assert.ok(tradeWithNexo(store,'buy',offer.id,offer.price).accepted);
 assert.ok(changeMask(store,0,true,'gloves').accepted);assert.ok(changeMask(store,1,true,'gloves').accepted);const r=readEconomy(store);assert.deepEqual(r.gloves,worn.gloves);assert.equal(r.masks,undefined);assert.equal(r.balance,100-2*GLOVES.price);
});
