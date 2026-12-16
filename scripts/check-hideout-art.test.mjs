import assert from 'node:assert/strict';
import test from 'node:test';
import {checkHideoutArt} from './check-hideout-art.mjs';

const webp=()=>new Response('RIFF0000WEBPVP8 ',{headers:{'content-type':'image/webp'}});

test('the published fallback does not hide a missing crew panorama',async()=>{
 const requested=[];
 const results=await checkHideoutArt(async url=>{
  requested.push(url);
  return url.endsWith('/hideout-crew.webp')?new Response('Not found',{status:404}):webp();
 });
 assert.deepEqual(requested.map(url=>new URL(url).pathname),[
  '/art/hideout/v2/hideout-crew.webp','/art/hideout/v1/hideout-bg.webp',
  '/art/armory/v1/armory-panorama-v1.webp'
 ]);
 assert.deepEqual(results.map(({key,ok,reason})=>[key,ok,reason]),[
  ['crew',false,'HTTP 404'],['empty',true,undefined],['armory',true,undefined]
 ]);
});

test('all panorama responses must contain WebP bytes, not just return HTTP 200',async()=>{
 const results=await checkHideoutArt(async url=>url.endsWith('/hideout-crew.webp')
  ?new Response('not a WebP response',{headers:{'content-type':'image/webp'}}):webp());
 assert.equal(results[0].reason,'Invalid WebP signature');
 assert.equal(results[1].ok,true);
 assert.equal(results[2].ok,true);
});

test('missing armory is reported independently of healthy hideout assets',async()=>{
 const results=await checkHideoutArt(async url=>url.endsWith('/armory-panorama-v1.webp')
  ?new Response('Not found',{status:404}):webp());
 assert.deepEqual(results.map(({key,ok,reason})=>[key,ok,reason]),[
  ['crew',true,undefined],['empty',true,undefined],['armory',false,'HTTP 404']
 ]);
});
