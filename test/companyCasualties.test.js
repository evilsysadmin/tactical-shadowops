import test from 'node:test';
import assert from 'node:assert/strict';
import {initialRoster} from '../src/operativeRoster.js';
import {companyFromLegacyRoster,companyDeployment,planCompanyDeployment,planCompanyCasualties,validateCompanyRoster} from '../src/companyRoster.js';
const company=()=>companyFromLegacyRoster(initialRoster());
test('records the actual deployed casualty, leaves a vacancy and preserves the reserve',()=>{
 const roster=company();
 roster.members.push({serviceId:'merc-marea',callsign:'Marea',generation:1});
 const lineup=planCompanyDeployment(roster,0,['merc-marea','Echo']).company;
 const casualty=planCompanyCasualties(lineup,1,['merc-marea'],'Muelle 9');
 assert.ok(casualty.ok);
 assert.deepEqual(casualty.company.fallen,[{serviceId:'merc-marea',callsign:'Marea',generation:1,slot:'Vega',operation:'Muelle 9'}]);
 assert.deepEqual(companyDeployment(casualty.company).deployed[0],{slot:'Vega',serviceId:null});
 assert.deepEqual(companyDeployment(casualty.company).reserve.map(row=>row.serviceId),['Vega']);
 assert.equal(planCompanyDeployment(casualty.company,2,['merc-marea','Echo']).reason,'invalid-deployment');
 assert.ok(planCompanyDeployment(casualty.company,2,['Vega','Echo']).ok);
 assert.equal(planCompanyCasualties(casualty.company,1,['merc-marea'],'Muelle 9').reason,'stale-revision');
});
test('all casualties can be recorded without inventing replacements',()=>{
 const roster=company();
 const result=planCompanyCasualties(roster,0,['Vega','Echo'],'Helix');
 assert.ok(result.ok);
 assert.equal(result.company.members.length,0);
 assert.deepEqual(result.company.deployed.map(row=>row.serviceId),[null,null]);
 assert.equal(result.company.fallen.length,2);
 assert.ok(validateCompanyRoster(result.company));
});
test('rejects duplicate or unknown casualties and preserves no-op revision',()=>{
 const roster=company();
 assert.equal(planCompanyCasualties(roster,0,['Vega','Vega'],'Helix').reason,'invalid-casualties');
 assert.equal(planCompanyCasualties(roster,0,['merc-lince'],'Helix').reason,'invalid-casualties');
 assert.equal(planCompanyCasualties(roster,0,[],'Helix').company.revision,0);
});
