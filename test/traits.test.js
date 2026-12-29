import test from 'node:test';
import assert from 'node:assert/strict';
import {TRAITS,validTraitChoice} from '../src/traits.js';
import {CAREER_KEY,operativeCareer,readCareer,startWithTraits,applyMission,applyCareer,emptyCareer} from '../src/career.js';
import {TRAINABLE_ATTRIBUTES,attributeUpgradeQuote,detectionFactor,maxHealth,skillsFromTotals,takedownNoiseFactor} from '../src/skills.js';
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};},pair={Vega:'lynx',Echo:'tough'};
test('there is no good side without its bad one',()=>{
 for(const t of TRAITS){const v=Object.values(t.change);assert.ok(v.some(n=>n>0)&&v.some(n=>n<0),t.id);assert.ok(t.pro&&t.con&&t.story,t.id);assert.ok(Object.keys(t.change).every(k=>TRAINABLE_ATTRIBUTES.some(a=>a.id===k)),t.id);
  // The bench and the talking are done by whoever is best, so being bad at them would cost nothing.
  assert.ok(Object.entries(t.change).some(([k,n])=>n<0&&!['gunsmith','talk','smuggle'].includes(k)),t.id);}
 assert.equal(new Set(TRAITS.map(t=>t.id)).size,TRAITS.length);
});
test('two people, two different pasts, and only before the first job',()=>{
 assert.equal(validTraitChoice(pair),true);for(const bad of [null,{Vega:'lynx'},{Vega:'lynx',Echo:'lynx'},{Vega:'lynx',Echo:'nada'}])assert.equal(validTraitChoice(bad),false);
 const s=memory();assert.equal(startWithTraits(s,{Vega:'x',Echo:'y'}).accepted,false);assert.equal(startWithTraits(s,pair).accepted,true);assert.equal(readCareer(s).Vega.trait,'lynx');assert.equal(startWithTraits(s,{Vega:'cool',Echo:'mule'}).accepted,false,'said once');
 const old=memory();old.setItem(CAREER_KEY,JSON.stringify({version:1,operatives:{Vega:{...emptyCareer(),missions:3}}}));assert.equal(startWithTraits(old,pair).accepted,false);
});
test('the past moves the aptitudes, up and down, and stays through the service',()=>{
 const s=memory();startWithTraits(s,pair);const career=readCareer(s),sim={state:{mode:'turns',agents:[{name:'Vega',serviceId:'Vega'},{name:'Echo',serviceId:'Echo'}]}};applyCareer(sim,career);
 const [vega,echo]=sim.state.agents;assert.equal(vega.skills.marksmanship,62);assert.equal(vega.melee,38);assert.equal(echo.maxHp,115);assert.equal(echo.speed,40);
 assert.equal(attributeUpgradeQuote(career.Vega,'marksmanship','Vega').value,62);
 const plain=skillsFromTotals(emptyCareer(),'Vega'),loud=skillsFromTotals({...emptyCareer(),trait:'brute'},'Vega');assert.ok(detectionFactor(loud)>detectionFactor(plain)&&takedownNoiseFactor(loud)>takedownNoiseFactor(plain));assert.equal(maxHealth(skillsFromTotals({...emptyCareer(),trait:'cool'},'Vega')),86);
 assert.equal(operativeCareer({Vega:{...career.Vega,trait:'hacked'}},'Vega').trait,undefined);
 const after=applyMission(career,{...sim.state,agents:sim.state.agents.map(a=>({...a,hp:100,record:{}}))},{success:false},'x').career;assert.equal(after.Vega.trait,'lynx');
});
