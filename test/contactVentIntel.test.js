import test from 'node:test';
import assert from 'node:assert/strict';
import {contactNetworkSummary,trustedContactMapMarkers} from '../src/briefingView.js';
import {missionContract,recordContractOutcome} from '../src/contracts.js';
const id='silent-extraction',trusted=n=>({[id]:{attempts:n,fulfilled:n,streak:n}});
test('Sable reveals both ends of actual ventilation passages only at advanced trust',()=>{
 const state={guards:[],intel:{},security:{alarms:[{}]},vents:[{ends:[{x:2.5,y:3.5},{x:7.5,y:8.5}]},{ends:[{x:-1,y:3},{x:4,y:NaN}]},null]};
 let sim;
 for(let code=1000;code<1040;code++){const candidate={scenario:'black-envelope',operation:{code},w:20,h:20,state};if(missionContract(candidate).id===id){sim=candidate;break;}}
 assert.ok(sim);
 assert.deepEqual(trustedContactMapMarkers(sim,trusted(4)),[]);
 assert.deepEqual(trustedContactMapMarkers(sim,trusted(5)),[{x:2.5,y:3.5,label:'Conducto'},{x:7.5,y:8.5,label:'Conducto'}]);
 const lost=recordContractOutcome(trusted(5),{id,fulfilled:false}).record;
 assert.deepEqual(trustedContactMapMarkers(sim,lost),[]);
 assert.deepEqual(trustedContactMapMarkers(sim,{'standing-team':{attempts:5,fulfilled:5,streak:5}}),[]);
});
test('network dossier exposes advanced progression for all contacts without changing assignment',()=>{
 const rows=contactNetworkSummary(trusted(4),'pacifist');
 assert.equal(rows.find(c=>c.id===id).advancedProgress,'4/5');
 assert.equal(rows.find(c=>c.id===id).advancedUnlocked,false);
 const next=recordContractOutcome(trusted(4),{id,fulfilled:true}).record;
 const advanced=contactNetworkSummary(next,'pacifist');
 assert.equal(advanced.find(c=>c.id===id).advancedUnlocked,true);
 assert.equal(advanced.find(c=>c.id===id).assigned,false);
 assert.ok(advanced.filter(c=>c.id!==id).every(c=>!c.advancedUnlocked&&c.advancedProgress==='0/5'));
});
