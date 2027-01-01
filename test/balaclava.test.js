import test from 'node:test';
import assert from 'node:assert/strict';
import {MASK,addMask,applyMasks,masksLeft,masksWorn,normalizeMasks,seizeMasks,wearMask} from '../src/balaclava.js';
import {borderStop,seenLine,stopChance,tripStop} from '../src/borderStop.js';
import {nexoOffers} from '../src/nexoShelf.js';
import {ECONOMY_KEY,changeMask,readEconomy,tradeWithNexo} from '../src/economy.js';
import {heatGain} from '../src/heat.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {jobRoute} from '../src/jobExpenses.js';
import {jobSite} from '../src/worldMap.js';
test('a single one changes heads, and a dozen is plenty',()=>{
 let m=addMask(null);m=wearMask(m,0,true);assert.equal(masksWorn({masks:m}),1);m=wearMask(m,1,true);assert.deepEqual(m.seats,[false,true]);
 m=wearMask(addMask(m),0,true);assert.deepEqual(m.seats,[true,true]);assert.equal(masksLeft(m),0);assert.equal(addMask({owned:MASK.most}),null);
 assert.deepEqual(seizeMasks(m),{owned:0,seats:[false,false]});assert.equal(wearMask(null,0,true),null);assert.deepEqual(normalizeMasks({owned:1,seats:[true,true]}).seats,[true,false]);
 const agents=[{},{}];applyMasks(agents,{owned:1,seats:[false,true]});assert.deepEqual(agents.map(a=>a.masked),[false,true]);
});
test('a checkpoint does not believe a word about them',()=>{
 const job=SIDE_JOBS.find(j=>jobRoute(j)?.watch>1);let met=0;
 for(let run=1;run<400;run++){const a=borderStop(job,['usp'],run,{fee:5000,heat:60}),b=borderStop(job,['usp'],run,{fee:5000,heat:60,masks:1});assert.equal(!!a,!!b);if(!a)continue;met++;assert.ok(b.talk<=a.talk-5&&b.price>a.price);assert.match(seenLine(b),/pasamontañas/);}
 assert.ok(met);
 const home=SIDE_JOBS.find(j=>jobSite(j)?.city==='Barcelona'&&!(jobRoute(j)?.watch>0));assert.equal(stopChance(home,[],80),0);assert.ok(stopChance(home,[],80,50,null,1)>0);
 let trip=null;for(let n=0;n<400&&!trip;n++)trip=tripStop('Marsella',['usp'],n,{masks:2});assert.match(seenLine(trip),/dos pasamontañas/);
});
test('cameras that saw a face heat the town, even on a clean night',()=>{
 const job=SIDE_JOBS.find(j=>jobRoute(j)?.watch>0),clean={success:true,clean:true,dead:0};
 assert.ok(heatGain(job,{...clean,filmed:2})>heatGain(job,clean));assert.equal(heatGain(job,{...clean,filmed:50}),heatGain(job,{...clean,filmed:3}));
});
test('bought from Joaquim, saved and worn',()=>{
 const m=new Map(),store={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};m.set(ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:900,issued:0,settled:0}));
 const offer=nexoOffers(readEconomy(store)).find(o=>o.kind==='mask');assert.ok(offer.price<10&&offer.left>10,'sold by weight');
 const before=readEconomy(store).balance;assert.ok(tradeWithNexo(store,'buy',offer.id,offer.price).accepted);assert.equal(readEconomy(store).balance,before-MASK.price);
 assert.ok(changeMask(store,1,true).accepted);assert.deepEqual(readEconomy(store).masks,{owned:1,seats:[false,true]});
 assert.ok(tradeWithNexo(store,'buy',offer.id,offer.price).accepted);assert.equal(nexoOffers(readEconomy(store)).find(o=>o.kind==='mask').left,offer.left,'never runs out');
});
