import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {steelOf} from '../src/rivalSteel.js';

test('new street crews gain two melee flankers without altering other scenarios or old saves',()=>{
 const options={mode:'turns',encounterTier:'street',encounterSeed:23};
 const old=makeSim(MAP,options),next=makeSim(MAP,{...options,extraMelee:true});
 assert.equal(next.state.extraMeleeCount,2);assert.equal(next.state.guards.length,old.state.guards.length+2);
 assert.ok(next.state.guards.slice(-2).every(g=>steelOf(g)&&g.inventory.rounds===0));
 assert.ok(new Set(next.state.guards.map(g=>g.x+','+g.y)).size===next.state.guards.length);
 assert.equal(makeSim(MAP,{...options,encounterTier:'odd',extraMelee:true}).state.extraMeleeCount,undefined);
 assert.equal(makeSim(MAP,{...options,encounterTier:'professional',extraMelee:true}).state.extraMeleeCount,undefined);
 assert.ok(makeSim(MAP,options).restore(old.snapshot()));
 assert.ok(makeSim(MAP,{...options,encounterSeed:24,extraMelee:true}).restore(next.snapshot()));
});
