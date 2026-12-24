import test from 'node:test';
import assert from 'node:assert/strict';
import {weaponArtTargets,probeWeaponArt,checkWeaponArt} from '../scripts/check-weapon-art.mjs';

const valid=Buffer.from('RIFF0000WEBPVP8 ');
const response=(body,type='image/webp',status=200)=>new Response(body,{status,headers:{'content-type':type}});
test('probes every used base, fitted and accessory asset once',async()=>{
 const base='https://example.test/art';
 const webps=['glock-family-v3-base','mp5-family-v3-base','pistol-base','pistol','smg-base','pdw-base','medkit','pistol-optic','pistol-extended-mag','smg-suppressor','smg-optic','smg-extended-mag','accessory-suppressor','accessory-optic','accessory-extended-mag','supply-surplus-v1','supply-standard-v1','supply-premium-v1','supply-jammer-v1','models/jennings-j-22','models/rossi-model-68','models/star-bm','models/beretta-81-cheetah'].map(name=>base+'/'+name+'.webp');
 const pngs=['skorpion-card-right-v2','p226','raven-mp25','uzi'].map(name=>base+'/models/'+name+'.png');
 assert.deepEqual(new Set(weaponArtTargets(base)),new Set([...webps,...pngs]));
 const calls=[];
 const results=await checkWeaponArt({base,fetcher:async url=>{calls.push(url);return url.endsWith('.png')?response(Buffer.from([137,80,78,71,13,10,26,10]),'image/png'):response(valid);}});
 assert.equal(calls.length,webps.length+pngs.length);
 assert.ok(results.every(r=>r.ok));
});
test('distinguishes HTTP, wrong type, broken body and network failures',async()=>{
 const url='https://example.test/art/pistol.webp';
 assert.equal((await probeWeaponArt(url,async()=>response('', 'text/html',404))).reason,'HTTP 404');
 assert.equal((await probeWeaponArt(url,async()=>response(valid,'text/html'))).reason,'Content-Type text/html');
 assert.equal((await probeWeaponArt(url,async()=>response('bad'))).reason,'Invalid WebP signature');
 assert.equal((await probeWeaponArt('https://example.test/a.png',async()=>response('bad','image/png'))).reason,'Invalid PNG signature');
 const failed=await probeWeaponArt(url,async()=>{throw new Error('DNS unavailable');});
 assert.equal(failed.ok,false);
 assert.equal(failed.reason,'DNS unavailable');
});
