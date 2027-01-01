import test from 'node:test';
import assert from 'node:assert/strict';
import {varyLevel} from '../src/deploymentVariant.js';
import {BLACK_ENVELOPE} from '../src/levels.js';
test('seed 0 is the identity: the canonical map is untouched',()=>{
 assert.equal(varyLevel(BLACK_ENVELOPE,0),BLACK_ENVELOPE);
 assert.equal(varyLevel(BLACK_ENVELOPE,undefined),BLACK_ENVELOPE);
});
test('a run seed varies the lived-in detail but never the canonical structure',()=>{
 const a=varyLevel(BLACK_ENVELOPE,7),b=varyLevel(BLACK_ENVELOPE,8);
 assert.equal(a.grid,BLACK_ENVELOPE.grid);
 assert.equal(a.objective,BLACK_ENVELOPE.objective);
 assert.equal(a.exit,BLACK_ENVELOPE.exit);
 assert.equal(a.objectiveRoom,BLACK_ENVELOPE.objectiveRoom);
 assert.equal(a.exitRoom,BLACK_ENVELOPE.exitRoom);
 assert.equal(a.security,BLACK_ENVELOPE.security);
 assert.equal(a.furniture,BLACK_ENVELOPE.furniture);
 // patrol start tiles stay put so spawns and recon remain truthful
 a.patrols.forEach((loop,i)=>assert.deepEqual(loop[0],BLACK_ENVELOPE.patrols[i][0]));
 // determinism: same seed, same variant
 assert.deepEqual(varyLevel(BLACK_ENVELOPE,7),a);
 // different seeds read differently somewhere
 assert.notDeepEqual(a,b);
});
test('variation is bounded: lights stay positive and details are a subset',()=>{
 const v=varyLevel(BLACK_ENVELOPE,42);
 for(const l of v.lights){assert.ok(l.strength>0&&l.radius>0);}
 const base=new Set(BLACK_ENVELOPE.interior.details.map(d=>JSON.stringify(d)));
 for(const d of v.interior.details)assert.ok(base.has(JSON.stringify(d)));
});
