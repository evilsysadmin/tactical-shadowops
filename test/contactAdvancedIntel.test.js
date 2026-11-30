import test from 'node:test';
import assert from 'node:assert/strict';
import {contractAdvancedIntel,recordContractOutcome,contractRecordLabel,missionContract} from '../src/contracts.js';
import {trustedContactIntel,trustedContactMapMarkers} from '../src/briefingView.js';
const trusted=(id,n)=>({[id]:{attempts:n,fulfilled:n,streak:n}});
test('advanced reconnaissance requires five consecutive successes and expires on a failed contract',()=>{
 const id='discreet-intel';let r=trusted(id,4);
 assert.deepEqual(contractAdvancedIntel(r,id),{streak:4,required:5,unlocked:false});
 r=recordContractOutcome(r,{id,fulfilled:true}).record;
 assert.equal(contractAdvancedIntel(r,id).unlocked,true);
 assert.match(contractRecordLabel(r,id),/Intel ampliada disponible/);
 r=recordContractOutcome(r,{id,fulfilled:false}).record;
 assert.equal(contractAdvancedIntel(r,id).unlocked,false);
 assert.equal(contractAdvancedIntel(trusted(id,5),'pacifist').unlocked,false);
 assert.equal(contractAdvancedIntel({},'__proto__'),null);
});
test('advanced intelligence reveals only the assigned handler additional real devices',()=>{
 const state={guards:[{}],vents:[{},{}],intel:{},security:{locks:[],sensors:[],terminals:[{x:2,y:3}],alarms:[{x:4,y:5}],breakers:[{x:6,y:7}],computers:[{x:8,y:9}]}};
 const cases=[['silent-extraction','Conductos 2',null],['standing-team','Cuadros eléctricos 1','Cuadro eléctrico'],['discreet-intel','Ordenadores 1','Ordenador'],['pacifist','Terminales 1','Terminal']];
 for(const [id,fact,label] of cases){
  assert.ok(!trustedContactIntel(state,trusted(id,4),id).includes(fact));
  assert.ok(trustedContactIntel(state,trusted(id,5),id).includes(fact));
  let sim;for(let code=1000;code<1040;code++){const candidate={scenario:'black-envelope',operation:{code},w:20,h:20,state};if(missionContract(candidate).id===id){sim=candidate;break;}}
  assert.ok(sim);
  const old=trustedContactMapMarkers(sim,trusted(id,4)),next=trustedContactMapMarkers(sim,trusted(id,5));
  if(label){assert.ok(!old.some(p=>p.label===label));assert.ok(next.some(p=>p.label===label));}
  else assert.deepEqual(next,old);
 }
});
