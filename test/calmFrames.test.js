import test from 'node:test';
import assert from 'node:assert/strict';
import {makePacer,paceGame,FULL_FPS,CALM_FPS,WEATHER_FPS,AWAKE_MS} from '../src/calmFrames.js';
const second=(pacer,mood,hz=60,from=0)=>{let frames=0,ms=0;for(let i=0;i<hz;i++){const d=pacer.step(from+i*1000/hz,1000/hz,mood);if(d!==null){frames++;ms+=d;}}return {frames,ms};};
test('a still field is painted less often and loses no time',()=>{
 const calm=second(makePacer(),{calm:true});
 assert.ok(calm.frames<=CALM_FPS+6&&calm.frames>=15,String(calm.frames));assert.ok(calm.ms>940,'skipped time is handed to the next frame: '+calm.ms);
 const rain=second(makePacer(),{calm:true,weather:true});assert.equal(rain.frames,WEATHER_FPS);
});
test('anything happening runs at full speed, and never above it',()=>{
 assert.equal(second(makePacer(),{calm:false}).frames,FULL_FPS);
 assert.ok(second(makePacer(),{calm:false},144).frames<=75);
});
test('input wakes a still field for a moment',()=>{
 const p=makePacer();second(p,{calm:true});p.wake(1000);assert.ok(second(p,{calm:true},60,1000).frames>50);assert.ok(second(p,{calm:true},60,1000+AWAKE_MS+1000).frames<=CALM_FPS+6);
});
test('the game keeps its own step and gets the summed time',()=>{
 const got=[],game={step(t,d){got.push([this===game,t,d]);}};paceGame(game,makePacer(),()=>({calm:true}));
 for(let i=0;i<4;i++)game.step(i*16,16);assert.deepEqual(got,[[true,0,16],[true,48,48]]);
});
