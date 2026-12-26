import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {retrying,attemptUrl,ROOM_ART} from '../src/artRetry.js';
test('a failed drawing is asked for again, with a fresh address, and gives up in the end',async()=>{
 const seen=[],waited=[],wait=async ms=>{waited.push(ms);};
 assert.equal(await retrying(async n=>{seen.push(n);if(n<2)throw new Error('x');return 'ok';},[1,2,3],wait),'ok');assert.deepEqual([seen,waited],[[0,1,2],[1,2]]);
 let n=0;await assert.rejects(retrying(async()=>{n++;throw new Error('x');},[1,2],wait));assert.equal(n,3);
 assert.deepEqual([attemptUrl('/a.webp',0),attemptUrl('/a.webp',2),attemptUrl('/a.webp?v=1',1)],['/a.webp','/a.webp?retry=2','/a.webp?v=1&retry=1']);
});
test('every room picture in the stylesheets goes through its variable',()=>{
 const css=['depotBench','depotReserve','armoryRack','brokerMarket'].map(f=>readFileSync(new URL('../src/'+f+'.css',import.meta.url),'utf8')).join('');
 for(const [name,url] of Object.entries(ROOM_ART)){const direct=css.split("url('"+url+"')").length-1,guarded=css.split('var('+name+",url('"+url+"'))").length-1;assert.ok(guarded>0&&direct===guarded,name);}
});
