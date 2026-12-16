import test from 'node:test';
import assert from 'node:assert/strict';
import {applyPreparationCareer} from '../src/preparationCareer.js';
import {readCareer,writeCareer,spendCareerXp} from '../src/career.js';
import {makeOperation} from '../src/operation.js';
const storage=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}};
test('contract attribute purchases preserve medical deficit and never stack free recovery',()=>{
 const s=storage();writeCareer(s,{Vega:{xp:100}});
 const sim=makeOperation(0,{mode:'turns'}),[a,b]=sim.state.agents;
 const wallet={mercenaryWounds:{Vega:60,Echo:15}},context={mercenaryWallet:wallet};
 applyPreparationCareer(sim,readCareer(s),context);
 assert.equal(a.hp,60);assert.equal(b.hp,100);
 const result=spendCareerXp(s,'Vega','resistance',{xp:100,spent:0,value:50});
 assert.ok(result.accepted);
 applyPreparationCareer(sim,result.career,context);
 assert.equal(a.maxHp,101);assert.equal(a.hp,61);
 assert.equal(b.hp,100);
 applyPreparationCareer(sim,result.career,context);
 assert.equal(a.hp,61);
 assert.deepEqual(wallet.mercenaryWounds,{Vega:60,Echo:15});
});
test('free operation preparation remains independent of contract medical ledger',()=>{
 const sim=makeOperation(0,{mode:'turns'});
 applyPreparationCareer(sim,{}, {mercenaryWallet:{mercenaryWounds:{Vega:60}}});
 assert.equal(sim.state.agents[0].hp,60);
 applyPreparationCareer(sim,{});
 assert.equal(sim.state.agents[0].hp,100);
});
