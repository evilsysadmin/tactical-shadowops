import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {PREDEPLOYMENT_ART,predeploymentArtUrl,marketArtUrl,loadMarketBackdrop} from '../src/art.js';
test('every configured screen illustration is committed and resolves under the base path',()=>{
 for(const [phase,file] of Object.entries(PREDEPLOYMENT_ART)){assert.ok(existsSync(new URL('../public/'+file,import.meta.url)),file);assert.equal(predeploymentArtUrl(phase),'/'+file);}
 assert.equal(predeploymentArtUrl('deployed'),null);
});

test('market art resolves against deployment base and supports a CDN override',()=>{
 assert.equal(marketArtUrl('/tactical-shadowops/',''),'/tactical-shadowops/art/market-bg.webp');
 assert.equal(marketArtUrl('/tactical-shadowops',''),'/tactical-shadowops/art/market-bg.webp');
 assert.equal(marketArtUrl('/','https://example.test/market.webp'),'https://example.test/market.webp');
});
test('market art loads once and gracefully retains the CSS fallback on error',()=>{
 const props={},dialog={dataset:{},style:{setProperty:(k,v)=>props[k]=v}},image={};let count=0;
 const make=()=>{count++;return image;};
 loadMarketBackdrop(dialog,'/art/market-bg.webp',make);loadMarketBackdrop(dialog,'/art/market-bg.webp',make);
 assert.equal(count,1);assert.equal(dialog.dataset.artState,'loading');image.onload();assert.equal(dialog.dataset.artState,'ready');assert.equal(props['--market-art'],'url("/art/market-bg.webp")');
 const fallback={dataset:{},style:{setProperty:()=>{throw Error('must not override fallback');}}},failed={};loadMarketBackdrop(fallback,'/missing.webp',()=>failed);failed.onerror();assert.equal(fallback.dataset.artState,'fallback');
});

test('market art retries a failed request only when explicitly reopened',()=>{
 const props={},dialog={dataset:{},style:{setProperty:(k,v)=>props[k]=v}},images=[];
 const make=()=>{const image={};images.push(image);return image;};
 loadMarketBackdrop(dialog,'/art/market-bg.webp',make);images[0].onerror();
 assert.equal(dialog.dataset.artState,'fallback');assert.equal(images[0].onload,null);
 loadMarketBackdrop(dialog,'/art/market-bg.webp',make);loadMarketBackdrop(dialog,'/art/market-bg.webp',make);
 assert.equal(images.length,2);images[1].onload();assert.equal(dialog.dataset.artState,'ready');
 assert.equal(props['--market-art'],'url("/art/market-bg.webp")');loadMarketBackdrop(dialog,'/art/market-bg.webp',make);assert.equal(images.length,2);
});
