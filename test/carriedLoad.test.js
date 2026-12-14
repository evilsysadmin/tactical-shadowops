import test from 'node:test';
import assert from 'node:assert/strict';
import {carryCapacity,carriedLoad,pickupLoad} from '../src/carriedLoad.js';
import {makeLoadout} from '../src/loadout.js';
import {readCareer,writeCareer,spendCareerXp,applyCareer} from '../src/career.js';
import {strengthFromCareer} from '../src/skills.js';
test('strength uses the same durable XP budget without changing lifetime XP',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 assert.ok(writeCareer(storage,{Vega:{xp:100}}));
 for(let i=0;i<5;i++)assert.equal(spendCareerXp(storage,'Vega','strength',{xp:100,spent:i*15,value:50+i}).accepted,true);
 const career=readCareer(storage);assert.equal(career.Vega.xp,100);assert.equal(strengthFromCareer(career.Vega),55);
 const agent={name:'Vega',loadout:makeLoadout()},sim={state:{mode:'turns',agents:[agent]}};
 applyCareer(sim,career);assert.equal(agent.strength,55);assert.equal(carriedLoad(agent).capacity,carryCapacity(50)+1);
});
test('equipping recovered objects does not double count them and original kit remains carried',()=>{
 const agent={name:'Vega',loadout:makeLoadout()},loot=[{group:'weapons',id:'sidearm',quantity:1},{group:'accessories',id:'optic',quantity:1}];
 const before=carriedLoad(agent,loot),original=agent.loadout.slots.primary;
 agent.loadout.slots.primary={weapon:'sidearm',lootWeapon:{guard:0,id:'sidearm',original},accessory:'optic',lootAccessory:{guard:1,id:'optic'}};
 assert.deepEqual(carriedLoad(agent,loot),before);
 assert.equal(carriedLoad(agent,[{group:'weapons',id:'sidearm',quantity:100}]).overloaded,true);
});


test('a carried jammer consumes one inventory point and frees it when used',()=>{
 const a={loadout:makeLoadout(),jammers:0};const before=carriedLoad(a).total;
 assert.equal(pickupLoad(a,[],[],false,true).added,1);
 a.jammers=1;assert.equal(carriedLoad(a).total,before+1);
 a.jammers=0;assert.equal(carriedLoad(a).total,before);
});
