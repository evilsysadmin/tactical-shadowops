import test from 'node:test';
import assert from 'node:assert/strict';
import {makeLoadout} from '../src/loadout.js';
import {finiteAccessoryPlan} from '../src/accessoryAssignmentView.js';
const agent=name=>({name,loadout:makeLoadout()});
test('one accessory cannot be allocated to two operatives or slots',()=>{
 const wallet={equipmentUnits:{weapons:{},accessories:{optic:1}}};
 const choices={Vega:{primaryAccessory:'optic'}};
 assert.equal(finiteAccessoryPlan(agent('Echo'),'primary','optic',wallet,choices).reason,'stock');
 assert.ok(finiteAccessoryPlan(agent('Echo'),'primary','optic',wallet,{}).ok);
 assert.equal(finiteAccessoryPlan(agent('Echo'),'primary','optic',wallet,{},false).reason,'sealed');
 assert.equal(finiteAccessoryPlan(agent('Echo'),'primary','suppressor',wallet,{}).reason,'not-owned');
});
test('removal releases an assignment even if its stock was lost',()=>{
 const a=agent('Vega');a.loadout.slots.primary.accessory='optic';
 const wallet={equipmentUnits:{weapons:{},accessories:{}}},choices={Vega:{primaryAccessory:'optic'}};
 const plan=finiteAccessoryPlan(a,'primary',null,wallet,choices);
 assert.ok(plan.ok);assert.equal(plan.slot.accessory,null);
 assert.equal(a.loadout.slots.primary.accessory,'optic');
 assert.equal(plan.slot.magazine+plan.slot.reserve,a.loadout.slots.primary.magazine+a.loadout.slots.primary.reserve);
});
