import test from 'node:test';
import assert from 'node:assert/strict';
import {applyMission,emptyCareer,operativeCareer} from '../src/career.js';
import {missionReportTitle} from '../src/report.js';
import {skillsFromTotals,meleeFromCareer} from '../src/skills.js';
const job=(xp,record,rank)=>{const career={Vega:{...emptyCareer(),xp,missions:9,shots:60,neutralizations:20,takedowns:4,doors:30}};
 const state={mode:'turns',agents:[{name:'Vega',serviceId:'Vega',hp:100,record}],guards:[{rank},{rank}]};return {career,...applyMission(career,state,{success:true,clean:false},'X')};};
test('taking people down by hand trains hands and stealth, never aim',()=>{
 const {career:after,gains}=job(0,{neutralizations:6,takedowns:6},'veteran');
 const g=gains[0];assert.ok(g.xp>0);assert.ok(!g.improved.some(s=>s.id==='marksmanship'),JSON.stringify(g.improved));assert.ok(g.improved.some(s=>s.id==='stealth'));assert.equal(after.Vega.takedowns,10);
 assert.ok(job(0,{shots:3,neutralizations:3,takedowns:0},'veteran').gains[0].improved.some(s=>s.id==='marksmanship'));
});
test('a job too easy for experience is no practice either, though it stays on the record',()=>{
 const {gains,career}=job(660,{shots:12,neutralizations:6,takedowns:3,doors:9,healing:30,damageTaken:40},'rookie');assert.equal(gains[0].xp,0);assert.deepEqual(gains[0].improved,[]);
 assert.equal(career.Vega.shots,72);assert.equal(career.Vega.doors,39);
 const kept=operativeCareer(JSON.parse(JSON.stringify(career)),{serviceId:'Vega',name:'Vega'});assert.deepEqual(kept.untaught,career.Vega.untaught,'survives saving');
});
test('nobody loses what they had learned before',()=>{
 const old={...emptyCareer(),shots:60,neutralizations:20,takedowns:9};assert.equal(skillsFromTotals(old,'Vega').marksmanship,50+20);assert.equal(meleeFromCareer(old,'Vega'),53);
 assert.equal(operativeCareer({Vega:{...old,untaught:{shots:9999,xp:4,doors:-1}}},{serviceId:'Vega',name:'Vega'}).untaught.shots,60);
});
test('the headline does not talk of noise when nobody fired',()=>{
 const seen={success:true,clean:false,outcome:'success'};assert.equal(missionReportTitle({...seen,shots:0}),'Hecho, pero os vieron');assert.equal(missionReportTitle({...seen,shots:4}),'Hecho, con ruido');
});
