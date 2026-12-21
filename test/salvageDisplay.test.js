import test from 'node:test';
import assert from 'node:assert/strict';
import {salvageDisplayName,salvageDisplayLabel,salvageDefinition} from '../src/missionSalvage.js';
test('recovery display shows authored markings without technical data',()=>{
 const items=[{group:'weapons',id:'veil-4',quantity:1},{group:'weapons',id:'sidearm',quantity:2},{group:'accessories',id:'optic',quantity:1}];
 const before=JSON.stringify(items);
 assert.equal(salvageDisplayName('weapons','veil-4'),'H&K MP5K · Sin analizar');
 assert.equal(salvageDisplayName('weapons','invalid'),'');
 assert.equal(salvageDisplayLabel(items),'H&K MP5K · Sin analizar · Beretta 92 · Sin analizar ×2 · '+salvageDefinition('accessories','optic').name);
 assert.equal(JSON.stringify(items),before);
 assert.equal(salvageDefinition('weapons','veil-4').id,'veil-4');
});
