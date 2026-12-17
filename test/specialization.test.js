import test from 'node:test';
import assert from 'node:assert/strict';
import {baseSkills,operativeSpecialization,skillsFromTotals} from '../src/skills.js';
import {makeOperation} from '../src/operation.js';
import {applyCareer} from '../src/career.js';
import {briefingSummary} from '../src/briefingView.js';
test('specializations require a trained unique leading skill',()=>{
 assert.equal(operativeSpecialization(baseSkills()),null);
 assert.equal(operativeSpecialization({stealth:64}),null);
 assert.equal(operativeSpecialization({stealth:65,intelligence:65}),null);
 assert.equal(operativeSpecialization({stealth:NaN}),null);
 for(const [id,name] of Object.entries({resistance:'Vanguardia',marksmanship:'Tirador',stealth:'Infiltrador',medicine:'Sanitario',intelligence:'Técnico'})){
  assert.deepEqual(operativeSpecialization({...baseSkills(),[id]:65}),{id,name,level:65});
 }
 assert.equal(operativeSpecialization(skillsFromTotals({healing:300})).name,'Sanitario');
});
test('briefing displays the actual individual training specialization without changing ranks',()=>{
 const sim=makeOperation(0,{mode:'turns'});
 const career={Vega:{shots:120},Echo:{healing:300}};
 applyCareer(sim,career);
 assert.deepEqual(briefingSummary(sim,career).service,['Recluta · 100 HP · Tirador · 100 XP para Agente · Próximo perk: Recarga rápida','Recluta · 100 HP · Sanitario · 100 XP para Agente · Próximo perk: Recarga rápida']);
 const tied={Vega:{shots:120,healing:300}};
 applyCareer(sim,tied);
 assert.deepEqual(briefingSummary(sim,tied).service,['Recluta · 100 HP · 100 XP para Agente · Próximo perk: Recarga rápida','Recluta · 100 HP · 100 XP para Agente · Próximo perk: Recarga rápida']);
});

import {operativeAptitudes,attributeUpgradeQuote,skillTrainingProgress,medkitHealing,SKILL_CAP} from '../src/skills.js';
import {recruitmentContacts} from '../src/mercenaryRecruitment.js';
import {spendCareerXp,writeCareer,readCareer,applyMission,operativeCareer} from '../src/career.js';
test('all contracted identities receive equal aptitude budgets, never legacy seat occupants',()=>{
 const profiles=recruitmentContacts.map(c=>['merc-'+c.id,operativeAptitudes('merc-'+c.id)]);
 for(const [id,aptitudes] of profiles){
  assert.equal(Object.values(aptitudes).reduce((a,b)=>a+b,0),16,id);
  assert.equal(baseSkills(id).resistance,50);
  assert.equal(operativeSpecialization(baseSkills(id)),null);
 }
 assert.equal(new Set(profiles.map(([,p])=>JSON.stringify(p))).size,profiles.length);
 for(const id of ['Vega','Echo','op-vega-2','constructor','merc-unknown'])assert.deepEqual(baseSkills(id),baseSkills());
 assert.deepEqual(baseSkills({name:'Vega',serviceId:'merc-marea'}),baseSkills('merc-marea'));
});
test('aptitudes affect actual mission skills, preserve practice and share the paid training quote',()=>{
 const sim=makeOperation(0,{mode:'turns'});
 sim.state.agents[0].serviceId='merc-marea';
 const career={'merc-marea':{xp:100,healing:15}};
 applyCareer(sim,career);
 const a=sim.state.agents[0];
 assert.equal(a.skills.medicine,63);assert.equal(a.maxHp,100);assert.equal(medkitHealing(a.skills),32);
 assert.equal(sim.state.agents[1].skills.medicine,50);
 assert.equal(skillTrainingProgress({healing:16},a).medicine.next,64);
 const quote=attributeUpgradeQuote(career['merc-marea'],'medicine',a);
 assert.equal(quote.value,63);assert.equal(quote.cost,25);
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 assert.ok(writeCareer(storage,career));
 const result=spendCareerXp(storage,a,'medicine',{xp:100,spent:0,value:63});
 assert.ok(result.accepted);
 applyCareer(sim,readCareer(storage));assert.equal(a.skills.medicine,64);
 assert.equal(operativeCareer(readCareer(storage),a).healing,15);
 assert.equal(skillsFromTotals({healing:1e6},a).medicine,SKILL_CAP);
 const before=JSON.stringify(readCareer(storage));
 a.record.healing=15;sim.state.phase='lost';
 const report={success:false,clean:false};
 const gained=applyMission(readCareer(storage),sim.state,report,'Test');
 assert.equal(gained.gains[0].skills.medicine,65);
 assert.deepEqual(gained.gains[0].improved.find(row=>row.id==='medicine'),{id:'medicine',name:'Medicina',from:64,to:65});
 assert.equal(JSON.stringify(readCareer(storage)),before);
});
