import test from 'node:test';
import assert from 'node:assert/strict';
import {owed} from './owed.js';
import {jobExpenses} from '../src/jobExpenses.js';
import {readEconomy,beginEconomyRun,beginEconomyRunWithStock,settleEconomyRun,commitHelixChoice,acceptSideJobAdvance} from '../src/economy.js';
import {sideJobOffers} from '../src/mercenarySideJobs.js';
import {HELIX_FOLLOWUPS,helixDossier} from '../src/mercenaryNarrative.js';
const key='tactical-shadowops:economy:v1',initial={id:'mantis-helix',scenario:'lab-v1'};
const storage=()=>{const map=new Map([[key,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:0,settled:0,mercenary:{reputation:20}})]]);return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}};
const deploy=(s,job)=>beginEconomyRunWithStock(s,{},undefined,undefined,0,undefined,job);
const finish=(s,id,job,report={success:true,intelSecured:true})=>settleEconomyRun(s,id,{funding:'salvage',...report},null,job);
const available=s=>sideJobOffers(readEconomy(s)).filter(j=>j.branch).map(j=>j.id);
function select(s,branch){const run=deploy(s,initial);assert.equal(run.accepted,true);assert.equal(finish(s,run.id,initial).accepted,true);assert.equal(commitHelixChoice(s,run.id,branch).accepted,true);return HELIX_FOLLOWUPS.find(j=>j.branch===branch);}
test('each permanent choice opens only its own continuation and closes after success',()=>{
 for(const option of HELIX_FOLLOWUPS){
  const s=storage();assert.deepEqual(available(s),[]);
  assert.equal(deploy(s,option).accepted,false);
  const job=select(s,option.branch);
  assert.deepEqual(available(s),[job.id]);
  for(const other of HELIX_FOLLOWUPS.filter(j=>j.id!==job.id))assert.equal(deploy(s,other).accepted,false);
  const start=readEconomy(s),run=deploy(s,job);assert.equal(run.accepted,true);
  const result=finish(s,run.id,job);assert.equal(result.accepted,true);assert.equal(result.payment.total,owed(start,job,{intelSecured:true}));
  assert.equal(helixDossier(readEconomy(s)).completedRun,run.id);
  assert.deepEqual(available(s),[]);assert.equal(deploy(s,job).accepted,false);
  assert.equal(finish(s,run.id,job).accepted,false);
 }
});
test('successful extraction without required intel keeps loot but earns no contract pay; contract closes permanently',()=>{
 const s=storage(),job=select(s,'cipher'),before=readEconomy(s),run=deploy(s,job);
 const result=finish(s,run.id,job,{success:true,intelSecured:false,salvage:[{group:'accessories',id:'optic',quantity:1}]});
 assert.equal(result.accepted,true);assert.equal(result.payment.total,0);
 assert.equal(readEconomy(s).balance,before.balance);
 assert.equal(readEconomy(s).equipmentUnits.accessories.optic,(before.equipmentUnits.accessories.optic??0)+1);
 assert.equal(readEconomy(s).mercenary.reputation,before.mercenary.reputation-2);
 assert.equal(helixDossier(readEconomy(s)).completedRun,null);assert.deepEqual(available(s),[]);
 assert.equal(deploy(s,job).accepted,false);
});
test('an unfinished funded client objective becomes debt even if the team extracted',()=>{
 const s=storage(),job=select(s,'negotiate');
 const raw=JSON.parse(s.getItem(key));raw.mercenary.clients.Mantis.attempts=2;raw.mercenary.clients.Mantis.completed=2;s.setItem(key,JSON.stringify(raw));
 assert.equal(acceptSideJobAdvance(s,job.id,readEconomy(s).issued).accepted,true);
 const run=deploy(s,job),result=finish(s,run.id,job,{success:true,intelSecured:false});
 assert.equal(result.accepted,true);assert.equal(result.payment.total,0);
 assert.equal(readEconomy(s).mercenaryFinance.debt,165);
 assert.deepEqual(available(s),[]);assert.equal(deploy(s,job).accepted,false);
});
test('unrelated free operations, failed settlements and failed writes cannot complete the story',()=>{
 const s=storage(),job=select(s,'deliver');
 const free=beginEconomyRun(s);assert.equal(settleEconomyRun(s,free,{success:true,intelSecured:true,funding:'salvage'}).accepted,true);
 assert.equal(helixDossier(readEconomy(s)).completedRun,null);
 const run=deploy(s,job),blocked={getItem:s.getItem,setItem(){throw Error('quota');}};
 assert.equal(finish(blocked,run.id,job).accepted,false);
 assert.equal(helixDossier(readEconomy(s)).completedRun,null);
 assert.equal(finish(s,run.id,job,{success:false,intelSecured:true}).accepted,true);
 assert.deepEqual(available(s),[]);assert.equal(deploy(s,job).accepted,false);
});
