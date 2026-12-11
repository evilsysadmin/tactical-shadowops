import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {PREDEPLOYMENT_ART,predeploymentArtUrl,marketArtUrl,marketArtCandidates,DEFAULT_MARKET_ART,loadMarketBackdrop} from '../src/art.js';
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

test('market art uses versioned R2 first and retains a deduplicated local fallback',()=>{
 assert.equal(DEFAULT_MARKET_ART,'https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/nexo/v1/market-bg.webp');
 assert.deepEqual(marketArtCandidates('/tactical-shadowops/',''),[DEFAULT_MARKET_ART,'/tactical-shadowops/art/market-bg.webp']);
 assert.deepEqual(marketArtCandidates('/','/art/market-bg.webp'),['/art/market-bg.webp']);
 assert.deepEqual(marketArtCandidates('/','https://example.test/override.webp'),['https://example.test/override.webp','/art/market-bg.webp']);
});
test('failed CDN art tries local once, then falls back without looping',()=>{
 const images=[],props={},dialog={dataset:{},style:{setProperty:(k,v)=>props[k]=v}};
 const make=()=>{const image={};images.push(image);return image;};
 loadMarketBackdrop(dialog,['/cdn.webp','/local.webp'],make);
 assert.equal(images[0].src,'/cdn.webp');
 images[0].onerror();
 assert.equal(dialog.dataset.artState,'loading');assert.equal(images[1].src,'/local.webp');
 loadMarketBackdrop(dialog,['/cdn.webp','/local.webp'],make);assert.equal(images.length,2);
 images[1].onerror();assert.equal(dialog.dataset.artState,'fallback');assert.deepEqual(props,{});
 loadMarketBackdrop(dialog,['/cdn.webp','/local.webp'],make);images[2].onerror();images[3].onload();
 assert.equal(dialog.dataset.artState,'ready');assert.equal(props['--market-art'],'url("/local.webp")');
});
