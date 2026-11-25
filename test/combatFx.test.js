import test from 'node:test';
import assert from 'node:assert/strict';
import {makeGeometry} from '../src/geometry.js';
import {resolveShotImpact} from '../src/shotImpact.js';
import {makeCombatFx,shotFrame,drawCombatFx} from '../src/combatFx.js';
test('miss continues straight to nearest wall, not the target',()=>{
 const geo=makeGeometry(12,8,[{x:8,y:0,w:1,h:8},{x:5,y:0,w:1,h:8}]);
 assert.deepEqual(resolveShotImpact(geo,{x:2,y:3},{x:4,y:3},{range:9}),{kind:'surface',point:{x:5,y:3}});
 const hit=resolveShotImpact(geo,{x:2,y:3},{x:4,y:3},{hit:true,range:9});
 assert.deepEqual(hit,{kind:'actor',point:{x:4,y:3}});
 assert.deepEqual(resolveShotImpact(geo,{x:2,y:3},{x:4,y:3},{range:2}),{kind:'none',point:{x:4,y:3}});
});
test('diagonal miss stays collinear and stops on obstacle boundary',()=>{
 const geo=makeGeometry(12,8,[{x:5,y:0,w:.25,h:8}]),r=resolveShotImpact(geo,{x:2,y:1},{x:3,y:2},{range:8});
 assert.equal(r.kind,'surface');assert.ok(Math.abs(r.point.x-5)<1e-8);assert.ok(Math.abs(r.point.y-4)<1e-8);
});
test('shot events survive frozen simulation, deduplicate and expire in visual time',()=>{
 const q=makeCombatFx(),shot={id:1,from:{x:1,y:1},to:{x:3,y:1},impact:'actor'};
 q.capture([shot],0);q.capture([shot],.05);assert.equal(q.active(.1).length,1);
 const f=shotFrame(q.active(.1)[0],.1);assert.ok(f.impact>0);assert.equal(q.active(.5).length,0);
 q.capture([shot],.6);assert.equal(q.active(.6).length,0);
 q.reset();q.capture([shot],1);assert.equal(q.active(1).length,1);
 const g=new Proxy({}, {get:()=> (...args)=>assert.ok(args.every(Number.isFinite))});
 drawCombatFx(g,q.active(1.1),48,1.1);
});
