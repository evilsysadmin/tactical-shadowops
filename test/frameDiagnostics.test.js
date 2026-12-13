import test from 'node:test';
import assert from 'node:assert/strict';
import {makeFrameDiagnostics} from '../src/frameDiagnostics.js';
test('cadence and synchronous update cost are separate, with one-second publishing',()=>{
 const m=makeFrameDiagnostics();
 for(let i=0;i<50;i++)assert.equal(m.sample(i*20,4),null);
 const v=m.sample(1000,4);
 assert.equal(v.state,'active');assert.equal(v.samples,50);assert.equal(v.fps,50);
 assert.deepEqual(v.interval,{meanMs:20,p95Ms:20,maxMs:20});
 assert.deepEqual(v.update,{meanMs:4,p95Ms:4,maxMs:4});
 assert.equal(v.slowFrames,0);assert.equal(m.sample(1020,4),null);
});
test('unclamped stalls remain visible and the rolling window is bounded',()=>{
 const m=makeFrameDiagnostics();let v;
 for(let i=0;i<=300;i++)v=m.sample(i*20,5)??v;
 assert.equal(v.samples,240);
 v=m.sample(6200,60);assert.equal(v,null);
 for(let i=1;i<=40;i++)v=m.sample(6200+i*20,5)??v;
 assert.equal(v.samples,240);assert.equal(v.interval.maxMs,200);
 assert.equal(v.severeFrames,1);assert.equal(v.slowFrames,1);assert.equal(v.update.maxMs,60);
});
test('inactive state clears samples and never counts hidden or briefing time as a stall',()=>{
 const m=makeFrameDiagnostics();
 m.sample(0,5);m.sample(20,5);
 assert.equal(m.sample(40,5,false).state,'inactive');
 assert.equal(m.sample(10000,5,false),null);
 assert.equal(m.suspend(),null);
 m.sample(20000,3);
 for(let i=1;i<50;i++)m.sample(20000+i*20,3);
 const v=m.sample(21000,3);
 assert.equal(v.samples,50);assert.equal(v.interval.maxMs,20);
 assert.equal(v.update.maxMs,3);
});
test('invalid samples and non-monotonic timestamps do not corrupt diagnostics',()=>{
 const m=makeFrameDiagnostics();
 assert.equal(m.sample(NaN,4),null);assert.equal(m.sample(0,-1),null);
 m.sample(0,5);m.sample(0,100);m.sample(-1,100);m.sample(20,Infinity);
 const v=m.sample(1000,5);
 assert.equal(v.samples,1);assert.equal(v.interval.maxMs,1000);assert.equal(v.update.maxMs,5);
});
