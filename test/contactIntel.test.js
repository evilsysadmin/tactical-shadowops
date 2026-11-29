import test from 'node:test';
import assert from 'node:assert/strict';
import {trustedContactIntel,briefingSummary} from '../src/briefingView.js';
import {missionContract} from '../src/contracts.js';
import {makeOperation} from '../src/operation.js';
const trusted=id=>({[id]:{attempts:3,fulfilled:3,streak:3}});
test('trusted handlers disclose only their own actual inventory counts',()=>{
 const state={guards:[{x:3,y:5},{x:2,y:6}],security:{locks:[{}],terminals:[{},{}],alarms:[],sensors:[{},{},{}]}};
 for(const [id,line] of [
  ['silent-extraction','Intel reservada de Sable: Vigilantes 2.'],
  ['standing-team','Intel reservada de Atlas: Cerraduras electrónicas 1.'],
  ['discreet-intel','Intel reservada de Cipher: Terminales 2 · Paneles de alarma 0.'],
  ['pacifist','Intel reservada de Iris: Sensores 3.']
 ]){
  assert.equal(trustedContactIntel(state,{},id),'');
  assert.equal(trustedContactIntel(state,{[id]:{attempts:3,fulfilled:2,streak:2}},id),'');
  assert.equal(trustedContactIntel(state,trusted(id),id),line);
 }
 assert.equal(trustedContactIntel({},trusted('pacifist'),'pacifist'),'');
 assert.equal(trustedContactIntel(state,{},'__proto__'),'');
});
test('the briefing grants reserved intel only for the assigned trusted contact and leaves the simulation unchanged',()=>{
 const sim=makeOperation(4821,{mode:'turns'}),id=missionContract(sim).id;
 const original=JSON.stringify(sim.state);
 assert.doesNotMatch(briefingSummary(sim).security,/Intel reservada/);
 const record=trusted(id),summary=briefingSummary(sim,{},record);
 assert.ok(summary.security.includes(trustedContactIntel(sim.state,record,id)));
 assert.match(summary.security,/Intel reservada/);
 assert.equal(JSON.stringify(sim.state),original);
 const other=id==='pacifist'?'standing-team':'pacifist';
 assert.doesNotMatch(briefingSummary(sim,{},trusted(other)).security,/Intel reservada/);
});
