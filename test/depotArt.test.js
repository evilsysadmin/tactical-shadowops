import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_DEPOT_ART_URL,depotArtUrl,depotArtFits,mountDepotArt} from '../src/depotArt.js';
test('canonical panorama is versioned, can be disabled, and rejects invalid URLs',()=>{
 assert.equal(DEFAULT_DEPOT_ART_URL,'https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/armory/v1/armory-panorama-v1.webp');
 assert.equal(depotArtUrl(),DEFAULT_DEPOT_ART_URL);
 assert.equal(depotArtUrl('off'),null);
 assert.equal(depotArtUrl(''),null);
 for(const url of ['http://example.test/room.webp','javascript:alert(1)','https://user:pass@example.test/room.webp','/room.webp'])assert.equal(depotArtUrl(url),null);
 assert.equal(depotArtUrl('https://example.test/art/room.webp'),'https://example.test/art/room.webp');
});
test('panorama respects canonical 5:2 interaction geometry',()=>{
 assert.equal(depotArtFits(2400,960),true);
 assert.equal(depotArtFits(1920,1080),false);
 assert.equal(depotArtFits(1200,0),false);
});
function fixture(){
 const handlers={};
 const image={setAttribute(){},addEventListener(name,fn){handlers[name]=fn;}};
 const room={dataset:{},append(node){this.child=node;},ownerDocument:{createElement(){return image;}}};
 return {room,image,handlers};
}
test('missing configuration keeps the SVG without network image',()=>{
 const {room}=fixture();
 assert.equal(mountDepotArt(room,null),null);
 assert.equal(room.dataset.depotArt,'fallback');assert.equal(room.child,undefined);
});
test('only a successfully loaded correctly sized panorama replaces the SVG',()=>{
 const {room,image,handlers}=fixture();
 mountDepotArt(room,'https://example.test/room.webp');
 assert.equal(image.hidden,true);assert.equal(room.dataset.depotArt,'fallback');
 image.naturalWidth=2400;image.naturalHeight=960;handlers.load();
 assert.equal(image.hidden,false);assert.equal(room.dataset.depotArt,'premium');
});
test('wrong crop and failed image preserve interactive SVG fallback',()=>{
 for(const failure of ['load','error']){
  const {room,image,handlers}=fixture();
  mountDepotArt(room,'https://example.test/room.webp');
  image.naturalWidth=1920;image.naturalHeight=1080;handlers[failure]();
  assert.equal(image.hidden,true);assert.equal(room.dataset.depotArt,'fallback');
 }
});
