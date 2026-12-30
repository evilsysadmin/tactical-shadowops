import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {copyFileSync,existsSync,mkdirSync,mkdtempSync,readdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {bucketCss,dropPublished} from '../vite.config.js';
import {assetUrl,publishedUrl,PUBLISHED_BASE} from '../src/assetUrl.js';
import {PUBLISHED_ART,REMOTE_ART} from '../src/publishedArt.js';
import {createDirectionalArtLoader} from '../src/directionalArtLoading.js';
test('published files match the ones in the game, so the live site never shows an old drawing',()=>{
 assert.ok(Object.keys(PUBLISHED_ART).length>150);
 for(const [name,mark] of Object.entries(PUBLISHED_ART))
  assert.equal(createHash('sha256').update(readFileSync((REMOTE_ART.includes(name)?'public-remote/':'public/')+name)).digest('hex').slice(0,10),mark,name+': run scripts/publish-art.py, or delete its line from src/publishedArt.js');
});
test('bucket-only drawings come from the bucket everywhere and never travel with the game',()=>{
 assert.ok(REMOTE_ART.length>0);
 for(const name of REMOTE_ART){assert.ok(!existsSync('public/'+name),name);for(const built of [true,false])assert.ok(assetUrl('/'+name,built).startsWith(PUBLISHED_BASE),name);}
});
test('a built game takes every published file from the bucket; development keeps the originals',()=>{
 const url='/art/crew/lince_down.webp',mark=PUBLISHED_ART['art/crew/lince_down.webp'];
 assert.equal(assetUrl(url,true),PUBLISHED_BASE+'art/crew/lince_down.'+mark+'.webp');assert.equal(assetUrl(url,false),url);
 assert.equal(assetUrl('/art/crew/not-uploaded.webp',true),'/art/crew/not-uploaded.webp');
 assert.equal(assetUrl('https://elsewhere.example/a.webp',true),'https://elsewhere.example/a.webp');assert.equal(assetUrl(null,true),null);
});
test('every drawing and sound in the game is published, so none is left in the package',()=>{
 const walk=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(dir+'/'+e.name):[dir+'/'+e.name]);
 for(const file of [...walk('public/art'),...walk('public/audio')])if(!file.endsWith('.md'))assert.ok(Object.hasOwn(PUBLISHED_ART,file.slice(7)),file+': run scripts/publish-art.py');
});
test('the build drops published copies, keeps the rest and refuses a stale one',()=>{
 const out=mkdtempSync(join(tmpdir(),'art-')),name='art/calibers/9mm.webp';
 try{
  mkdirSync(join(out,'art/calibers'),{recursive:true});copyFileSync('public/'+name,join(out,name));writeFileSync(join(out,'art/new.webp'),'x');
  assert.equal(dropPublished(out),1);assert.ok(!existsSync(join(out,'art/calibers')));assert.ok(existsSync(join(out,'art/new.webp')));
  mkdirSync(join(out,'art/calibers'));writeFileSync(join(out,name),'old');assert.throws(()=>dropPublished(out),/publish-art/);
 }finally{rmSync(out,{recursive:true});}
 assert.equal(bucketCss("url('/art/depot/counter.webp') url(/art/none.webp)"),'url("'+publishedUrl('art/depot/counter.webp')+'") url(/art/none.webp)');
});
test('a figure the bucket refuses is asked for again under a fresh address',()=>{
 const asked=[],queue=[];class Picture{set src(v){asked.push(v);queue.push(this);}}
 createDirectionalArtLoader({textures:{}},{targets:[{key:'a',url:'/art/crew/lince_down.webp'}],loaded:new Set(),prefix:'premium-idle-',framesFor:()=>[],keysForSquad:()=>['a'],ImageClass:Picture,later:run=>{if(asked.length<3)run();}});
 queue[0].onerror();queue[1].onerror();queue[2].onerror();assert.deepEqual(asked,['','?retry=1','?retry=2'].map(q=>'/art/crew/lince_down.webp'+q));
});
