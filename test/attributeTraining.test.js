import test from 'node:test';
import assert from 'node:assert/strict';
import {skillsFromTotals,attributeTraining,attributeUpgradeQuote,SKILL_CAP} from '../src/skills.js';
import {readCareer,writeCareer,spendCareerXp,rankFor,applyCareer,applyMission,operativeCareer} from '../src/career.js';
const storage=()=>{const data=new Map();return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}};
test('legacy practice is preserved and spending XP does not lower military rank',()=>{
 const s=storage();writeCareer(s,{Vega:{xp:250,healing:150},Echo:{xp:75}});
 const before=readCareer(s).Vega;assert.equal(skillsFromTotals(before).medicine,60);
 assert.deepEqual(attributeTraining(before),{spent:0,bonuses:{}});
 const q=attributeUpgradeQuote(before,'medicine');assert.equal(q.cost,25);
 const out=spendCareerXp(s,'Vega','medicine',{xp:250,spent:0,value:60});
 assert.equal(out.accepted,true);const saved=readCareer(s);
 assert.equal(saved.Vega.xp,250);assert.equal(rankFor(saved.Vega.xp).name,'Especialista');
 assert.equal(skillsFromTotals(saved.Vega).medicine,61);assert.equal(attributeTraining(saved.Vega).spent,25);
 assert.equal(saved.Echo.xp,75);
 assert.equal(spendCareerXp(s,'Vega','medicine',{xp:250,spent:0,value:60}).reason,'stale');
 assert.equal(spendCareerXp(s,'Vega','unknown',{xp:250,spent:25,value:0}).accepted,false);
 const sim={state:{mode:'turns',agents:[{name:'Vega'},{name:'Echo'}]}};
 applyCareer(sim,saved);assert.equal(sim.state.agents[0].skills.medicine,61);
});
test('caps, insufficient funds, corrupted training and failed writes are safe',()=>{
 const s=storage();writeCareer(s,{Vega:{xp:14},Echo:{xp:1000,shots:9000}});
 assert.equal(attributeUpgradeQuote(readCareer(s).Vega,'medicine').reason,'funds');
 assert.equal(attributeUpgradeQuote(readCareer(s).Echo,'marksmanship').reason,'cap');
 assert.equal(skillsFromTotals(readCareer(s).Echo).marksmanship,SKILL_CAP);
 assert.deepEqual(attributeTraining({xp:100,attributeTraining:{spent:0,bonuses:{medicine:20}}}),{spent:0,bonuses:{}});
 writeCareer(s,{Vega:{xp:100}});
 assert.equal(spendCareerXp({getItem:s.getItem,setItem(){throw Error('quota')}},'Vega','resistance',{xp:100,spent:0,value:50}).reason,'storage');
 assert.equal(skillsFromTotals(readCareer(s).Vega).resistance,50);
});
test('mission settlement retains purchases and awards new historical XP',()=>{
 const s=storage();writeCareer(s,{Vega:{xp:100}});
 assert.equal(spendCareerXp(s,'Vega','resistance',{xp:100,spent:0,value:50}).accepted,true);
 const career=readCareer(s),state={mode:'turns',agents:[{name:'Vega',hp:100,record:{}}]};
 const out=applyMission(career,state,{success:true},'test');
 assert.equal(operativeCareer(out.career,'Vega').xp,140);
 assert.equal(attributeTraining(out.career.Vega).spent,15);
 assert.equal(skillsFromTotals(out.career.Vega).resistance,51);
});
