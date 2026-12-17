import test from 'node:test';
import assert from 'node:assert/strict';
import {operativeCallsign} from '../src/campaignIdentity.js';
import {operativeContributions} from '../src/report.js';
test('the field report labels Marea by service identity while leaving her slot intact',()=>{
 const agent={name:'Vega',serviceId:'merc-marea',hp:100};
 assert.equal(operativeCallsign(agent),'Marea');
 assert.equal(operativeContributions({agents:[agent]},{} )[0].name,'Marea');
 assert.equal(agent.name,'Vega');
 assert.equal(operativeCallsign({name:'Echo',serviceId:'op-echo-2'}),'Echo');
 assert.equal(operativeCallsign({name:'Vega',serviceId:'merc-not-in-catalog'}),'Vega');
});
