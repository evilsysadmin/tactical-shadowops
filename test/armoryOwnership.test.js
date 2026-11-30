import test from 'node:test';
import assert from 'node:assert/strict';
import {restoreDeployment} from '../src/deploymentLoadout.js';
import {makeLoadout} from '../src/loadout.js';
test('fresh deployment cannot restore a sold or otherwise unowned weapon',()=>{
 const sim={state:{agents:[{name:'Vega',loadout:makeLoadout()},{name:'Echo',loadout:makeLoadout()}]}};
 restoreDeployment(sim,{Vega:{primary:'mp5',secondary:'p226'},Echo:{primary:'p90'}},['service','sidearm','mp5']);
 assert.equal(sim.state.agents[0].loadout.slots.primary.weapon,'mp5');
 assert.equal(sim.state.agents[0].loadout.slots.secondary.weapon,'service');
 assert.equal(sim.state.agents[1].loadout.slots.primary.weapon,'service');
});
