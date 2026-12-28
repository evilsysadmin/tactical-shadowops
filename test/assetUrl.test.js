import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {assetUrl,PUBLISHED_BASE} from '../src/assetUrl.js';
import {PUBLISHED_ART} from '../src/publishedArt.js';
import {STAGING_HOST} from '../src/stagingSession.js';
import {createDirectionalArtLoader} from '../src/directionalArtLoading.js';
test('published files match the ones in the game, so the live site never shows an old drawing',()=>{
 assert.ok(Object.keys(PUBLISHED_ART).length>150);
 for(const [name,mark] of Object.entries(PUBLISHED_ART))
  assert.equal(createHash('sha256').update(readFileSync('public/'+name)).digest('hex').slice(0,10),mark,name+': run scripts/publish-art.py, or delete its line from src/publishedArt.js');
});
test('only the live site takes published files from the bucket',()=>{
 const url='/art/crew/lince_idle_8.webp',mark=PUBLISHED_ART['art/crew/lince_idle_8.webp'];
 assert.equal(assetUrl(url,STAGING_HOST),PUBLISHED_BASE+'art/crew/lince_idle_8.'+mark+'.webp');
 assert.equal(assetUrl(url,'127.0.0.1'),url);assert.equal(assetUrl(url,undefined),url);
 assert.equal(assetUrl('/art/crew/not-uploaded.webp',STAGING_HOST),'/art/crew/not-uploaded.webp');
 assert.equal(assetUrl('https://elsewhere.example/a.webp',STAGING_HOST),'https://elsewhere.example/a.webp');assert.equal(assetUrl(null,STAGING_HOST),null);
});
test('a figure the bucket refuses is asked of the game itself next',()=>{
 const had=Object.getOwnPropertyDescriptor(globalThis,'location');Object.defineProperty(globalThis,'location',{value:{hostname:STAGING_HOST},configurable:true});
 try{
  const asked=[],queue=[];class Picture{set src(v){asked.push(v);queue.push(this);}}
  createDirectionalArtLoader({textures:{}},{targets:[{key:'a',url:'/art/crew/lince_idle_8.webp'}],loaded:new Set(),prefix:'premium-idle-',framesFor:()=>[],keysForSquad:()=>['a'],ImageClass:Picture,later:run=>{if(asked.length<3)run();}});
  queue[0].onerror();assert.ok(asked[0].startsWith(PUBLISHED_BASE));assert.equal(asked[1],'/art/crew/lince_idle_8.webp');queue[1].onerror();assert.equal(asked[2],asked[0]);queue[2].onerror();
 }finally{if(had)Object.defineProperty(globalThis,'location',had);else delete globalThis.location;}
});
