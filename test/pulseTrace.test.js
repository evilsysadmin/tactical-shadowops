import test from 'node:test';
import assert from 'node:assert/strict';
import {pulsePath} from '../src/pulseTrace.js';
const peaks=d=>{const ys=[...d.matchAll(/ L[\d.-]+ ([\d.-]+)/g)].map(m=>+m[1]);return {top:Math.min(...ys),low:Math.max(...ys),beats:ys.filter(y=>y===Math.min(...ys)).length};};
test('a wounded operative draws lower, faster beats than a healthy one',()=>{
 const well=peaks(pulsePath(100,100)),hurt=peaks(pulsePath(35,100));
 assert.ok(well.top<hurt.top);assert.ok(hurt.beats>well.beats);
});
test('the trace stays on the strip for any health',()=>{
 for(const [hp,max] of [[0,100],[35,100],[140,140],[200,100],[10,0]]){const p=peaks(pulsePath(hp,max));assert.ok(p.top>=0&&p.low<=56,hp+'/'+max);assert.doesNotMatch(pulsePath(hp,max),/NaN/);}
});
