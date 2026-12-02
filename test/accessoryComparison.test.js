import test from 'node:test';
import assert from 'node:assert/strict';
import {ARMORY} from '../src/loadout.js';
import {ACCESSORIES} from '../src/accessoryCatalog.js';
import {accessorySlotStats,accessoryAssignmentPlan} from '../src/accessoryLoadout.js';
import {accessoryComparison,createAccessoryComparison} from '../src/accessoryComparison.js';
test('comparison reflects valid game assignments including removal, never changes the slot',()=>{
 const ids=[null,...ACCESSORIES.map(a=>a.id)],owned=ids.filter(Boolean);
 for(const weapon of ARMORY)for(const accessory of ids)for(const target of ids){
  const slot={weapon:weapon.id,accessory,magazine:1,reserve:2},original=JSON.stringify(slot);
  const plan=accessoryAssignmentPlan({slots:{primary:slot}},'primary',target,owned);
  const rows=accessoryComparison(slot,plan),base=accessorySlotStats(slot);
  const expected=plan.ok?['damage','range','capacity'].filter(k=>Number(base[k].toFixed(2))!==Number(plan.stats[k].toFixed(2))).map(k=>[Number(base[k].toFixed(2)),Number(plan.stats[k].toFixed(2))]):[];
  assert.deepEqual(rows.map(r=>[r.before,r.after]),expected);
  assert.equal(JSON.stringify(slot),original);
 }
});
test('blocked or empty assignments do not advertise a change',()=>{
 const doc={createElement:()=>({})},slot={weapon:'service',magazine:1,reserve:2};
 assert.equal(createAccessoryComparison(slot,{ok:false},doc),null);
 assert.deepEqual(accessoryComparison(null,{ok:true,stats:{}}),[]);
 const plan=accessoryAssignmentPlan({slots:{primary:slot}},'primary','optic',['optic']);
 assert.match(createAccessoryComparison(slot,plan,doc).textContent,/Cambio frente a tu carga actual/);
});
