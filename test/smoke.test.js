import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {SMOKE} from '../src/noise.js';
const toPlayer=s=>{for(let i=0;i<400&&s.state.turn.stage!=='player';i++)s.tick(.05);};
// Vega at (2.5,4.5) in the open west corridor, a guard 3 tiles east facing her.
function standoff(mode='turns'){
 const s=makeSim(MAP,{mode});s.sealDeployment();const a=s.state.agents[0],g=s.state.guards[0];
 a.x=2.5;a.y=4.5;s.state.agents[1].x=1.5;s.state.agents[1].y=1.5;g.x=5.5;g.y=4.5;g.angle=Math.PI;g.points=[[5,4]];g.route=[];
 return {s,a,g};
}
test('a smoke cloud between guard and operative breaks the sight line',()=>{
 const {s,a,g}=standoff();assert.equal(s.sees(g,a),true);
 const plan=s.previewSmoke(0,4,4.5);assert.equal(plan.ok,true);assert.equal(plan.ap,2);
 assert.equal(s.throwSmoke(0,4,4.5),true);assert.equal(a.smokes,0);assert.equal(a.ap,4);
 assert.equal(s.smokeBlocks(g,a),true);assert.equal(s.sees(g,a),false);
 assert.equal(s.previewSmoke(0,4,4.5).reason,'empty');
});
test('aimed fire through smoke is blocked',()=>{
 const {s}=standoff();s.state.smokes.push({x:4,y:4.5,r:SMOKE.radius,left:3,total:3,born:0});
 const plan=s.previewAttack(0);assert.ok(plan);assert.equal(plan.ok,false);assert.equal(plan.reason,'blocked');
});
test('the cloud clears after its rounds in turn mode',()=>{
 const {s}=standoff();s.state.smokes.push({x:15.5,y:10.5,r:SMOKE.radius,left:SMOKE.rounds,total:SMOKE.rounds,born:0});
 for(let r=0;r<SMOKE.rounds;r++){assert.equal(s.state.smokes.length,1,'round '+r);s.endTurn();toPlayer(s);}
 assert.equal(s.state.smokes.length,0);
});
test('realtime clouds last a fixed number of seconds',()=>{
 const {s}=standoff('realtime');s.state.paused=false;for(const g of s.state.guards){g.hp=0;g.mode='down';}s.state.smokes.push({x:15.5,y:10.5,r:SMOKE.radius,left:SMOKE.seconds,total:SMOKE.seconds,born:0});
 for(let t=0;t<SMOKE.seconds-1;t+=.1)s.tick(.1);assert.equal(s.state.smokes.length,1);
 for(let t=0;t<2;t+=.1)s.tick(.1);assert.equal(s.state.smokes.length,0);
});
test('out of range or blind throws are refused',()=>{
 const {s}=standoff();assert.equal(s.previewSmoke(0,2.5+SMOKE.range+1,4.5).reason,'range');
 assert.equal(s.previewSmoke(0,0.5,4.5).reason,'blocked');
});
