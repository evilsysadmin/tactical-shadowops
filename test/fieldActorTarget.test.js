import test from 'node:test';
import assert from 'node:assert/strict';
import {fieldActorTarget} from '../src/fieldActorTarget.js';
test('overlapping game hitboxes target the nearest visible actor consistently',()=>{
 const ally={x:1,y:1,hp:100},guard={x:1.3,y:1,hp:100};
 const sim={state:{agents:[ally],guards:[guard]},sight:()=>true,smokeBlocks:()=>false};
 assert.equal(fieldActorTarget(sim,1.3,1).kind,'enemy');
 assert.equal(fieldActorTarget(sim,1,1).kind,'ally');
 assert.equal(fieldActorTarget(sim,2,2),null);
 sim.sight=()=>false;assert.equal(fieldActorTarget(sim,1.3,1).kind,'ally');
});
