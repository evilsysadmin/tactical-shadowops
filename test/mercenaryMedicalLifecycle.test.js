import test from 'node:test';
import assert from 'node:assert/strict';
import {scenarioById} from '../src/scenarios.js';
import {readRoster,bindRosterToMission} from '../src/operativeRoster.js';
import {readCareer,writeCareer,applyMission} from '../src/career.js';
import {applyPreparationCareer} from '../src/preparationCareer.js';
import {missionReport} from '../src/report.js';
import {captureCampaignWounds} from '../src/mercenaryMedical.js';
import {sideJobSettlement} from '../src/mercenaryMissionContext.js';
import {readEconomy,beginEconomyRunWithStock,settleEconomyRun,quoteMercenaryTreatment,treatMercenary} from '../src/economy.js';

const first={id:'rook-warehouse',scenario:'warehouse-v1'};
const next={id:'rook-docks',scenario:'docks-v1'};
const openStorage=data=>({getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)});
function prepare(storage,job){
 const sim=scenarioById(job.scenario).make({mode:'turns'});
 assert.ok(bindRosterToMission(sim,readRoster(storage)));
 applyPreparationCareer(sim,readCareer(storage),{mercenaryWallet:readEconomy(storage)});
 return sim;
}
const deploy=(storage,job)=>beginEconomyRunWithStock(storage,{},readEconomy(storage).issued,undefined,0,undefined,job);

test('contract medical lifecycle uses engine extraction, actual payment, career, treatment and next mission',()=>{
 const data=new Map(),storage=openStorage(data),initial=readEconomy(storage);
 const sim=prepare(storage,first),[vega,echo]=sim.state.agents,run=deploy(storage,first);
 assert.ok(run.accepted);
 sim.sealDeployment();
 // Deterministic near-objective/end-of-mission fixture: exercise the actual
 // collection and extraction transitions without playing the full map.
 vega.hp=40;echo.hp=85;
 vega.record.damageTaken=60;echo.record.damageTaken=15;
 Object.assign(vega,sim.objective);
 sim.state.paused=false;sim.state.turn.stage='action';sim.state.turn.remaining=.1;
 sim.tick(.05);
 assert.equal(sim.state.carrier,0);
 assert.equal(sim.state.phase,'active');
 for(const a of sim.state.agents)Object.assign(a,sim.exit);
 sim.state.turn.stage='action';sim.state.turn.remaining=.1;
 sim.tick(.05);
 assert.equal(sim.state.phase,'won');
 const report=missionReport(sim.state);assert.equal(report.success,true);
 const evidence=captureCampaignWounds(sim.state.agents,report);
 assert.deepEqual(evidence,{Vega:60,Echo:15});
 const bound=sideJobSettlement({...report,mercenaryWounds:evidence},first);
 const paid=settleEconomyRun(storage,run.id,bound.report,null,bound.context);
 assert.ok(paid.accepted);assert.equal(paid.payment.total,90+23,'and nobody saw them');
 assert.equal(paid.record.balance,initial.balance+113);
 assert.ok(writeCareer(storage,applyMission(readCareer(storage),sim.state,report,sim.operation.label).career));
 // New storage handle and new simulation stand in for reopening the app.
 const reopened=openStorage(data),untreated=prepare(reopened,next),[a,b]=untreated.state.agents;
 assert.equal(a.maxHp-a.hp,40);
 assert.equal(b.hp,b.maxHp);
 assert.equal(quoteMercenaryTreatment(reopened,'Echo').reason,'healthy');
 const quote=quoteMercenaryTreatment(reopened,'Vega');
 assert.ok(quote.ok);assert.equal(quote.cost,40);assert.equal(quote.hp,a.hp);
 assert.ok(treatMercenary(reopened,'Vega',quote).accepted);
 assert.equal(treatMercenary(reopened,'Vega',quote).accepted,false);
 const treatedStorage=openStorage(data),ready=prepare(treatedStorage,next);
 assert.deepEqual(ready.state.agents.map(o=>o.hp),ready.state.agents.map(o=>o.maxHp));
 assert.equal(readEconomy(treatedStorage).balance,initial.balance+90+23-40);
 assert.deepEqual(readEconomy(treatedStorage).mercenaryWounds,{Vega:0,Echo:15});
 const second=deploy(treatedStorage,next);assert.ok(second.accepted);
 assert.equal(quoteMercenaryTreatment(treatedStorage,'Vega').reason,'active-run');
 assert.equal(readEconomy(treatedStorage).mercenary.active.run,second.id);
 assert.equal(readEconomy(treatedStorage).balance,initial.balance+90+23-40);
});
