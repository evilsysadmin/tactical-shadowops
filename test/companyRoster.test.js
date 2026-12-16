import test from 'node:test';
import assert from 'node:assert/strict';
import {initialRoster,planRosterReplacement} from '../src/operativeRoster.js';
import {operativeCareer} from '../src/career.js';
import {companyFromLegacyRoster,validateCompanyRoster,companyDeployment,planCompanyDeployment,planCompanyAdmission} from '../src/companyRoster.js';

test('legacy migration preserves replacement identities and exact casualty history',()=>{
 const legacy=planRosterReplacement(initialRoster(),['Vega'],'Black Envelope').roster;
 const before=JSON.stringify(legacy),company=companyFromLegacyRoster(legacy);
 assert.equal(company.revision,legacy.revision);
 assert.deepEqual(companyDeployment(company).deployed.map(r=>r.serviceId),legacy.active.map(r=>r.serviceId));
 assert.deepEqual(company.fallen.map(({callsign,...row})=>row),legacy.fallen);
 assert.deepEqual(companyDeployment(company).reserve,[]);
 assert.equal(operativeCareer({Vega:{xp:900}},company.members[0]).xp,0);
 assert.equal(JSON.stringify(legacy),before);
 assert.equal(companyFromLegacyRoster({...legacy,version:2}),null);
});
test('choose a reserve or swap slots without changing identities or career',()=>{
 const company=companyFromLegacyRoster(initialRoster());
 company.members.push({serviceId:'hire-sable',callsign:'Sable',generation:1});
 const before=JSON.stringify(company);
 const plan=planCompanyDeployment(company,0,['hire-sable','Vega']);
 assert.ok(plan.ok);assert.ok(plan.changed);
 const lineup=companyDeployment(plan.company);
 assert.deepEqual(lineup.deployed.map(r=>[r.slot,r.serviceId,r.callsign]),[['Vega','hire-sable','Sable'],['Echo','Vega','Vega']]);
 assert.deepEqual(lineup.reserve.map(r=>r.serviceId),['Echo']);
 assert.equal(operativeCareer({Vega:{xp:900}},lineup.deployed[1]).xp,900);
 assert.equal(operativeCareer({Vega:{xp:900}},lineup.deployed[0]).xp,0);
 assert.equal(JSON.stringify(company),before);
 assert.equal(planCompanyDeployment(plan.company,0,['Vega','Echo']).reason,'stale-revision');
 const noChange=planCompanyDeployment(plan.company,1,['hire-sable','Vega']);
 assert.equal(noChange.changed,false);assert.equal(noChange.company.revision,1);
});
test('invalid deployment and corrupted records cannot duplicate or resurrect identities',()=>{
 const company=companyFromLegacyRoster(planRosterReplacement(initialRoster(),['Echo'],'Helix').roster);
 for(const ids of [['Vega','Vega'],['Vega','Echo'],['Vega','not-hired'],['Vega']])assert.equal(planCompanyDeployment(company,1,ids).reason,'invalid-deployment');
 assert.equal(validateCompanyRoster({...company,members:[...company.members,company.members[0]]}),null);
 assert.equal(validateCompanyRoster({...company,members:[...company.members,company.fallen[0]]}),null);
 assert.equal(validateCompanyRoster({...company,deployed:[company.deployed[0],{slot:'Echo',serviceId:'Vega'}]}),null);
 assert.equal(validateCompanyRoster({...company,version:3}),null);
 assert.equal(planCompanyDeployment({...company,revision:Number.MAX_SAFE_INTEGER},Number.MAX_SAFE_INTEGER,['op-echo-2','Vega']).reason,'overflow');
});

const signedWallet={issued:2,settled:2,balance:30,recruitment:{version:1,hired:[{id:'marea',serviceId:'merc-marea',signedAfterRun:1}]}};
test('admission uses the exact contracted identity and enters reserve without changing gear or balance',()=>{
 const company=companyFromLegacyRoster(initialRoster()),before=JSON.stringify({company,wallet:signedWallet});
 const plan=planCompanyAdmission(company,0,signedWallet,'marea');
 assert.ok(plan.ok);assert.equal(plan.company.revision,1);
 assert.deepEqual(plan.admitted,{serviceId:'merc-marea',callsign:'Marea',generation:1});
 assert.deepEqual(companyDeployment(plan.company).reserve,[plan.admitted]);
 assert.deepEqual(plan.company.deployed,company.deployed);
 assert.equal(JSON.stringify({company,wallet:signedWallet}),before);
 assert.equal(planCompanyAdmission(plan.company,1,signedWallet,'marea').reason,'already-member');
 const deployment=planCompanyDeployment(plan.company,1,['merc-marea','Echo']);
 assert.ok(deployment.ok);
 assert.deepEqual(companyDeployment(deployment.company).reserve.map(row=>row.serviceId),['Vega']);
});
test('admission fails closed for invalid evidence, active operation, stale revision and fallen identity',()=>{
 const company=companyFromLegacyRoster(initialRoster());
 for(const [wallet,id,revision,reason] of [
  [signedWallet,'marea',1,'stale-revision'],
  [signedWallet,'lince',0,'not-contracted'],
  [signedWallet,'constructor',0,'unknown-contact'],
  [{...signedWallet,settled:1},'marea',0,'deployed'],
  [{...signedWallet,recruitment:null},'marea',0,'invalid-recruitment'],
  [{...signedWallet,recruitment:{version:1,hired:[{id:'marea',serviceId:'Vega',signedAfterRun:1}]}},'marea',0,'invalid-recruitment']
 ])assert.equal(planCompanyAdmission(company,revision,wallet,id).reason,reason);
 company.fallen.push({serviceId:'merc-marea',callsign:'Marea',generation:1,slot:'Vega',operation:'Helix'});
 assert.equal(planCompanyAdmission(company,0,signedWallet,'marea').reason,'fallen');
});
test('admission respects roster capacity and safe revision limits',()=>{
 const company=companyFromLegacyRoster(initialRoster());
 for(let i=0;i<62;i++)company.members.push({serviceId:'reserve-'+i,callsign:'Reserve '+i,generation:1});
 assert.equal(planCompanyAdmission(company,0,signedWallet,'marea').reason,'capacity');
 const exhausted={...company,members:company.members.slice(0,2),revision:Number.MAX_SAFE_INTEGER};
 assert.equal(planCompanyAdmission(exhausted,exhausted.revision,signedWallet,'marea').reason,'overflow');
});
