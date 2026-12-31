import test from 'node:test';
import assert from 'node:assert/strict';
import {ECONOMY_KEY,readEconomy,quoteTemporaryHire,signTemporaryHire,cancelTemporaryHire,beginEconomyRunWithStock,settleEconomyRun,quoteStoredCompanyHire} from '../src/economy.js';
import {SIDE_JOBS,sideJobOffers} from '../src/mercenarySideJobs.js';
import {baseSkills} from '../src/skills.js';
const job=SIDE_JOBS.find(j=>j.id==='rook-warehouse');
const setup=()=>{const map=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:0,settled:0})]]);return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};};
const hire=s=>signTemporaryHire(s,'marea',job.id,quoteTemporaryHire(s,'marea',job.id));
const launch=(s,request=job,ids=['Vega','merc-marea'])=>beginEconomyRunWithStock(s,{},0,undefined,0,undefined,request,undefined,{companyRevision:readEconomy(s).companyCheckpoint.roster.revision,selectedIds:ids});
const agents=[{name:'Vega',serviceId:'Vega'},{name:'Echo',serviceId:'merc-marea'}];
test('booking costs half the permanent fee and is scoped to a single available paid contract',()=>{
 const s=setup();assert.equal(quoteTemporaryHire(s,'marea','not-a-job').reason,'contract');assert.equal(quoteTemporaryHire(s,'marea',job.id).cost,35);
 assert.ok(hire(s).accepted);const w=readEconomy(s);assert.equal(w.balance,65);assert.equal(w.temporaryHire.jobId,job.id);assert.equal(w.temporaryHire.serviceId,'merc-marea');assert.ok(w.companyCheckpoint.roster.members.some(m=>m.serviceId==='merc-marea'));
 assert.equal(quoteStoredCompanyHire(s,'lince').reason,'temporary-hire');assert.equal(launch(s,null).reason,'temporary-hire');assert.equal(launch(s,job,['Vega','Echo']).reason,'temporary-hire');assert.equal(quoteTemporaryHire(s,'lince',job.id).reason,'temporary-hire');
 assert.ok(baseSkills('merc-marea').medicine>baseSkills('Echo').medicine);
 assert.ok(cancelTemporaryHire(s).accepted);const after=readEconomy(s);assert.equal(after.balance,100);assert.equal(after.temporaryHire,undefined);assert.deepEqual(after.companyCheckpoint.roster.members.map(m=>m.serviceId),['Vega','Echo']);
});
test('a booked specialist departs after settlement, restoring the prior surviving lineup',()=>{
 const s=setup();assert.ok(hire(s).accepted);assert.ok(launch(s).accepted);const active=readEconomy(s);assert.equal(active.temporaryHire.jobId,job.id);assert.equal(active.personnelDeployment.positions[1].serviceId,'merc-marea');assert.equal(cancelTemporaryHire(s).accepted,false);
 const report={success:false,funding:'salvage',operation:'Almacén',personnelCasualties:[]};assert.ok(settleEconomyRun(s,1,report,null,job,agents).accepted);const after=readEconomy(s);assert.equal(after.temporaryHire,undefined);assert.deepEqual(after.companyCheckpoint.roster.deployed.map(m=>m.serviceId),['Vega','Echo']);assert.deepEqual(after.recruitment.hired,[]);assert.ok(!after.companyCheckpoint.roster.members.some(m=>m.serviceId==='merc-marea'));assert.equal(settleEconomyRun(s,1,report,null,job,agents).accepted,false);
});
test('death of a temporary specialist is archived and the contact cannot be signed again',()=>{
 const s=setup();assert.ok(hire(s).accepted);assert.ok(launch(s).accepted);assert.ok(settleEconomyRun(s,1,{success:false,funding:'salvage',operation:'Almacén',personnelCasualties:['merc-marea']},null,job,agents).accepted);
 const after=readEconomy(s);assert.equal(after.companyCheckpoint.roster.fallen[0].serviceId,'merc-marea');assert.equal(after.temporaryHire,undefined);const odd=sideJobOffers(after).find(j=>j.odd);assert.equal(quoteTemporaryHire(s,'marea',odd.id).reason,'fallen');assert.ok(after.companyCheckpoint.roster.fallen.some(m=>m.serviceId==='merc-marea'));
});
