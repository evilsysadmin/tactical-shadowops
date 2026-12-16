import assert from 'node:assert/strict';
import test from 'node:test';
import {nexoStationArtUrl,nexoStationArtFits,mountNexoStationArt} from '../src/nexoStationArt.js';

test('station room only accepts configured HTTPS artwork',()=>{
 assert.equal(nexoStationArtUrl(''),null);
 for(const value of ['off','http://example.test/room.webp','https://user:pass@example.test/room.webp','javascript:alert(1)'])assert.equal(nexoStationArtUrl(value),null);
 assert.equal(nexoStationArtUrl('https://example.test/room.webp'),'https://example.test/room.webp');
});
test('station artwork preserves the four quadrant geometry',()=>{
 assert.equal(nexoStationArtFits(1600,1200),true);
 assert.equal(nexoStationArtFits(1200,480),false);
 assert.equal(nexoStationArtFits(0,0),false);
 assert.equal(nexoStationArtFits(Infinity,1200),false);
});
function fixture(){
 const callbacks={};
 const image={className:'',hidden:false,naturalWidth:1600,naturalHeight:1200,setAttribute(){},addEventListener(name,fn){callbacks[name]=fn;}};
 const nav={dataset:{},children:[],ownerDocument:{createElement(){return image;}},prepend(node){this.children.unshift(node);}};
 return {nav,image,callbacks};
}
test('missing configuration keeps the native navigation as fallback',()=>{
 const {nav}=fixture();
 assert.equal(mountNexoStationArt(nav,null),null);
 assert.equal(nav.dataset.nexoStationArt,'fallback');
 assert.equal(nav.children.length,0);
});
test('room art activates only after successfully decoding compatible geometry',()=>{
 const {nav,image,callbacks}=fixture();
 mountNexoStationArt(nav,'https://example.test/room.webp');
 assert.equal(image.hidden,true);
 assert.equal(nav.dataset.nexoStationArt,'fallback');
 callbacks.load();
 assert.equal(nav.dataset.nexoStationArt,'ready');
 assert.equal(image.hidden,false);
});
test('failed or incompatible room art leaves the native service controls available',()=>{
 for(const bad of ['error','load']){
  const {nav,image,callbacks}=fixture();
  mountNexoStationArt(nav,'https://example.test/room.webp');
  image.naturalWidth=1000;
  callbacks[bad]();
  assert.equal(image.hidden,true);
  assert.equal(nav.dataset.nexoStationArt,'fallback');
 }
});
