import test from 'node:test';
import assert from 'node:assert/strict';
import {contractContactDebrief,recordContractOutcome} from '../src/contracts.js';
test('contact debrief announces earned unlock and lost privilege exactly on transition',()=>{
 const id='discreet-intel';let record={};
 const finish=fulfilled=>{const outcome={id,fulfilled};const next=recordContractOutcome(record,outcome).record;const line=contractContactDebrief(record,next,outcome);record=next;return line;};
 assert.doesNotMatch(finish(true),/desbloqueado/);
 assert.doesNotMatch(finish(true),/desbloqueado/);
 assert.match(finish(true),/Cipher.*Sin evaluar → De confianza.*desbloqueado/);
 assert.doesNotMatch(finish(true),/desbloqueado|suspendido/);
 assert.match(finish(false),/De confianza → Prudente.*suspendido/);
 assert.doesNotMatch(finish(false),/suspendido/);
});
test('all handlers respond to actual committed outcomes, not invalid or uncommitted changes',()=>{
 for(const id of ['silent-extraction','standing-team','discreet-intel','pacifist']){
  const yes={id,fulfilled:true},no={id,fulfilled:false};
  const good=recordContractOutcome({},yes).record,bad=recordContractOutcome({},no).record;
  assert.ok(contractContactDebrief({},good,yes));
  assert.notEqual(contractContactDebrief({},good,yes),contractContactDebrief({},bad,no));
  assert.equal(contractContactDebrief({},good,no),'');
  assert.equal(contractContactDebrief(good,good,yes),'');
 }
 assert.equal(contractContactDebrief({}, {},{id:'__proto__',fulfilled:true}),'');
 assert.equal(contractContactDebrief({}, {},null),'');
});
