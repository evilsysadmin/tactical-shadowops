import test from 'node:test';
import assert from 'node:assert/strict';
import {justTaken,normalizeRush,passTime,rushLeft,wasTaken,GONE_FOR} from '../src/rushJobs.js';
import {SIDE_JOBS,deskJobs,rushable,sideJobOffers,sideJobQuote} from '../src/mercenarySideJobs.js';
import {ECONOMY_KEY,readEconomy} from '../src/economy.js';
const crew=(settled,extra={})=>({settled,issued:settled,clock:100,mercenary:{reputation:20},...extra});
const calling=()=>{for(let n=2;n<80;n++){const r=passTime(crew(n),rushable);if(r.rush?.id)return r;}};
test('now and then a client is in a hurry, and not on the first nights',()=>{
 let n=0;for(let i=2;i<202;i++)if(passTime(crew(i),rushable).rush?.id)n++;assert.ok(n>50&&n<110,String(n));
 for(const i of [0,1])assert.equal(passTime(crew(i),rushable).rush,undefined);
});
test('the hurry is on the desk, pays more and says how long is left',()=>{
 const r=calling(),job=sideJobOffers(r).find(j=>j.id===r.rush.id),plain=sideJobOffers({...r,rush:undefined}).find(j=>j.id===r.rush.id);
 assert.equal(job.rush,r.rush.hours);assert.ok(job.pay>plain.pay);assert.ok(deskJobs(r).some(j=>j.id===job.id&&Number.isFinite(j.rush)));assert.equal(sideJobQuote(r,job.id).fee,job.pay);
 assert.equal(rushLeft({...r,clock:r.clock+3},job.id),r.rush.hours-3);assert.equal(rushLeft(r,'another'),null);
});
test('let it go and another crew does it; much later it may come back',()=>{
 const r=calling(),id=r.rush.id,late=passTime({...r,settled:r.settled+1,issued:r.settled+1,clock:r.clock+r.rush.hours},rushable);
 assert.ok(wasTaken(late,id));assert.deepEqual(justTaken(late),[id]);assert.ok(!sideJobOffers(late).some(j=>j.id===id));assert.equal(late.rush.id,undefined,'no two blows at once');
 const much=late.settled+GONE_FOR;assert.ok(!wasTaken({...late,settled:much,rush:normalizeRush(late.rush,much)},id));
});
test('whoever took it in time is not robbed of it, and a finished job stops hurrying',()=>{
 const r=calling(),id=r.rush.id;assert.equal(passTime({...r,clock:999,mercenary:{...r.mercenary,active:{id,run:r.settled+1}}}).rush.id,id);
 assert.ok(!wasTaken(passTime({...r,clock:999,mercenary:{...r.mercenary,closed:{[id]:{id,run:r.settled,success:true,paid:1}}}}),id));
});
test('no story is ever lost to a hurry',()=>{
 for(let i=2;i<120;i++){const id=passTime(crew(i,{mercenary:{reputation:60}}),rushable).rush?.id;if(!id)continue;const job=SIDE_JOBS.find(j=>j.id===id);assert.ok(!job.branch&&!job.storyCase&&!job.conflictGroup&&!job.encore&&!SIDE_JOBS.some(j=>j.requiresCompletedJob===id),id);}
});
test('it is kept in the wallet, and nonsense is not',()=>{
 const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:4,settled:4,clock:10,rush:{id:'odd-papers',since:8,hours:12,gone:[{id:'rook-docks',run:3},{id:'../x',run:1}]}})]]),r=readEconomy({getItem:k=>m.get(k)??null,setItem(){}});
 assert.deepEqual(r.rush,{id:'odd-papers',since:8,hours:12,gone:[{id:'rook-docks',run:3}]});assert.equal(normalizeRush({id:'a b',since:-1,hours:9},3),null);
});
