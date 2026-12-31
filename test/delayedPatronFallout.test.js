import test from 'node:test';
import assert from 'node:assert/strict';
import {askedPay} from './owed.js';
import {SIDE_JOBS,disputedPatronFallout,patronFallouts,clientConcessionStatus,sideJobQuote,sideJobConflictWarning} from '../src/mercenarySideJobs.js';
import {readEconomy,beginEconomyRun,beginEconomyRunWithStock,settleEconomyRun} from '../src/economy.js';
import {advanceQuote} from '../src/mercenaryAdvances.js';
import {contractOutcomeTransmission,clientDossierCopy} from '../src/mercenaryDossiers.js';
const key='tactical-shadowops:economy:v1';
const job=id=>SIDE_JOBS.find(j=>j.id===id);
const storage=()=>{const map=new Map([[key,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:4,settled:4,mercenary:{reputation:100,clients:{Mantis:{attempts:2,completed:2,recent:[]},Cipher:{attempts:2,completed:2,recent:[]}}}})]]);return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}};
function finish(s,id,success=true){
 const j=job(id),run=beginEconomyRunWithStock(s,{},undefined,undefined,0,undefined,j);
 assert.equal(run.accepted,true);
 const before=readEconomy(s);
 const result=settleEconomyRun(s,run.id,{success,funding:'salvage',clean:true,intelSecured:true,downloadedComputers:j.requiresComputer?[j.requiresComputer.id]:[],disabledBreakers:j.requiresBreaker?[j.requiresBreaker.id]:[]},null,j);
 assert.equal(result.accepted,true);
 return {result,transmission:contractOutcomeTransmission(before,result,id,run.id),run:run.id};
}
test('either successful delivery triggers the rival response only after two distinct later settlements',()=>{
 for(const [chosen,rival,otherOffer] of [['mantis-disputed-file','Cipher','cipher-bank-intel'],['cipher-disputed-file','Mantis','mantis-helix']]){
  const s=storage();
  assert.equal(disputedPatronFallout(readEconomy(s)),null);
  const delivery=finish(s,chosen);
  let w=readEconomy(s);
  assert.equal(disputedPatronFallout(w).triggered,false);
  assert.equal(clientConcessionStatus(w,rival).negotiated,true);
  assert.ok(advanceQuote(w,otherOffer));
  assert.doesNotMatch(delivery.transmission.message,/TRANSMISIÓN DE/);
  for(let i=0;i<3;i++){const free=beginEconomyRun(s);assert.ok(free);assert.equal(settleEconomyRun(s,free,{success:true,funding:'salvage'}).accepted,true);}
  assert.equal(disputedPatronFallout(readEconomy(s)).triggered,false);
  const first=finish(s,'rook-warehouse');
  assert.equal(disputedPatronFallout(readEconomy(s)).triggered,false);
  assert.doesNotMatch(first.transmission.message,/TRANSMISIÓN DE/);
  const second=finish(s,'rook-docks',false);
  w=readEconomy(s);
  const fallout=disputedPatronFallout(w);
  assert.equal(fallout.client,rival);
  assert.equal(fallout.triggerRun,second.run);
  assert.equal(fallout.triggered,true);
  assert.match(second.transmission.message,new RegExp('TRANSMISIÓN DE '+rival.toUpperCase()));
  assert.deepEqual(clientConcessionStatus(w,rival),{advance:false,negotiated:false,reason:'conflict'});
  assert.equal(advanceQuote(w,otherOffer),null);
  assert.equal(sideJobQuote(w,otherOffer,'negotiated'),null);
  assert.equal(sideJobQuote(w,otherOffer).fee,askedPay(w,job(otherOffer)));
  assert.equal(clientDossierCopy(job(otherOffer),w).voice,fallout.message);
  assert.equal(clientConcessionStatus(w,job(chosen).client).negotiated,true);
  const later=finish(s,otherOffer);
  assert.doesNotMatch(later.transmission.message,/TRANSMISIÓN DE/);
  assert.equal(disputedPatronFallout(readEconomy(s)).triggerRun,second.run);
 }
});
test('failed disputed delivery does not cause a fabricated retaliation',()=>{
 const s=storage();
 finish(s,'mantis-disputed-file',false);
 finish(s,'rook-warehouse');
 finish(s,'rook-docks');
 assert.equal(disputedPatronFallout(readEconomy(s)),null);
 assert.equal(clientConcessionStatus(readEconomy(s),'Cipher').negotiated,true);
});
test('run gaps and unknown commitments cannot fabricate a delayed consequence',()=>{
 const s=storage(),raw=JSON.parse(s.getItem(key));
 raw.issued=100;raw.settled=100;
 raw.mercenary.commitments={'disputed-file':{id:'rook-warehouse',run:1}};
 s.setItem(key,JSON.stringify(raw));
 assert.equal(disputedPatronFallout(readEconomy(s)),null);
});

test('fallout requires a delivery matching the exact committed operation',()=>{
 const s=storage(),raw=JSON.parse(s.getItem(key));
 raw.issued=8;raw.settled=8;
 raw.mercenary.commitments={'disputed-file':{id:'mantis-disputed-file',run:4}};
 raw.mercenary.closed={
  'mantis-disputed-file':{id:'mantis-disputed-file',run:5,success:true,paid:650},
  'rook-warehouse':{id:'rook-warehouse',run:6,success:true,paid:90},
  'rook-docks':{id:'rook-docks',run:7,success:true,paid:230}
 };
 s.setItem(key,JSON.stringify(raw));
 assert.equal(disputedPatronFallout(readEconomy(s)),null);
 for(const id of ['mantis-disputed-file','cipher-disputed-file']){
  assert.match(sideJobConflictWarning(id),/retirar sus concesiones/);
 }
});

test('the dock dispute has its own branch and delayed consequence',()=>{
 const s=storage();finish(s,'rook-docks');finish(s,'cipher-dock-ledger');
 let wallet=readEconomy(s);assert.equal(sideJobQuote(wallet,'rook-dock-ledger'),null);assert.ok(sideJobQuote(wallet,'cipher-dock-ledger-followup'));
 assert.equal(patronFallouts(wallet).find(f=>f.group==='dock-ledger').triggered,false);
 finish(s,'cipher-dock-ledger-followup');finish(s,'rook-warehouse');wallet=readEconomy(s);
 assert.equal(patronFallouts(wallet).find(f=>f.group==='dock-ledger').client,'Rook');assert.equal(clientConcessionStatus(wallet,'Rook').reason,'conflict');
});
