import test from 'node:test';
import assert from 'node:assert/strict';
import {salvageResalePreview} from '../src/salvageValuation.js';
import {accessoryResalePrice} from '../src/accessoryCatalog.js';
import {collectedSalvageRows} from '../src/missionSalvage.js';

test('only public accessory values are counted; weapons remain pending regardless of markings',()=>{
 const rows=[{group:'accessories',artId:'optic',quantity:2},{group:'weapons',artId:'sidearm',quantity:1},{group:'weapons',artId:null,quantity:2}];
 const before=JSON.stringify(rows);
 assert.deepEqual(salvageResalePreview(rows),{credits:2*accessoryResalePrice('optic'),knownUnits:2,pendingUnits:3});
 assert.equal(JSON.stringify(rows),before);
 assert.deepEqual(salvageResalePreview([]),{credits:0,knownUnits:0,pendingUnits:0});
 assert.deepEqual(salvageResalePreview([{group:'weapons',artId:null,quantity:1}]),{credits:0,knownUnits:0,pendingUnits:1});
});
test('objective recovery uses real catalogue price without granting credits',()=>{
 const state={objectiveSalvageRecovered:true,guards:[]};
 const before=JSON.stringify(state);
 assert.deepEqual(salvageResalePreview(collectedSalvageRows(state)),{credits:accessoryResalePrice('optic'),knownUnits:1,pendingUnits:0});
 assert.equal(JSON.stringify(state),before);
});
test('invalid rows and arithmetic overflow cannot generate estimates',()=>{
 for(const rows of [null,[null],[{group:'unknown',quantity:1}],[{group:'accessories',artId:'missing',quantity:1}],[{group:'accessories',artId:'optic',quantity:Number.MAX_SAFE_INTEGER}],[{group:'weapons',quantity:0}]])assert.equal(salvageResalePreview(rows),null);
});
