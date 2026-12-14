import test from 'node:test';
import assert from 'node:assert/strict';
import {readEconomy,beginEconomyRunWithStock,settleEconomyRun,commitHelixChoice,acceptSideJobAdvance} from '../src/economy.js';
import {sideJobQuote,sideJobOffers} from '../src/mercenarySideJobs.js';
import {advanceQuote} from '../src/mercenaryAdvances.js';
import {HELIX_FOLLOWUPS,helixClientRelationship,clientAllowsConcessions} from '../src/mercenaryNarrative.js';
const key='tactical-shadowops:economy:v1',mantis={id:'mantis-helix',scenario:'lab-v1'},rook={id:'rook-warehouse',scenario:'warehouse-v1'};
const storage=()=>{const map=new Map([[key,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:0,settled:0,mercenary:{reputation:20}})]]);return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}};
const deploy=(s,j)=>beginEconomyRunWithStock(s,{},undefined,undefined,0,undefined,j);
const finish=(s,id,j,success=true,intelSecured=true)=>settleEconomyRun(s,id,{success,intelSecured,funding:'salvage'},null,j);
function work(s,j,intel=true){const run=deploy(s,j);assert.equal(run.accepted,true);assert.equal(finish(s,run.id,j,true,intel).accepted,true);return run.id;}
function prepared(branch){const s=storage();const raw=JSON.parse(s.getItem(key));raw.mercenary.clients={Mantis:{attempts:2,completed:2,recent:[]},Rook:{attempts:3,completed:3,recent:[]}};s.setItem(key,JSON.stringify(raw));const first=work(s,mantis);assert.equal(commitHelixChoice(s,first,branch).accepted,true);return {s,job:HELIX_FOLLOWUPS.find(j=>j.branch===branch)};}
test('old wallets and unsuccessful operations do not invent customer conduct',()=>{
 const s=storage();
 assert.equal(helixClientRelationship(readEconomy(s),'Mantis'),null);
 work(s,mantis,false);
 assert.equal(helixClientRelationship(readEconomy(s),'Mantis'),null);
 assert.equal(deploy(s,mantis).accepted,false);
 const failed=storage(),run=deploy(failed,mantis);assert.equal(finish(failed,run.id,mantis,false,true).accepted,true);
 assert.equal(helixClientRelationship(readEconomy(failed),'Mantis'),null);
 const fresh=storage();work(fresh,mantis);
 assert.equal(helixClientRelationship(readEconomy(fresh),'Mantis').status,'unresolved');
 assert.equal(helixClientRelationship(readEconomy(fresh),'Cipher'),null);
});
test('Cipher choice does not affect concessions before actual successful evidence extraction',()=>{
 const {s,job}=prepared('cipher');
 assert.equal(clientAllowsConcessions(readEconomy(s),'Mantis'),true);
 assert.equal(sideJobQuote(readEconomy(s),mantis.id,'negotiated'),null);
 const run=deploy(s,job);assert.equal(finish(s,run.id,job,true,false).accepted,true);
 assert.equal(helixClientRelationship(readEconomy(s),'Mantis').status,'unresolved');
 assert.equal(clientAllowsConcessions(readEconomy(s),'Mantis'),true);
});
test('completed Cipher route permanently restricts Mantis concessions, not Rook or standard work',()=>{
 const {s,job}=prepared('cipher');work(s,job);
 let wallet=readEconomy(s);
 assert.equal(helixClientRelationship(wallet,'Mantis').status,'restricted');
 assert.equal(helixClientRelationship(wallet,'Cipher').status,'established');
 assert.equal(sideJobQuote(wallet,mantis.id,'negotiated'),null);
 assert.equal(advanceQuote(wallet,mantis.id),null);
 assert.equal(acceptSideJobAdvance(s,mantis.id,wallet.issued).accepted,false);
 assert.equal(deploy(s,{...mantis,terms:'negotiated'}).accepted,false);
 assert.equal(clientAllowsConcessions(wallet,'Mantis'),false);
 assert.equal(sideJobQuote(wallet,mantis.id),null);
 assert.ok(!sideJobOffers(wallet).some(j=>j.id===mantis.id));
 assert.equal(sideJobQuote(wallet,rook.id,'negotiated').fee,108);
 assert.equal(advanceQuote(wallet,rook.id).amount,22);
 assert.equal(deploy(s,mantis).accepted,false);wallet=readEconomy(s);
 assert.equal(helixClientRelationship(wallet,'Mantis').status,'restricted');
 assert.equal(sideJobQuote(wallet,mantis.id,'negotiated'),null);
});
test('the other two completed routes retain concessions and have different client responses',()=>{
 for(const [branch,status] of [['deliver','cooperative'],['negotiate','cautious']]){
  const {s,job}=prepared(branch);work(s,job);
  const wallet=readEconomy(s);
  assert.equal(helixClientRelationship(wallet,'Mantis').status,status);
  assert.ok(helixClientRelationship(wallet,'Mantis').message);
  assert.equal(helixClientRelationship(wallet,'Cipher'),null);
  assert.equal(clientAllowsConcessions(wallet,'Mantis'),true);
  assert.equal(sideJobQuote(wallet,mantis.id,'negotiated'),null);
 }
});
