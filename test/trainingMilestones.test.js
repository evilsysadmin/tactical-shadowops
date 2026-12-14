import test from 'node:test';
import assert from 'node:assert/strict';
import {trainingMilestones,trainingMilestoneLabel,renderTrainingMilestones} from '../src/trainingMilestones.js';
test('uses committed partial progress, compares proportions and preserves ties',()=>{
 assert.deepEqual(trainingMilestones({}),[]);
 assert.equal(trainingMilestoneLabel({shots:6000}),'');
 const rows=trainingMilestones({shots:3,healing:7,doors:1,takedowns:1,damageTaken:10});
 assert.deepEqual(rows.map(r=>r.id),['resistance','marksmanship']);
 assert.deepEqual(rows.map(r=>r.next),[51,51]);
 assert.equal(trainingMilestones({shots:11,healing:14})[0].id,'medicine');
 assert.equal(trainingMilestones({shots:-1,healing:NaN}).length,0);
});
test('view remains stable and hides when no partial progress exists',()=>{
 const children=[],stats={ownerDocument:{createElement:()=>({textContent:''})},append(...nodes){children.push(...nodes)}};
 renderTrainingMilestones(stats,{});assert.equal(children.length,2);assert.equal(children[1].hidden,true);
 renderTrainingMilestones(stats,{doors:2});assert.equal(children[1].hidden,false);assert.match(children[1].textContent,/Inteligencia 2\/3/);
 renderTrainingMilestones(stats,{doors:3});assert.equal(children[1].hidden,true);assert.equal(children.length,2);
});
