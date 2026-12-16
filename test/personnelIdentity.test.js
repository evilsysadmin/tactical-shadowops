import test from 'node:test';
import assert from 'node:assert/strict';
import {personnelIdentity} from '../src/personnelView.js';
import {recruitmentContacts} from '../src/mercenaryRecruitment.js';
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
