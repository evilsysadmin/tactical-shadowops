import test from 'node:test';
import assert from 'node:assert/strict';
import {clockFace,insideSeconds,runClock} from '../src/missionClock.js';
const state=(round,ap,stage='player')=>({mode:'turns',turn:{round,stage},agents:[{hp:100,ap,apMax:6},{hp:0,ap:0,apMax:6}]});
test('the clock starts at the door, runs with the AP and never goes back between turns',()=>{
 assert.equal(insideSeconds(state(1,6)),0);
 const line=[state(1,6),state(1,3),state(1,0),state(1,0,'enemy'),state(2,6),state(2,2),state(6,6)].map(insideSeconds);
 for(let i=1;i<line.length;i++)assert.ok(line[i]>=line[i-1],line.join(' '));
 assert.equal(clockFace(insideSeconds(state(6,6))),'1:15');
 assert.equal(insideSeconds({mode:'realtime',time:42,agents:[]}),42);assert.equal(insideSeconds(null),0);
});
test('the face reads like a clock',()=>{assert.deepEqual([0,9,75,600,3725].map(clockFace),['0:00','0:09','1:15','10:00','1:02:05']);});
test('the face runs up to the figure and jumps only when it must',()=>{
 let v=0;for(let i=0;i<200;i++){const n=runClock(v,15,50);assert.ok(n>=v&&n<=15);v=n;}assert.equal(v,15);
 assert.equal(runClock(null,40,16),40);assert.equal(runClock(20,5,16),5);assert.equal(runClock(0,10,16,true),10);assert.equal(runClock(0,300,16),300);
});
