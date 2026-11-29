import test from 'node:test';
import assert from 'node:assert/strict';
import {contractContactBriefing,contractRecordLabel,recordContractOutcome,contractContact} from '../src/contracts.js';
const ids=['silent-extraction','standing-team','discreet-intel','pacifist'];
test('every handler has a distinct deterministic briefing for each actual trust level',()=>{
 const lines=new Set();
 for(const id of ids){
  for(const [row,trust] of [[{},'Sin evaluar'],[{attempts:4,fulfilled:1},'Escéptico'],[{attempts:4,fulfilled:2},'Prudente'],[{attempts:3,fulfilled:3,streak:3},'De confianza']]){
   const record={[id]:row};
   assert.equal(contractContact(record,id).trust,trust);
   const line=contractContactBriefing(record,id);
   assert.ok(typeof line==='string'&&line.length>0);
   assert.equal(contractContactBriefing(record,id),line);
   assert.ok(contractRecordLabel(record,id).includes('«'+line+'»'));
   lines.add(line);
  }
 }
 assert.equal(lines.size,16);
 assert.equal(contractContactBriefing({},'__proto__'),null);
 assert.equal(contractContactBriefing({},'unknown'),null);
});
test('the current briefing reacts to outcomes without changing other contacts',()=>{
 const id='discreet-intel';let record={};
 const initial=contractContactBriefing(record,id);
 const other=contractContactBriefing(record,'pacifist');
 for(let i=0;i<3;i++)record=recordContractOutcome(record,{id,fulfilled:true}).record;
 const trusted=contractContactBriefing(record,id);
 assert.notEqual(trusted,initial);
 record=recordContractOutcome(record,{id,fulfilled:false}).record;
 assert.notEqual(contractContactBriefing(record,id),trusted);
 assert.equal(contractContactBriefing(record,'pacifist'),other);
});
