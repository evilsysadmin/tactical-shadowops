import test from 'node:test';
import assert from 'node:assert/strict';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {owed} from './owed.js';
import {jobExpenses} from '../src/jobExpenses.js';
import {readEconomy,beginEconomyRun,beginEconomyRunWithStock,settleEconomyRun,commitHelixChoice} from '../src/economy.js';
import {helixDossier} from '../src/mercenaryNarrative.js';
import {missionReport} from '../src/report.js';
const key='tactical-shadowops:economy:v1';
const job={id:'mantis-helix',scenario:'lab-v1'};
const rook={id:'rook-warehouse',scenario:'warehouse-v1'};
function storage(){const data=new Map([[key,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:0,settled:0,mercenary:{reputation:20}})]]);return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};}
const deploy=(s,j=job)=>beginEconomyRunWithStock(s,{},undefined,undefined,0,undefined,j);
const finish=(s,id,j=job,success=true,intelSecured=true)=>settleEconomyRun(s,id,{success,intelSecured,funding:'salvage'},null,j);
test('Helix dossier requires completed Mantis contract and recovered secondary intelligence',()=>{
 const s=storage();assert.equal(helixDossier(readEconomy(s)),null);
 const run=deploy(s);assert.equal(run.accepted,true);
 assert.equal(helixDossier(readEconomy(s)),null);
 assert.equal(finish(s,run.id,rook).accepted,false);
 assert.equal(finish(s,run.id,job,true,false).accepted,true);
 assert.equal(helixDossier(readEconomy(s)),null);
 assert.equal(deploy(s).accepted,false);
 const failedStore=storage(),failed=deploy(failedStore);assert.equal(finish(failedStore,failed.id,job,false,true).accepted,true);
 assert.equal(helixDossier(readEconomy(failedStore)),null);assert.equal(deploy(failedStore).accepted,false);
 const other=deploy(s,rook);assert.equal(finish(s,other.id,rook).accepted,true);
 assert.equal(helixDossier(readEconomy(s)),null);
 const fresh=storage(),correct=deploy(fresh);const result=finish(fresh,correct.id);
 assert.equal(result.accepted,true);assert.equal(result.payment.total,owed({mercenary:{reputation:20}},SIDE_JOBS.find(j=>j.id===job.id),{intelSecured:true}));
 assert.equal(helixDossier(readEconomy(fresh)).run,correct.id);
 assert.equal(helixDossier(readEconomy(fresh)).choices.length,3);
 assert.equal(finish(fresh,correct.id).accepted,false);
});
test('all decisions are mutually exclusive, persisted and do not modify balance',()=>{
 for(const choice of ['deliver','negotiate','cipher']){
  const s=storage(),run=deploy(s);assert.equal(finish(s,run.id).accepted,true);
  const before=readEconomy(s);
  assert.equal(commitHelixChoice(s,run.id+1,choice).accepted,false);
  assert.equal(commitHelixChoice(s,run.id,'invalid').accepted,false);
  assert.equal(commitHelixChoice(s,run.id,choice).accepted,true);
  assert.equal(readEconomy(s).balance,before.balance);
  assert.equal(helixDossier(readEconomy(s)).choice,choice);
  assert.deepEqual(helixDossier(readEconomy(s)).choices,[]);
  assert.equal(commitHelixChoice(s,run.id,'deliver').accepted,false);
  assert.equal(deploy(s).accepted,false);
  assert.equal(helixDossier(readEconomy(s)).run,run.id);
  assert.equal(helixDossier(readEconomy(s)).choice,choice);
  const free=beginEconomyRun(s);assert.ok(free);
  assert.equal(settleEconomyRun(s,free,{success:true,intelSecured:true,funding:'salvage'}).accepted,true);
  assert.equal(helixDossier(readEconomy(s)).choice,choice);
 }
});
test('failed wallet writes do not reveal a dossier or commit a choice',()=>{
 const s=storage(),run=deploy(s),blocked={getItem:s.getItem,setItem(){throw Error('quota');}};
 assert.equal(finish(blocked,run.id).accepted,false);
 assert.equal(helixDossier(readEconomy(s)),null);
 assert.equal(finish(s,run.id).accepted,true);
 assert.equal(commitHelixChoice(blocked,run.id,'cipher').accepted,false);
 assert.equal(helixDossier(readEconomy(s)).choice,null);
});
test('secondary intelligence is only reported as secured on successful extraction',()=>{
 const state={phase:'lost',agents:[],time:0,playerShots:0,alert:0,neutralized:0,intel:{collected:true}};
 assert.equal(missionReport(state).intelSecured,false);
 assert.equal(missionReport({...state,phase:'won'}).intelSecured,true);
 assert.equal(missionReport({...state,phase:'won',intel:{collected:false}}).intelSecured,false);
});
