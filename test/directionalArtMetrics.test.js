import test from 'node:test';
import assert from 'node:assert/strict';
import {createDirectionalArtMetrics,directionalArtMetrics,DIRECTIONAL_ART_BUDGET} from '../src/directionalArtMetrics.js';
test('metrics use actual registered dimensions, distinguish pending and failures, and count each key once',()=>{
 const m=createDirectionalArtMetrics(),events=[];
 const unsubscribe=m.subscribe(s=>events.push(s));
 assert.equal(m.snapshot().budgetBytes,80*1024*1024);
 m.request('walk-a','walk');m.request('idle-a','idle');m.request('aim-a','aim');
 m.request('walk-a','walk');
 assert.equal(m.snapshot().pending,3);
 m.loaded('walk-a',512,1024);m.loaded('walk-a',1024,2048);
 m.loaded('idle-a',256,128);m.failed('aim-a','timeout');
 const stats=m.snapshot();
 assert.equal(stats.requested,3);assert.equal(stats.pending,0);assert.equal(stats.loaded,2);assert.equal(stats.failed,1);
 assert.equal(stats.rgbaBytes,512*1024*4+256*128*4);
 assert.equal(stats.byKind.walk.rgbaBytes,512*1024*4);assert.equal(stats.failures.timeout,1);
 assert.equal(events.length,7);
 unsubscribe();m.request('aim-b','aim');assert.equal(events.length,7);
});
test('soft budget is exceeded only by successful registration, without rejecting loads',()=>{
 const m=createDirectionalArtMetrics(1024);
 m.request('a','walk');m.loaded('a',16,16);
 assert.equal(m.snapshot().overBudget,false);
 m.request('b','aim');assert.equal(m.snapshot().overBudget,false);
 m.loaded('b',16,16);assert.equal(m.snapshot().overBudget,true);
 assert.equal(m.snapshot().loaded,2);
});
test('scene metrics are independent and snapshots cannot mutate stored counters',()=>{
 const a={},b={},m=directionalArtMetrics(a);
 assert.equal(m,directionalArtMetrics(a));
 m.request('a','idle');m.failed('a','dimensions');
 const s=m.snapshot();s.byKind.idle.failed=999;s.failures.dimensions=999;
 assert.equal(m.snapshot().byKind.idle.failed,1);
 assert.equal(m.snapshot().failures.dimensions,1);
 assert.equal(directionalArtMetrics(b).snapshot().requested,0);
 assert.equal(directionalArtMetrics(b).snapshot().budgetBytes,DIRECTIONAL_ART_BUDGET);
});

test('ready latency is measured independently for overlapping loads and failures',()=>{
 let time=0;const m=createDirectionalArtMetrics(DIRECTIONAL_ART_BUDGET,()=>time);
 m.request('walk-a','walk');time=10;m.request('idle-a','idle');
 time=20;m.request('walk-a','walk');m.request('aim-a','aim');
 assert.equal(m.snapshot().timing.ready.samples,0);
 time=40;m.loaded('idle-a',256,128);
 time=90;m.loaded('walk-a',512,1024);
 time=100;m.failed('aim-a','timeout');
 time=200;m.loaded('walk-a',1024,2048);
 const s=m.snapshot();
 assert.deepEqual(s.timing.ready,{samples:2,meanMs:60,p95Ms:90,maxMs:90,slowestKey:'walk-a'});
 assert.deepEqual(s.timing.failed,{samples:1,meanMs:80,p95Ms:80,maxMs:80,slowestKey:'aim-a'});
 assert.equal(s.timingByKind.idle.ready.meanMs,30);
 assert.equal(s.timingByKind.aim.ready.samples,0);
 assert.equal(s.timingByKind.aim.failed.maxMs,80);
 assert.equal(s.rgbaBytes,512*1024*4+256*128*4);
});
test('bad clock readings do not contaminate duration summaries or registration counts',()=>{
 let time=50;const m=createDirectionalArtMetrics(DIRECTIONAL_ART_BUDGET,()=>time);
 m.request('a','walk');time=10;m.loaded('a',16,16);
 time=NaN;m.request('b','idle');time=100;m.failed('b','network');
 m.request('c','aim');m.loaded('c',16,16);
 const s=m.snapshot();
 assert.equal(s.loaded,2);assert.equal(s.failed,1);
 assert.deepEqual(s.timing.ready,{samples:1,meanMs:0,p95Ms:0,maxMs:0,slowestKey:'c'});
 assert.equal(s.timing.failed.samples,0);assert.equal(s.timing.failed.meanMs,null);
});
