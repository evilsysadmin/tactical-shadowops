import test from 'node:test';
import assert from 'node:assert/strict';
import {noiseVisual} from './noiseVisual.js';

test('gunfire keeps a subtle perimeter and a stronger origin without filling the board',()=>{
 for(const kind of ['shot','hostile']){
  const cue=noiseVisual(kind,.25);
  assert.equal(cue.fill,0);
  assert.equal(cue.width,1);
  assert.ok(cue.origin>cue.outline);
  assert.ok(cue.outline<noiseVisual('lure',.25).outline);
 }
});
test('deliberate distractions retain a clearer radius than passive footsteps',()=>{
 const lure=noiseVisual('lure',.25),step=noiseVisual('step',.25);
 assert.ok(lure.outline>step.outline);
 assert.ok(lure.fill>0);
 assert.equal(step.fill,0);
});
test('all cues fade and clamp age consistently',()=>{
 for(const kind of ['lure','step','door','shot','hostile','takedown']){
  assert.deepEqual(noiseVisual(kind,-1),noiseVisual(kind,0));
  assert.ok(noiseVisual(kind,.5).outline<noiseVisual(kind,0).outline);
  const {outline,fill,origin}=noiseVisual(kind,2);
  assert.equal(outline+fill+origin,0);
 }
});
