import test from 'node:test';
import assert from 'node:assert/strict';
import {ballisticDelay,missionBallisticRows,settleBallisticEvidence,normalizeBallisticEvidence} from '../src/ballisticEvidence.js';
test('casework distinguishes two identical guns and a field-recovered weapon',()=>{
 const run=4,city='Barcelona',binding={assignments:{Vega:{primary:11},Echo:{primary:12}}},items=[{serial:11,model:'mp5'},{serial:12,model:'mp5'},{serial:13,model:'mp5',salvageRun:run,appearanceSeed:2**32+7}];
 const report={equipmentUse:{Vega:{primary:6},Echo:{primary:3}},casingEvidence:[{agent:'Vega',slot:'primary',fired:6,left:1},{agent:'Echo',slot:'primary',fired:3,left:0},{agent:'Vega',slot:'primary',loot:true,model:'mp5',appearanceSeed:2**32+7,fired:4,left:4}]};
 const {rows,legacy}=missionBallisticRows(report,binding,items,city,run);assert.deepEqual(legacy,[]);assert.deepEqual(rows.map(r=>[r.serial,r.left,r.matchAt]),[[11,1,7],[13,4,5]]);assert.ok(!rows.some(r=>r.serial===12));
 assert.ok(ballisticDelay(6,1)>ballisticDelay(6,6));assert.equal(ballisticDelay(6,0),null);assert.deepEqual(normalizeBallisticEvidence([...rows,{...rows[0],left:7}],run),rows);
 const owned=new Set([11,12,13]);assert.deepEqual(settleBallisticEvidence(rows,[],5,owned).matched,[13]);assert.deepEqual(settleBallisticEvidence(rows,[],6,owned).matched,[]);assert.deepEqual(settleBallisticEvidence(rows,[],7,owned).matched,[11]);
});
test('what stays on the floor is told in plain words',async()=>{
 const {casingNote}=await import('../src/ballisticEvidence.js'),name=r=>'P #'+r.serial;
 assert.equal(casingNote([],1,name),'');
 assert.equal(casingNote([{serial:1,left:8,matchAt:1},{serial:2,left:7,matchAt:1}],1,name),'Se quedaron allí 15 casquillos. La policía ya tiene la huella de P #1 y P #2.');
 assert.equal(casingNote([{serial:1,left:1,matchAt:3}],1,name),'Se quedó allí un casquillo. Con P #1 tardarán más.');
});
