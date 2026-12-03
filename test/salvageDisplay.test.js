import test from 'node:test';
import assert from 'node:assert/strict';
import {salvageDisplayName,salvageDisplayLabel,salvageDefinition} from '../src/missionSalvage.js';
test('recovery display hides model while the engine retains exact item identity',()=>{
 const items=[{group:'weapons',id:'veil-4',quantity:1},{group:'weapons',id:'sidearm',quantity:2},{group:'accessories',id:'optic',quantity:1}];
 const before=JSON.stringify(items);
 assert.equal(salvageDisplayName('weapons','veil-4'),'Arma sin identificar');
 assert.equal(salvageDisplayName('weapons','invalid'),'');
 assert.equal(salvageDisplayLabel(items),'Arma sin identificar · Arma sin identificar ×2 · '+salvageDefinition('accessories','optic').name);
 assert.equal(JSON.stringify(items),before);
 assert.equal(salvageDefinition('weapons','veil-4').id,'veil-4');
});
