import test from 'node:test';
import assert from 'node:assert/strict';
import {initialRoster,planRosterReplacement} from '../src/operativeRoster.js';
import {companyFromLegacyRoster,companyDeployment} from '../src/companyRoster.js';
import {deploymentCandidates,planDeploymentSelection,normalizeDeploymentSelection,deploymentSelectionMatchesMission} from '../src/personnelDeployment.js';
const roster=initialRoster();
const wallet={issued:3,settled:3,recruitment:{version:1,hired:[{id:'marea',serviceId:'merc-marea',signedAfterRun:1}]}};
const admitted=()=>{const company=companyFromLegacyRoster(roster);return {...company,members:[...company.members,{serviceId:'merc-marea',callsign:'Marea',generation:1}]};};
test('only admitted living company members can fill the two tactical positions',()=>{
 assert.deepEqual(deploymentCandidates(roster,wallet).map(x=>x.serviceId),['Vega','Echo']);
 assert.deepEqual(deploymentCandidates(roster,wallet,['merc-marea']).map(x=>x.serviceId),['Vega','Echo'],'an external list cannot admit a signed contact');
 assert.equal(planDeploymentSelection(roster,wallet,['merc-marea','Echo']).ok,false);
 const company=admitted(),before=structuredClone(company);
 assert.deepEqual(deploymentCandidates(company,wallet).map(x=>x.serviceId),['Vega','Echo','merc-marea']);
 const plan=planDeploymentSelection(company,wallet,['merc-marea','Echo']);
 assert.deepEqual(plan,{ok:true,selection:{version:1,run:4,positions:[{slot:'Vega',serviceId:'merc-marea'},{slot:'Echo',serviceId:'Echo'}]}});
 assert.deepEqual(company,before);assert.equal(companyDeployment(company).reserve[0].serviceId,'merc-marea');
 assert.equal(wallet.issued,3);
 assert.equal(deploymentCandidates(company,{issued:3,settled:3}),null,'admitted hire without contract fails closed');
 const fallen={...company,members:company.members.filter(x=>x.serviceId!=='merc-marea'),fallen:[{serviceId:'merc-marea',callsign:'Marea',generation:1,slot:'Vega',operation:'Helix'}]};
 assert.equal(planDeploymentSelection(fallen,wallet,['merc-marea','Echo']).ok,false);
});
test('selection cannot deploy duplicate, uncontracted, fallen or stale personnel',()=>{
 const replaced=planRosterReplacement(roster,['Vega'],'Operation').roster;
 for(const ids of [['Vega','Echo'],['Echo','Echo'],['merc-lince','Echo'],['Echo']]){
  assert.equal(planDeploymentSelection(replaced,wallet,ids,['merc-lince']).ok,false);
 }
 assert.equal(planDeploymentSelection(roster,{...wallet,settled:2},['Vega','Echo']).reason,'deployed');
 assert.equal(planDeploymentSelection(roster,{...wallet,recruitment:null},['Vega','Echo']).reason,'invalid-personnel');
 assert.equal(planDeploymentSelection(roster,{issued:Number.MAX_SAFE_INTEGER,settled:Number.MAX_SAFE_INTEGER},['Vega','Echo']).reason,'overflow');
});
test('issued mission snapshot matches actual service IDs, not the current briefing preferences',()=>{
 const {selection}=planDeploymentSelection(admitted(),wallet,['merc-marea','Echo']);
 const agents=[{name:'Vega',serviceId:'merc-marea'},{name:'Echo',serviceId:'Echo'}];
 assert.equal(deploymentSelectionMatchesMission(selection,4,agents),true);
 assert.equal(deploymentSelectionMatchesMission(selection,5,agents),false);
 assert.equal(deploymentSelectionMatchesMission(selection,4,[{name:'Vega'},agents[1]]),false);
 assert.equal(deploymentSelectionMatchesMission(selection,4,[agents[1],agents[0]]),false);
 assert.equal(normalizeDeploymentSelection({...selection,positions:[selection.positions[0],{slot:'Echo',serviceId:'merc-marea'}]}),null);
 assert.deepEqual(normalizeDeploymentSelection(JSON.parse(JSON.stringify(selection))),selection);
});
