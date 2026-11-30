import test from 'node:test';
import assert from 'node:assert/strict';
import {contactNetworkSummary,briefingSummary} from '../src/briefingView.js';
import {makeOperation} from '../src/operation.js';
import {recordContractOutcome} from '../src/contracts.js';
test('the network dossier includes all contacts, with exactly one assigned handler',()=>{
 const rows=contactNetworkSummary({},'standing-team');
 assert.equal(rows.length,4);assert.deepEqual(rows.map(r=>r.name),['Sable','Atlas','Cipher','Iris']);
 assert.equal(rows.filter(r=>r.assigned).length,1);assert.equal(rows.find(r=>r.assigned).name,'Atlas');
 assert.ok(rows.every(r=>r.trust==='Sin evaluar'&&r.progress==='0/3'&&!r.unlocked));
});
test('network dossier follows real independent histories without exposing other handlers intel',()=>{
 const id='discreet-intel';let record={};
 for(let i=0;i<3;i++)record=recordContractOutcome(record,{id,fulfilled:true}).record;
 const rows=contactNetworkSummary(record,'pacifist'),cipher=rows.find(r=>r.id===id);
 assert.equal(cipher.unlocked,true);assert.equal(cipher.assigned,false);assert.equal(cipher.progress,'3/3');
 assert.ok(rows.filter(r=>r.id!==id).every(r=>!r.unlocked&&r.attempts===0));
 const sim=makeOperation(0),summary=briefingSummary(sim,{},record);
 assert.equal(summary.contacts.find(r=>r.assigned).id,summary.contract.id);
 if(summary.contract.id!==id)assert.doesNotMatch(summary.security,/Intel reservada de Cipher/);
 record=recordContractOutcome(record,{id,fulfilled:false}).record;
 assert.equal(contactNetworkSummary(record,id).find(r=>r.id===id).unlocked,false);
});
