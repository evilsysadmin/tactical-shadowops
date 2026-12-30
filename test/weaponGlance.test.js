import test from 'node:test';
import assert from 'node:assert/strict';
import {glanceRows} from '../src/weaponGlance.js';
const raven={serial:1,model:'kyonshang',condition:66,identified:true},glock={serial:2,model:'glock17',condition:100,identified:true};
test('the look at a gun compares it with the one in hand',()=>{
 const seen=glanceRows(glock,raven),damage=seen.rows.find(r=>r.id==='damage');assert.equal(damage.better,true);assert.equal(seen.state,'Impecable · 100 %');
 assert.equal(glanceRows(raven,glock).rows.find(r=>r.id==='damage').better,false);assert.equal(glanceRows(glock).rows.some(r=>r.by),false);
});
test('an unanalysed gun keeps its damage, state and parts to itself',()=>{
 const seen=glanceRows({serial:3,model:'tt33',condition:41,identified:false,traits:['heavy-trigger']},raven);
 assert.equal(seen.rows.find(r=>r.id==='damage').text,'?');assert.equal(seen.state,'Sin analizar');assert.deepEqual(seen.parts,[]);assert.doesNotMatch(JSON.stringify(seen),/41/);
});
