import test from 'node:test';
import assert from 'node:assert/strict';
import {companyPairSummary,companyPairLabel} from '../src/companyPairHistory.js';
const ids=['merc-marea','Echo'];
const records=(operations=10,successes=8)=>({
 'merc-marea':{companions:[{serviceId:'Echo',operations,successes,revived:3,revivedBy:1,carriedOut:2}]},
 Echo:{companions:[{serviceId:'merc-marea',operations,successes,revived:1,revivedBy:2,carriedBy:1}]}
});
test('pair history counts shared missions once and only corroborated rescue facts',()=>{
 const career=records(),before=JSON.stringify(career);
 const summary=companyPairSummary(ids,career);
 assert.deepEqual(summary,{status:'recorded',operations:10,successes:8,revives:3,rescues:1,familiarity:'Pareja veterana'});
 assert.deepEqual(companyPairSummary([...ids].reverse(),career),summary);
 assert.match(companyPairLabel(summary),/10 operaciones compartidas \(8 completadas\).*Reanimaciones mutuas: 3.*Extracciones de compañero: 1/);
 assert.equal(JSON.stringify(career),before);
 assert.equal(companyPairSummary(ids,records(3,2)).familiarity,'Compañeros habituales');
 assert.equal(companyPairSummary(ids,records(1,0)).familiarity,'Primeras operaciones juntos');
});
test('legacy records, replacement identities and inconsistent histories remain explicitly unknown',()=>{
 assert.equal(companyPairSummary(ids,{}).status,'unrecorded');
 assert.equal(companyPairSummary(['Vega','Echo'],records()).status,'unrecorded');
 assert.equal(companyPairSummary(ids,{'merc-marea':records()['merc-marea']}).status,'incomplete');
 const career=records();career.Echo.companions[0].operations=9;
 assert.equal(companyPairSummary(ids,career).status,'incomplete');
 assert.equal(companyPairSummary(['Echo','Echo'],career),null);
 assert.equal(companyPairSummary([null,'Echo'],career),null);
 assert.equal(companyPairLabel(null),'');
 assert.match(companyPairLabel(companyPairSummary(ids,{})),/Sin historial/);
});
