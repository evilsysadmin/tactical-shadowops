import test from 'node:test';
import assert from 'node:assert/strict';
import {briefingSummary} from '../src/briefingView.js';
import {makeOperation} from '../src/operation.js';
import {makeWarehouse} from '../src/warehouse.js';
test('briefing describes actual objective and extraction metadata for both scenarios',()=>{for(const sim of [makeOperation(0,{mode:'turns'}),makeOperation(4821,{mode:'turns',extraction:'alternate',security:'reinforced'}),makeWarehouse({mode:'realtime'})]){const r=briefingSummary(sim);assert.ok(r.objective.includes(sim.operation.room));assert.ok(r.intel.includes(sim.operation.exitRoom));assert.ok(r.intel.includes(String(sim.state.guards.length)));assert.equal(!!r.optional,!!sim.state.intel);if(sim.state.intel)assert.ok(r.optional.includes(sim.state.intel.room));assert.equal(r.kits.length,2);}});
test('briefing updates only actual assigned gear and reports empty slot',()=>{const s=makeOperation(0,{mode:'turns'});assert.match(briefingSummary(s).kits[0],/Sin secundaria/);assert.ok(s.armoryEquip(0,'primary','mp5'));assert.match(briefingSummary(s).kits[0],/HK MP5 · Glock 18/);assert.match(briefingSummary(s).kits[1],/Sin secundaria/);});

test('briefing reports consumables from each actual operative loadout',()=>{const s=makeOperation(0,{mode:'turns'});assert.deepEqual(briefingSummary(s).consumables,['Botiquines: 1','Botiquines: 1']);s.state.agents[0].loadout.medkits=0;assert.deepEqual(briefingSummary(s).consumables,['Botiquines: 0','Botiquines: 1']);});
