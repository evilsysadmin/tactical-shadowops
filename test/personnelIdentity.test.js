import test from 'node:test';
import assert from 'node:assert/strict';
import {personnelIdentity,recruitmentContacts} from '../src/personnelView.js';
import {initialRoster,planRosterReplacement} from '../src/operativeRoster.js';
test('the service log shows people rather than generations or internal IDs',()=>{
 const first=initialRoster();
 const original=personnelIdentity(first.active[0]);
 assert.equal(original.name,'Vega');assert.match(original.history,/evacuación/);
 const outcome=planRosterReplacement(first,['Vega'],'Black Envelope');
 assert.ok(outcome.ok);
 assert.deepEqual(personnelIdentity(outcome.roster.active[0]),{name:'Vega',tag:'Relevo de escuadra',history:null});
 assert.deepEqual(personnelIdentity(outcome.roster.fallen[0]),original);
});
test('recruitment contacts are distinct people and do not enter the active roster',()=>{
 assert.equal(recruitmentContacts.length,6);
 assert.equal(new Set(recruitmentContacts.map(row=>row.id)).size,6);
 assert.ok(recruitmentContacts.every(row=>row.history&&row.terms&&row.trade));
 assert.deepEqual(initialRoster().active.map(row=>row.serviceId),['Vega','Echo']);
});

import {candidateDirectory,mercenaryCandidate} from '../src/mercenaryCandidates.js';
import {companyFromLegacyRoster} from '../src/companyRoster.js';
import {serviceIdentity} from '../src/operativeIdentity.js';
test('canonical contacts retain original profiles and exclude contracted and fallen identities',()=>{
 const company=companyFromLegacyRoster(initialRoster());
 for(const candidate of recruitmentContacts){assert.equal(serviceIdentity(candidate.id),candidate.id);assert.equal(mercenaryCandidate(candidate.id),candidate);}
 assert.ok(mercenaryCandidate('marea'));assert.equal(mercenaryCandidate('hire-sable').name,'Mara Voss');
 company.members.push({serviceId:'hire-sable',callsign:'Sable',generation:1});
 company.fallen.push({serviceId:'lince',callsign:'Lince',generation:1,slot:'Echo',operation:'Helix'});
 assert.equal(candidateDirectory(company).length,4);
 assert.ok(candidateDirectory(company).every(c=>!['hire-sable','lince'].includes(c.id)));
 assert.equal(candidateDirectory(null).length,0);
});
