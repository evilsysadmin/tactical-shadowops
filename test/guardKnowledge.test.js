import test from 'node:test';
import assert from 'node:assert/strict';
import {squadObservesGuard,observedGuards,publicMovePreview,routeSightRisk} from '../src/guardKnowledge.js';
test('observations require a living available squad member and clear game visibility',()=>{
 const a={x:0,y:0,hp:100},b={x:4,y:0,hp:100},g={x:5,y:0,hp:100},far={x:20,y:0,hp:100};
 const sim={state:{agents:[a,b],guards:[g,far],security:{patrolsRevealed:true}},sight:p=>p===b,smokeBlocks:()=>false};
 assert.deepEqual(observedGuards(sim),[g]);assert.equal(squadObservesGuard(sim,far),false);
 b.downed=true;assert.equal(squadObservesGuard(sim,g),false);
 b.downed=false;b.hidden=0;assert.equal(squadObservesGuard(sim,g),false);
 b.hidden=null;sim.smokeBlocks=()=>true;assert.equal(squadObservesGuard(sim,g),false);
 sim.smokeBlocks=()=>false;g.stashed=true;assert.equal(squadObservesGuard(sim,g),false);
});
test('unseen occupants do not leak exact positions via move preview',()=>{
 const guard={x:2,y:3},plan={ok:false,reason:'occupied',route:[{x:2,y:3}],obstacles:[{kind:'guard',x:2,y:3,action:'Vigilante en la ruta'}]};
 const before=JSON.stringify(plan);
 assert.deepEqual(publicMovePreview(plan,[guard],[]),{...plan,reason:'blocked',route:[],obstacles:[]});
 assert.equal(publicMovePreview(plan,[guard],[guard]),plan);
 assert.equal(JSON.stringify(plan),before);
});

test('route exposure includes an unsafe intermediate section and excludes unobserved guards',()=>{
 const mover={x:0,y:0,hp:100},known={x:2,y:1,hp:100},hidden={x:8,y:8,hp:100};
 const sim={state:{phase:'active',turn:{stage:'player'},selected:0,agents:[mover],security:{sensors:[]},guards:[known,hidden]},sees:(g,a)=>g===hidden||a.x>1&&a.x<3,sight:()=>true,smokeBlocks:()=>false,cameraPowered:()=>true};
 const risk=routeSightRisk(sim,[{x:4,y:0}],[known]);assert.equal(risk.guards,1);assert.ok(risk.segments.length);assert.ok(risk.segments.every(s=>s.to.x<3));
 assert.equal(routeSightRisk(sim,[{x:4,y:0}],[]).segments.length,0);
});
