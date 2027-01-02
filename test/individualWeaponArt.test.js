import test from 'node:test';
import assert from 'node:assert/strict';
import {INDIVIDUAL_ART_MODELS,individualWeaponSprite} from '../src/individualWeaponArt.js';
import {ARMORY} from '../src/loadout.js';
test('pilot assets are distinct per model and serial, with geometry-specific material masks',()=>{
 assert.deepEqual([...INDIVIDUAL_ART_MODELS].sort(),ARMORY.map(w=>w.id).sort());
 const sprites=INDIVIDUAL_ART_MODELS.map(model=>individualWeaponSprite(model,1));
 // The converted configurations retain their base model's silhouette.
 assert.equal(new Set(sprites.map(s=>s.svg)).size,INDIVIDUAL_ART_MODELS.length-61,'two conversions and fifty-nine borrowed fallback outlines');
 assert.equal(individualWeaponSprite('sidearm',1).svg,individualWeaponSprite('beretta-92fs-22',1).svg);
 assert.equal(individualWeaponSprite('glock17',1).svg,individualWeaponSprite('glock17-22',1).svg);
 for(const sprite of sprites){assert.match(sprite.svg,/viewBox="0 0 120 64"/);assert.match(sprite.svg,/clip-path="url\(#metalMask\)"/);assert.match(sprite.label,/Cachas/);}
 assert.notEqual(individualWeaponSprite('sidearm',1).svg,individualWeaponSprite('sidearm',2).svg);
 assert.equal(individualWeaponSprite('sidearm',1).svg,individualWeaponSprite('sidearm',1).svg);
 assert.equal(individualWeaponSprite('unknown',1),null);
 assert.equal(individualWeaponSprite('sidearm',null),null);
});
test('service marks are cumulative in the same model geometry',()=>{
 const base=individualWeaponSprite('sidearm',1,0),first=individualWeaponSprite('sidearm',1,25),veteran=individualWeaponSprite('sidearm',1,500);
 assert.notEqual(base.svg,first.svg);assert.notEqual(first.svg,veteran.svg);
 assert.match(veteran.label,/Pátina de servicio: 4 marcas/);
 const marks=s=>s.svg.split('<g clip-path="url(#metalMask)">')[1].split('</g>')[0];
 assert.ok(marks(veteran).startsWith(marks(first)));
 assert.ok(marks(first).startsWith(marks(base)));
});

import {weaponAppearancePreview,mountWeaponPatina,weaponPatinaSvg} from '../src/weaponPatina.js';
test('unified appearance chooses model sprite only with visible pilot model and valid seed',()=>{
 const exact=weaponAppearancePreview('sidearm','pistols',7,100);
 assert.equal(exact.kind,'model');assert.equal(exact.base,null);
 assert.equal(exact.overlay,individualWeaponSprite('sidearm',7,100).svg);
 const fallback=weaponAppearancePreview(null,'pistols',7,100);
 assert.equal(fallback.kind,'family');assert.match(fallback.base,/rack-pistol\.svg$/);
 assert.equal(fallback.overlay,weaponPatinaSvg('pistols',7,100));
 assert.equal(weaponAppearancePreview(null,'unknown',7),null);
 assert.equal(weaponAppearancePreview('sidearm','pistols',null),null);
});
test('rack keeps legacy art until individual sprite is loaded; failure leaves fallback',()=>{
 const create=()=>{const children=[];const sprite={dataset:{visibleModel:'sidearm',artState:'family-fallback'},querySelector:()=>null,append(n){children.push(n)},ownerDocument:{createElement:()=>({events:{},naturalWidth:120,naturalHeight:64,setAttribute(){},addEventListener(k,fn){this.events[k]=fn},remove(){children.splice(children.indexOf(this),1)}})}};return {sprite,children};};
 const ok=create();mountWeaponPatina(ok.sprite,'pistols',7,100);
 assert.equal(ok.children.length,2);assert.equal(ok.children[1].hidden,true);
 assert.equal(ok.sprite.dataset.artState,'family-fallback');ok.children[1].events.load();
 assert.equal(ok.sprite.dataset.artState,'individual');assert.equal(ok.children[1].hidden,false);
 const fail=create();mountWeaponPatina(fail.sprite,'pistols',7,100);fail.children[1].events.error();
 assert.equal(fail.children.length,1);assert.equal(fail.sprite.dataset.artState,'family-fallback');
});

import {mountWeaponAppearanceImages} from '../src/weaponPatina.js';
test('all non-rack previews mount the same full sprite and degrade to family layers on failure',()=>{
 const children=[];
 const host={dataset:{},append(n){n.parentNode=this;children.push(n)},ownerDocument:{createElement:()=>({events:{},addEventListener(k,fn){this.events[k]=fn},remove(){children.splice(children.indexOf(this),1);this.parentNode=null;}})}};
 const visual=weaponAppearancePreview('sidearm','pistols',7,100);
 mountWeaponAppearanceImages(host,visual);
 assert.equal(children.length,1);assert.equal(host.dataset.appearanceKind,'model');
 assert.equal(decodeURIComponent(children[0].src.split(',')[1]),visual.overlay);
 children[0].events.error();assert.equal(children.length,2);
 assert.equal(host.dataset.appearanceKind,'family');
 assert.equal(children[0].src,visual.fallback.base);
});

test('expanded model art retains distinct individual appearance and shared family fallback',()=>{
 for(const model of ['service','usp']){
  const visual=weaponAppearancePreview(model,'pistols',7,100);
  assert.equal(visual.kind,'model');
  assert.equal(visual.overlay,individualWeaponSprite(model,7,100).svg);
  assert.equal(visual.fallback.kind,'family');
  assert.equal(visual.fallback.overlay,weaponPatinaSvg('pistols',7,100));
  assert.notEqual(visual.overlay,individualWeaponSprite(model,8,100).svg);
  assert.notEqual(visual.overlay,individualWeaponSprite(model,7,0).svg);
 }
 assert.notEqual(individualWeaponSprite('service',7).svg,individualWeaponSprite('glock17',7).svg);
});

test('every catalog model has a distinct sprite and retains its canonical family fallback',()=>{
 for(const model of ARMORY){
  const visual=weaponAppearancePreview(model.id,model.category,7,100);
  assert.equal(visual.kind,'model',model.id);
  assert.equal(visual.overlay,individualWeaponSprite(model.id,7,100).svg);
  assert.equal(visual.fallback.kind,'family');
  assert.equal(visual.fallback.overlay,weaponPatinaSvg(model.category,7,100));
  assert.notEqual(visual.overlay,individualWeaponSprite(model.id,8,100).svg);
  assert.notEqual(visual.overlay,individualWeaponSprite(model.id,7,0).svg);
 }
 assert.equal(weaponAppearancePreview(null,'unknown',7),null);
});

test('refined rack models preserve distinct silhouettes, accents and deterministic wear',()=>{
 for(const model of ['glock17','p226','mp5']){
  const sprite=individualWeaponSprite(model,14,100);
  assert.match(sprite.svg,/stroke="#777c72"/);
  assert.match(sprite.svg,/stop-color="#d0cfc3"/);
  assert.equal(sprite.svg,individualWeaponSprite(model,14,100).svg);
  assert.notEqual(sprite.svg,individualWeaponSprite(model,7,100).svg);
  assert.equal(weaponAppearancePreview(model,model==='mp5'?'smgs':'pistols',14,100).overlay,sprite.svg);
 }
 assert.equal(new Set(['glock17','p226','mp5'].map(model=>individualWeaponSprite(model,14).svg)).size,3);
});

test('all pistol sprites use refined contrast accents without changing cosmetic identity',()=>{
 for(const model of ARMORY.filter(w=>w.category==='pistols')){
  const base=individualWeaponSprite(model.id,14),veteran=individualWeaponSprite(model.id,14,500);
  assert.match(base.svg,/stroke="#777c72"/,model.id);
  assert.equal(weaponAppearancePreview(model.id,'pistols',14).overlay,base.svg);
  assert.notEqual(base.svg,veteran.svg);
  assert.match(veteran.label,/Pátina de servicio: 4 marcas/);
 }
});

import {RACK_DISPLAY_ART,rackVisualIdentity,mountRackDisplayArt} from '../src/rackWeaponArt.js';
test('authored rack art is model-specific and never changes the dossier renderer',()=>{
 assert.deepEqual(Object.keys(RACK_DISPLAY_ART),['glock17','p226','mp5','uzi','usp','p90','mp7','veil-4','ak47','scar-l','five-seven','tt33','makarov','beretta-950','baby-25','ppk','sw-10','detective','cz82','aps','cz52','ppsh','ruger-57','ucp','cpw','m4a1','g36c','sks','vz58','spas12','mustang-380','bersa-380','beretta-84','m1911','p220','glock21','python-357','gp100','sw-19','sw-29','redhawk','deagle-44','p38','luger','hipower','mark-2','c96','webley','saa','fn1910','astra-600','sw-36','glock19','p320','hk45','cz75','p22','lcp-380','star-s','astra-cub','mab-d','beretta-70','zastava-70','ballester','llama-38','taurus-82','p99','usp-compact','px4','fn509','cz-p10','p365','r870','zabala-12','sidearm','beretta-92fs-22']);
 for(const id of Object.keys(RACK_DISPLAY_ART)){
  const identity=rackVisualIdentity(id);
  assert.equal(identity.art,null);
  if(id==='sidearm'||id==='beretta-92fs-22')assert.ok(RACK_DISPLAY_ART[id].startsWith('data:image/webp;base64,'));
  else assert.ok(RACK_DISPLAY_ART[id].replace(/\.[0-9a-f]{10}\.webp$/,'.webp').endsWith('/'+id+'-rack-v1.webp'));
  assert.equal(weaponAppearancePreview(id,identity.family,7).overlay,individualWeaponSprite(id,7).svg);
 }
});
test('physical rack keeps its SVG on failure and authored art wins either load order',()=>{
 const fixture=()=>{
  const children=[];
  const sprite={dataset:{artState:'family-fallback'},append(n){children.push(n)},querySelector:()=>null,
   ownerDocument:{createElement(){return {events:{},naturalWidth:480,naturalHeight:256,setAttribute(){},addEventListener(k,fn){this.events[k]=fn},remove(){children.splice(children.indexOf(this),1)}}}}};
  return {sprite,children};
 };
 for(const order of ['svg-first','raster-first','error','invalid-size']){
  const {sprite,children}=fixture();mountRackDisplayArt(sprite,rackVisualIdentity('glock17'),7,100);
  assert.equal(children.length,3);const [,svg,raster]=children;
  assert.equal(raster.hidden,true);assert.equal(raster.src,RACK_DISPLAY_ART.glock17);
  if(order==='svg-first'){svg.events.load();assert.equal(sprite.dataset.artState,'individual');raster.events.load();}
  if(order==='raster-first'){raster.events.load();svg.events.load();}
  if(order==='error'){raster.events.error();svg.events.load();}
  if(order==='invalid-size'){raster.naturalWidth=1;raster.events.load();svg.events.load();}
  assert.equal(sprite.dataset.artState,['error','invalid-size'].includes(order)?'individual':'model');
 }
 const unknown=fixture();mountRackDisplayArt(unknown.sprite,rackVisualIdentity(null),7);assert.equal(unknown.children.length,0);
 const missing=fixture();mountRackDisplayArt(missing.sprite,rackVisualIdentity('service'),7);assert.equal(missing.children.length,2);
 for(const [id,file] of [['kyonshang','raven-mp25.png'],['star-bm','star-bm.png']]){
  const {sprite,children}=fixture();mountRackDisplayArt(sprite,rackVisualIdentity(id),7);
  assert.equal(children.length,3);const image=children[2];assert.ok(image.src.endsWith('/'+file));
  image.naturalWidth=1495;image.naturalHeight=1052;image.events.load();assert.equal(sprite.dataset.artState,'model');
 }
 {
  const {sprite,children}=fixture();mountRackDisplayArt(sprite,rackVisualIdentity('rata-9'),7);
  const image=children[2];assert.ok(image.src.endsWith('/art/nexo/v1/models/skorpion-card-right-v2.png'));
  image.naturalWidth=1216;image.naturalHeight=856;image.events.load();assert.equal(sprite.dataset.artState,'model');
 }
 for(const [id,file] of [['torque-38','rossi-model-68.png'],['cobre-9','jennings-j-22.png'],['beretta-81','beretta-81-cheetah.png']]){
  const {sprite,children}=fixture();mountRackDisplayArt(sprite,rackVisualIdentity(id),7);
  const image=children[2];assert.ok(image.src.endsWith('/'+file));
  image.naturalWidth=1216;image.naturalHeight=856;image.events.load();assert.equal(sprite.dataset.artState,'model');
 }
});
