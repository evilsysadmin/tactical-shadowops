import test from 'node:test';
import assert from 'node:assert/strict';
import {jobExpenses} from '../src/jobExpenses.js';
import {scenarioById} from '../src/scenarios.js';
import {SIDE_JOBS,sideJobOffers} from '../src/mercenarySideJobs.js';
import {contractFulfilled} from '../src/mercenaryContractRequirements.js';
import {missionReport} from '../src/report.js';
import {readEconomy,beginEconomyRunWithStock,settleEconomyRun} from '../src/economy.js';
import {briefingSummary} from '../src/briefingView.js';
const job=SIDE_JOBS.find(j=>j.id==='iris-warehouse-rescue'),scenario=scenarioById(job.scenario);
const sim=()=>scenario.make({mode:'turns',rescue:job.rescue});
const key='tactical-shadowops:economy:v1';
const storage=(reputation=25)=>{const map=new Map([[key,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:0,settled:0,mercenary:{reputation}})]]);return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}};
const deploy=s=>beginEconomyRunWithStock(s,{},undefined,undefined,0,undefined,job);
function tick(g){g.state.turn.stage='action';g.state.turn.remaining=.3;g.tick(.1);}
function atExit(g){for(const a of g.state.agents){a.x=g.exit.x;a.y=g.exit.y;}}
test('the authored rescue is a separate paid objective on the same warehouse map',()=>{
 const g=sim(),normal=scenario.make({mode:'turns'});
 assert.equal(g.state.rescueOnly,true);
 assert.equal(g.state.rescue.id,job.rescue.id);
 assert.equal(normal.state.rescue,undefined);
 assert.ok(g.geometry.clearWalk(g.state.rescue,g.state.rescue));
 assert.match(briefingSummary(g).objective,/No hay expediente/);
 assert.equal(deploy(storage(19)).accepted,false);
 assert.ok(sideJobOffers(readEconomy(storage(20))).some(j=>j.id===job.id));
});
test('reaching the old dossier does not recover primary loot or fulfill rescue',()=>{
 const g=sim();g.state.guards.forEach(a=>a.hp=0);
 Object.assign(g.state.agents[0],{x:g.objective.x,y:g.objective.y});
 tick(g);assert.equal(g.state.carrier,null);
 assert.notEqual(g.state.objectiveSalvageRecovered,true);
 atExit(g);tick(g);assert.equal(g.state.phase,'active');
});
test('released civilian and both living operatives must actually extract before payment',()=>{
 const g=sim();g.state.guards.forEach(a=>a.hp=0);
 Object.assign(g.state.agents[0],{x:g.state.rescue.x-1,y:g.state.rescue.y});
 assert.equal(g.escortRescue(0),true);
 atExit(g);tick(g);assert.equal(g.state.phase,'active');
 Object.assign(g.state.rescue,{x:g.exit.x+.5,y:g.exit.y,hp:58});
 g.state.agents[1].hp=0;g.state.agents[1].downed=true;tick(g);
 assert.equal(g.state.phase,'active');
 g.state.agents[1].hp=80;g.state.agents[1].downed=false;tick(g);
 assert.equal(g.state.phase,'won');assert.equal(g.state.carrier,null);
 const report=missionReport(g.state);
 assert.deepEqual(report.rescued,{id:job.rescue.id,hp:58});
 assert.equal(contractFulfilled(job,report),true);
 const s=storage(),run=deploy(s);
 assert.equal(run.accepted,true);
 assert.equal(settleEconomyRun(s,run.id,{...report,funding:'salvage'},null,job).payment.total,620-jobExpenses({id:'iris-warehouse-rescue',scenario:'warehouse-v1',pay:620}).total);
 assert.equal(settleEconomyRun(s,run.id,{...report,funding:'salvage'},null,job).accepted,false);
});
test('failed or unrelated operations cannot produce rescue payment evidence',()=>{
 const g=sim();g.abortMission();
 const report=missionReport(g.state);
 assert.equal(report.rescued,undefined);
 for(const r of [{success:true},{success:true,rescued:{id:'other',hp:100}},{success:true,rescued:{id:job.rescue.id,hp:0}},{...report,rescued:{id:job.rescue.id,hp:100}}]){
  assert.equal(contractFulfilled(job,r),false);
 }
 const s=storage(),run=deploy(s);
 assert.equal(settleEconomyRun(s,run.id,{...report,funding:'salvage'},null,job).payment.total,0);
});
test('rescue-only snapshot restores in matching contract but not ordinary warehouse',()=>{
 const g=sim(),saved=g.snapshot(),next=sim();
 assert.equal(next.restore(saved),true);
 assert.equal(scenario.make({mode:'turns'}).restore(saved),false);
 const wrong=structuredClone(saved);delete wrong.state.rescueOnly;
 assert.equal(next.restore(wrong),false);
 const forged=structuredClone(saved);forged.state.rescue.extracted=true;
 assert.equal(next.restore(forged),false);
});
