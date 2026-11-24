import test from 'node:test';import assert from 'node:assert/strict';import {makeCamera} from '../src/camera.js';
const c=makeCamera(960,624);
test('fit covers entire map and ignores pan',()=>{const v=c.fit();assert.deepEqual(c.pan(v,999,-999),v);assert.deepEqual(c.world(v,0,0),{x:0,y:0});});
test('zoom preserves pointer world position away from edges',()=>{const v=c.zoom(c.fit(),2,600,350);assert.deepEqual(c.world(v,600,350),{x:600,y:350});});
test('pan and zoom clamp all edges',()=>{const v=c.pan(c.zoom(c.fit(),99),9999,-9999);assert.equal(v.zoom,2.5);assert.deepEqual(c.world(v,960,0),{x:960,y:0});assert.deepEqual(c.zoom(v,0),c.fit());});
