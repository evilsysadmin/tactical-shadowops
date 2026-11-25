import test from 'node:test';
import assert from 'node:assert/strict';
import {makeFrameClock} from '../src/frameClock.js';
import {makeOperation} from '../src/operation.js';

test('slow frames are subdivided into safe simulation steps',()=>{
 const clock=makeFrameClock(),steps=[];
 clock.reset(1000);assert.equal(clock.advance(1250,dt=>steps.push(dt)),.25);
 assert.ok(steps.every(dt=>dt>0&&dt<=.1));
 assert.ok(Math.abs(steps.reduce((a,b)=>a+b,0)-.25)<1e-9);
 assert.equal(clock.advance(9000,()=>{}),.5);
});
test('hidden tab and reset do not accumulate simulation time',()=>{
 const clock=makeFrameClock();let total=0;const tick=dt=>total+=dt;
 clock.reset(0);clock.advance(2000,tick,true);assert.equal(total,0);
 clock.reset(9000);clock.advance(9050,tick);assert.equal(total,.05);
});
test('enemy phase resolves even with low render FPS',()=>{
 const clock=makeFrameClock(),sim=makeOperation(0,{mode:'turns'});
 sim.endTurn();clock.reset(0);
 for(const now of [400,800,1200,1600])clock.advance(now,dt=>sim.tick(dt));
 assert.equal(sim.state.turn.round,2);assert.equal(sim.state.turn.stage,'player');
});
