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
