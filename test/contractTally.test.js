import test from 'node:test';
import assert from 'node:assert/strict';
import {contractTally,extraDemands} from '../src/mercenaryContractRequirements.js';
import {statusSegments} from '../src/hud.js';
test('what the client wants on top is in the briefing and counted in the field',()=>{
 assert.equal(extraDemands(null),'');assert.equal(extraDemands({id:'x'}),'');assert.equal(extraDemands({requiresNeutralized:3}),'Para cobrar: dejar fuera de combate a 3 rivales.');
 const state={neutralized:1,guards:[{dead:true},{}],headshots:0};
 assert.equal(contractTally({requiresNeutralized:3},state),'Tumbados 1/3');assert.equal(contractTally({requiresNoDead:true},state),'Ha muerto alguien');assert.equal(contractTally({requiresUntouched:true},{neutralized:0,guards:[]}),'');assert.equal(contractTally(null,state),'');
 const row=statusSegments({message:'m',phase:'p',seconds:1,state:{agents:[]},demands:'Tumbados 1/3'});assert.deepEqual(row[2],['demands','Tumbados 1/3']);assert.ok(!statusSegments({message:'m',phase:'p',seconds:1,state:{agents:[]}}).some(([k])=>k==='demands'));
});
