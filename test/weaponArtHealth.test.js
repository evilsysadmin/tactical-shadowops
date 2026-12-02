import test from 'node:test';
import assert from 'node:assert/strict';
import {weaponArtTargets,probeWeaponArt,checkWeaponArt} from '../scripts/check-weapon-art.mjs';

const valid=Buffer.from('RIFF0000WEBPVP8 ');
const response=(body,type='image/webp',status=200)=>new Response(body,{status,headers:{'content-type':type}});
test('probes each currently used family once',async()=>{
 const base='https://example.test/art';
 assert.deepEqual(weaponArtTargets(base),[base+'/glock-family-v3-base.webp',base+'/pistol.webp',base+'/beretta-family-v3-base.webp',base+'/pistol-alt-base.webp',base+'/pistol-base.webp',base+'/mp5-family-v3-base.webp',base+'/smg-base.webp',base+'/pdw-base.webp',base+'/medkit.webp']);
 const calls=[];
 const results=await checkWeaponArt({base,fetcher:async url=>{calls.push(url);return response(valid);}});
 assert.equal(calls.length,9);
 assert.ok(results.every(r=>r.ok));
});
test('distinguishes HTTP, wrong type, broken body and network failures',async()=>{
 const url='https://example.test/art/pistol.webp';
 assert.equal((await probeWeaponArt(url,async()=>response('', 'text/html',404))).reason,'HTTP 404');
 assert.equal((await probeWeaponArt(url,async()=>response(valid,'text/html'))).reason,'Content-Type text/html');
 assert.equal((await probeWeaponArt(url,async()=>response('bad'))).reason,'Invalid WebP signature');
 const failed=await probeWeaponArt(url,async()=>{throw new Error('DNS unavailable');});
 assert.equal(failed.ok,false);
 assert.equal(failed.reason,'DNS unavailable');
});
