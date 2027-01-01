import test from 'node:test';
import assert from 'node:assert/strict';
import {SIDE_JOBS,deskJobs,featuredSideJobs,oddJobs,recommendedSideJob,settleSideJob,sideJobOffers,sideJobQuote} from '../src/mercenarySideJobs.js';
import {ECONOMY_KEY,readEconomy,beginEconomyRunWithStock,settleEconomyRun} from '../src/economy.js';
import {applyMission,missionExperience} from '../src/career.js';
import {jobLevel,lessonShare} from '../src/lessons.js';
import {encounterTier} from '../src/encounterTier.js';
import {clientRecentWork,contractOutcomeTransmission} from '../src/mercenaryDossiers.js';
import {scenarioById} from '../src/scenarios.js';
const store=w=>{const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:0,settled:0,...w})]]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
const crowd=(...ranks)=>ranks.map(rank=>({rank}));
test('there is always one small job, whatever the name, and it never takes the place of a real one',()=>{
 for(const reputation of [0,20,60,100])for(const conduct of [undefined,['loud','loud','loud']])for(let settled=0;settled<5;settled++){
  const w={issued:settled,settled,mercenary:{reputation,conduct}},odd=sideJobOffers(w).filter(j=>j.odd);
  assert.equal(odd.length,1);assert.equal(odd[0].pay,SIDE_JOBS.find(j=>j.id===odd[0].id).pay,'small change is small change');assert.ok(deskJobs(w).some(j=>j.odd));
  assert.ok(!featuredSideJobs(w).some(j=>j.odd)&&!recommendedSideJob(w).odd);
 }
 const small=SIDE_JOBS.filter(j=>j.odd).length;assert.equal(new Set(Array.from({length:small},(_,settled)=>oddJobs({settled})[0].id)).size,small);
});
test('it can be done again and again, pays, and leaves the name alone',()=>{
 const s=store({mercenary:{reputation:30,touch:['ghost']}});let balance=100;
 for(let i=0;i<9;i++){
  const before=readEconomy(s),job=oddJobs(before)[0],run=beginEconomyRunWithStock(s,{},undefined,undefined,0,undefined,job);assert.equal(run.accepted,true,job.id);
  const r=settleEconomyRun(s,run.id,{success:true,clean:false,shots:14,neutralized:3,funding:'salvage',plan:job.plan?.kind},null,job);assert.equal(r.accepted,true);
  const told=contractOutcomeTransmission(before,r,job.id,run.id);assert.equal(told.success,true);assert.ok(!told.newJobs.some(id=>id.startsWith('odd-')));assert.equal(r.payment.total,job.pay);balance+=job.pay;
 }
 const w=readEconomy(s);assert.equal(w.balance,balance);assert.equal(w.mercenary.reputation,30);assert.deepEqual(w.mercenary.touch,['ghost']);assert.equal(w.mercenary.closed,undefined);assert.equal(sideJobQuote(w,oddJobs(w)[0].id).fee,oddJobs(w)[0].pay);
});
test('three kids, none of them any good, on the maps as they are',()=>{
 for(const job of SIDE_JOBS.filter(j=>j.odd))for(const reputation of [0,80]){
  const tier=encounterTier({sideJob:job,reputation,scenario:job.scenario});assert.equal(tier,'odd');
  const sim=scenarioById(job.scenario).make({mode:'turns',encounterTier:tier,encounterSeed:4821}),guards=sim.state.guards.filter(g=>!g.outside);
  assert.equal(guards.length,3);assert.ok(guards.every(g=>g.rank==='rookie'&&['thug','gang-soldier'].includes(g.profile.id)));
  const copy=scenarioById(job.scenario).make({mode:'turns',encounterTier:tier,encounterSeed:4821});assert.equal(copy.restore(sim.snapshot()),true);
 }
});
test('what teaches is who was there, measured against each one',()=>{
 assert.equal(jobLevel(crowd('rookie','rookie','rookie')),1);assert.equal(jobLevel(crowd(...Array(9).fill('rookie'),'veteran')),1,'one good one does not make it hard');assert.equal(jobLevel(crowd('rookie','rookie','veteran')),3);assert.equal(jobLevel(crowd('veteran','veteran','elite','rookie')),4);assert.equal(jobLevel([{},{}]),null);
 const kids=crowd('rookie','rookie');assert.deepEqual([0,1,2,3,4].map(r=>lessonShare(r,kids)),[1,1,.5,0,0]);assert.deepEqual([3,4].map(r=>lessonShare(r,crowd('veteran','veteran'))),[1,.5]);assert.equal(lessonShare(4,crowd('elite')),1);assert.equal(lessonShare(4,[{}]),1,'old fixtures teach as before');
});
test('the veteran goes home with loot and no lesson; the recruit learns',()=>{
 const state={mode:'turns',agents:[{name:'Vega',hp:90,maxHp:100,record:{neutralizations:2}},{name:'Echo',hp:90,maxHp:100,record:{}}],guards:crowd('rookie','rookie','rookie')},report={success:true,clean:true};
 const old=missionExperience(state,0,report,4);assert.equal(old.total,0);assert.equal(old.items.reduce((n,[,v])=>n+v,0),old.total,'the ledger adds up');
 assert.ok(missionExperience(state,0,report,0).total>60);
 const out=applyMission({Vega:{xp:900}},state,report,'x');assert.deepEqual(out.gains.map(g=>[g.name,g.xp>0,g.share]),[['Vega',false,0],['Echo',true,1]]);assert.equal(out.career.Vega.missions,1);
});
test('an errand that comes round again is told as another story, the same one from the table to the bill',()=>{
 const turns=SIDE_JOBS.filter(j=>j.odd).length*4,stories=Array.from({length:turns},(_,settled)=>oddJobs({settled})[0]);
 assert.equal(new Set(stories.map(j=>j.title)).size,turns);assert.equal(new Set(stories.map(j=>j.brief)).size,turns);
 for(const j of stories){assert.ok(j.brief.length<=190,j.title+' '+j.brief.length);assert.equal(oddJobs({settled:stories.indexOf(j)+turns})[0].title,j.title);}
 const s=store({issued:turns/4+1,settled:turns/4+1,mercenary:{reputation:30}}),before=readEconomy(s),job=oddJobs(before)[0],run=beginEconomyRunWithStock(s,{},undefined,undefined,0,undefined,job),r=settleEconomyRun(s,run.id,{success:true,clean:true,funding:'salvage',plan:job.plan?.kind},null,job);
 assert.ok(r.payment.items[0].label.endsWith(job.title));assert.equal(clientRecentWork(readEconomy(s),'Rook')[0].title,job.title);assert.notEqual(job.title,SIDE_JOBS.find(j=>j.id===job.id).title);
});
