import test from 'node:test';
import assert from 'node:assert/strict';
import {restoreDeployment,prepareStarterDeployment} from '../src/deploymentLoadout.js';
import {makeLoadout,STARTER_WEAPON,STANDARD_WEAPON,SECONDARY_WEAPON} from '../src/loadout.js';
test('fresh deployment cannot restore a sold or otherwise unowned weapon',()=>{
 const sim={state:{agents:[{name:'Vega',loadout:makeLoadout()},{name:'Echo',loadout:makeLoadout()}]}};
 prepareStarterDeployment(sim);
 restoreDeployment(sim,{Vega:{primary:'mp5',secondary:'p226'},Echo:{primary:'p90'}},['kyonshang','mp5']);
 assert.equal(sim.state.agents[0].loadout.slots.primary.weapon,'mp5');
 assert.equal(sim.state.agents[0].loadout.slots.secondary.weapon,'kyonshang');
 assert.equal(sim.state.agents[1].loadout.slots.primary.weapon,'kyonshang');
});

test('new deployments start with a weaker fictional pistol without altering legacy profiles',()=>{
 const sim={state:{agents:[{name:'Vega',loadout:makeLoadout()},{name:'Echo',loadout:makeLoadout()}]}};
 prepareStarterDeployment(sim);
 for(const a of sim.state.agents){assert.equal(a.loadout.weapon,STARTER_WEAPON.id);assert.equal(a.loadout.magazine,STARTER_WEAPON.capacity);assert.equal(a.loadout.reserve,STARTER_WEAPON.initialReserve);assert.equal(a.loadout.slots.secondary.weapon,null);}
 assert.ok(STARTER_WEAPON.damage<STANDARD_WEAPON.damage&&STARTER_WEAPON.damage<SECONDARY_WEAPON.damage);
 assert.ok(STARTER_WEAPON.range<STANDARD_WEAPON.range);assert.deepEqual(STARTER_WEAPON.modes,['single']);assert.equal(makeLoadout().weapon,'service');
});

test('new squad starter allocation is exactly two game magazine equivalents per operative',()=>{
 const sim={state:{agents:['Vega','Echo'].map(name=>({name,loadout:makeLoadout()}))}};
 prepareStarterDeployment(sim);
 for(const a of sim.state.agents){assert.equal(a.loadout.magazine,STARTER_WEAPON.capacity);assert.equal(a.loadout.reserve,STARTER_WEAPON.capacity);assert.equal(a.loadout.slots.secondary.weapon,null);}
});
