import test from 'node:test';
import {assetUrl} from '../src/assetUrl.js';
import assert from 'node:assert/strict';
import {ARMORY} from '../src/loadout.js';
import {weaponArt,equippedWeaponArt,armoryArtAccessory,createWeaponArt,createCatalogWeaponArt,accessoryArt,createAccessoryArt,medkitArtUrl,mountMedkitArt,supplyArtUrl,supplyArtTargets,mountSupplyArt,DEFAULT_WEAPON_ART_BASE} from '../src/weaponArt.js';

test('every implemented weapon uses its honest family illustration',()=>{
 const modelFiles={
  glock17:'/art/weapons/supplied/glock17.png',
  'glock17-22':'/art/weapons/supplied/glock17.png',
  sidearm:'/art/weapons/supplied/beretta92.png',
  'beretta-92fs-22':'/art/weapons/supplied/beretta92.png',
  'zabala-12':'/art/weapons/generated/zabala-12.webp',
  r870:'/art/weapons/generated/r870.webp',
  'five-seven':'/art/weapons/generated/five-seven.webp',
  tt33:'/art/weapons/generated/tt33.webp',
  makarov:'/art/weapons/generated/makarov.webp',
  'beretta-950':'/art/weapons/generated/beretta-950.webp',
  'baby-25':'/art/weapons/generated/baby-25.webp',
  'ppk':'/art/weapons/generated/ppk.webp',
  'sw-10':'/art/weapons/generated/sw-10.webp',
  'detective':'/art/weapons/generated/detective.webp',
  'cz82':'/art/weapons/generated/cz82.webp',
  'aps':'/art/weapons/generated/aps.webp',
  'cz52':'/art/weapons/generated/cz52.webp',
  'ppsh':'/art/weapons/generated/ppsh.webp',
  'ruger-57':'/art/weapons/generated/ruger-57.webp',
  'ucp':'/art/weapons/generated/ucp.webp',
  'cpw':'/art/weapons/generated/cpw.webp',
  'm4a1':'/art/weapons/generated/m4a1.webp',
  'g36c':'/art/weapons/generated/g36c.webp',
  'sks':'/art/weapons/generated/sks.webp',
  'vz58':'/art/weapons/generated/vz58.webp',
  'spas12':'/art/weapons/generated/spas12.webp',
  ...Object.fromEntries(['mustang-380','bersa-380','beretta-84','m1911','p220','glock21','python-357','gp100','sw-19','sw-29','redhawk','deagle-44','p38','luger','hipower','mark-2','c96','webley','saa','fn1910','astra-600','sw-36','glock19','p320','hk45','cz75','p22','lcp-380','star-s','astra-cub','mab-d','beretta-70','zastava-70','ballester','llama-38','taurus-82','p99','usp-compact','px4','fn509','cz-p10','p365'].map(id=>[id,assetUrl('/art/weapons/generated/'+id+'.webp')])),
  ak47:'/art/weapons/generated/ak47.webp',
  'scar-l':'/art/weapons/generated/scar-l.webp',
  usp:'/art/weapons/generated/usp.webp',
  p90:'/art/weapons/generated/p90.webp',
  mp7:'/art/weapons/generated/mp7.webp',
  'veil-4':'/art/weapons/generated/veil-4.webp',
  kyonshang:'/art/weapons/generated/raven-mp25-img2img-6.png',
  'cobre-9':'models/jennings-j-22.webp',
  'torque-38':'models/rossi-model-68.webp',
  'rata-9':'models/skorpion-card-right-v2.png',
  'star-bm':'models/star-bm.webp',
  'beretta-81':'models/beretta-81-cheetah.webp'
 };
 for(const item of ARMORY){
  const art=weaponArt(item.id);
  assert.equal(art.family,item.category);
  const file=modelFiles[item.id]??(['service'].includes(item.id)?'glock-family-v3-base.webp':item.id==='mp5'?'mp5-family-v3-base.webp':item.category==='pistols'?'pistol-base.webp':'smg-base.webp');
  assert.equal(art.url,/^(\/|https:)/.test(file)?file:DEFAULT_WEAPON_ART_BASE+'/'+file);
 }
 assert.equal(weaponArt('not-a-weapon'),null);
 assert.equal(weaponArt(null),null);
 assert.equal(weaponArt('service','off'),null);
 assert.equal(weaponArt('mp5','/art/nexo/v1/').url,'/art/nexo/v1/mp5-family-v3-base.webp');
});
test('art reserves a stable viewport and has an explicit fallback state',()=>{
 const make=()=>({children:[],events:{},dataset:{},append(...nodes){this.children.push(...nodes)},setAttribute(){},addEventListener(key,fn){this.events[key]=fn}});
 const doc={createElement:make};
 const card=createWeaponArt('service',doc,'Principal','suppressor');
 const [viewport,caption]=card.children,[image,fallback]=viewport.children;
 assert.equal(card.dataset.artState,'loading');
 assert.equal(image.hidden,true);
 assert.equal(image.alt,'');
 assert.equal(image.width,680);
 assert.equal(image.height,216);
 assert.match(caption.textContent,/Principal/);
 image.events.load();
 assert.equal(card.dataset.artState,'ready');
 assert.equal(image.hidden,false);
 assert.equal(fallback.hidden,true);
 image.events.error();
 assert.equal(card.dataset.artState,'fallback');
 assert.equal(image.hidden,true);
 assert.equal(fallback.hidden,false);
 assert.equal(createWeaponArt(null,doc),null);
});

test('base catalog never advertises an attached accessory; fitted art is exact',()=>{
 for(const item of ARMORY){
  assert.deepEqual(equippedWeaponArt(item.id),weaponArt(item.id));
  const prefix=item.category==='pistols'?'pistol':'smg';
  for(const id of ['optic','extended-mag','suppressor']){
   const art=equippedWeaponArt(item.id,id);
   if(weaponArt(item.id).modelIllustration){assert.equal(art.url,weaponArt(item.id).url);assert.equal(art.width,weaponArt(item.id).width);assert.equal(art.height,weaponArt(item.id).height);continue;}
   const legacy=prefix==='pistol'&&id==='suppressor';
   assert.equal(art.url,DEFAULT_WEAPON_ART_BASE+'/'+(legacy?'pistol.webp':prefix+'-'+id+'.webp'));
   assert.equal(art.width,legacy?680:440);
   assert.equal(art.height,legacy?216:440);
  }
  assert.deepEqual(equippedWeaponArt(item.id,'unknown'),weaponArt(item.id));
  assert.equal(equippedWeaponArt(item.id,'optic','off'),null);
 }
 const make=()=>({children:[],events:{},dataset:{},append(...nodes){this.children.push(...nodes)},setAttribute(){},addEventListener(key,fn){this.events[key]=fn}});
 const doc={createElement:make};
 const fitted=createWeaponArt('service',doc,'Principal','optic');
 assert.match(fitted.children[1].textContent,/Óptica táctica/);
 assert.equal(fitted.children[0].children[0].src,DEFAULT_WEAPON_ART_BASE+'/pistol-optic.webp');
 for(const id of ['optic','extended-mag','suppressor']){
  assert.equal(accessoryArt(id,'/art/').url,'/art/accessory-'+id+'.webp');
  const card=createAccessoryArt(id,doc);
  assert.equal(card.dataset.artContext,'accessory');
  const [img,fallback]=card.children[0].children;
  assert.equal(img.src,accessoryArt(id).url);
  img.events.load();assert.equal(img.hidden,false);
  img.events.error();assert.equal(img.hidden,true);assert.equal(fallback.hidden,false);
 }
 assert.equal(accessoryArt('optic','off'),null);
 assert.equal(createAccessoryArt('unknown',doc),null);
});

test('only the matching operative slot supplies fitted art, never market ownership',()=>{
 const slot={weapon:'service',accessory:'suppressor'};
 assert.equal(armoryArtAccessory('service',slot), 'suppressor');
 assert.equal(armoryArtAccessory('service',slot,true),null);
 assert.equal(armoryArtAccessory('glock17',slot),null);
 assert.equal(armoryArtAccessory('service',{weapon:'service'}),null);
 assert.equal(armoryArtAccessory('service',{weapon:'service',accessory:'unknown'}),null);
 assert.equal(armoryArtAccessory('service',null),null);
 assert.equal(armoryArtAccessory('invalid',{weapon:'invalid',accessory:'suppressor'}),null);
});

test('catalog always uses dedicated base variants, even after a load failure',()=>{
 const make=()=>({children:[],events:{},dataset:{},append(...nodes){this.children.push(...nodes)},setAttribute(){},addEventListener(key,fn){this.events[key]=fn}});
 const doc={createElement:make};
 assert.match(createCatalogWeaponArt('beretta-92fs-22',doc).children[1].textContent,/conversión no representada/);
 assert.match(createCatalogWeaponArt('glock17-22',doc).children[1].textContent,/conversión no representada/);
 for(const item of ARMORY){
  const card=createCatalogWeaponArt(item.id,doc);
  assert.equal(card.dataset.artContext,'catalog');
  assert.equal(card.dataset.artState,'loading');
  const [viewport,caption]=card.children,[image,fallback]=viewport.children;
  assert.equal(image.src,weaponArt(item.id).url);
  assert.match(caption.textContent,/de serie/);
  if(weaponArt(item.id).modelIllustration)assert.equal(image.src,weaponArt(item.id).url);
  else assert.match(image.src,/-base\.webp$/);
  assert.doesNotMatch(caption.textContent,/equipado/);
  image.events.load();
  assert.equal(card.dataset.artState,'ready');
  assert.equal(image.hidden,false);
  image.events.error();
  assert.equal(card.dataset.artState,'fallback');
  assert.equal(fallback.hidden,false);
  assert.equal(image.src,weaponArt(item.id).url,'error must not fall back to fitted art');
  const equipped=createWeaponArt(item.id,doc);
  assert.equal(equipped.children[0].children[0].src,image.src);
  assert.match(equipped.children[1].textContent,/de serie/);
 }
 assert.equal(createCatalogWeaponArt('unknown',doc),null);
});

test('medkit art is optional and its existing icon survives load failures',()=>{
 assert.equal(medkitArtUrl('off'),null);
 assert.equal(medkitArtUrl('/art/'),'/art/medkit.webp');
 const svg={hidden:false},img={events:{},addEventListener(key,fn){this.events[key]=fn}};
 const host={ownerDocument:{createElement:()=>img},children:[],querySelector(tag){return tag==='svg'?svg:this.children[0]},append(node){this.children.push(node)}};
 mountMedkitArt(host);mountMedkitArt(host);
 assert.equal(host.children.length,1);assert.equal(img.hidden,true);assert.equal(svg.hidden,false);
 img.events.load();assert.equal(img.hidden,false);assert.equal(svg.hidden,true);
 img.events.error();assert.equal(img.hidden,true);assert.equal(svg.hidden,false);
});

test('specific base illustrations do not claim model-specific fitted art',()=>{
 assert.notEqual(weaponArt('service').url,weaponArt('glock17').url);
 assert.equal(weaponArt('sidearm').url,'/art/weapons/supplied/beretta92.png');
 assert.notEqual(weaponArt('service').url,weaponArt('sidearm').url);
 assert.equal(equippedWeaponArt('glock17','optic').url,weaponArt('glock17').url);
 assert.equal(equippedWeaponArt('cobre-9','optic').url,weaponArt('cobre-9').url);
 assert.notEqual(weaponArt('mp5').url,weaponArt('uzi').url);
 assert.equal(equippedWeaponArt('service','optic').label,'Pistolas');
 assert.equal(equippedWeaponArt('mp5','optic').label,'Subfusiles');
});

test('supply art reuses actual quality and rejects unknown items',()=>{
 assert.equal(supplyArtUrl('9mm-surplus','/art/'),'/art/supply-surplus-v1.webp');
 assert.equal(supplyArtUrl('25acp-standard'),supplyArtUrl('9mm-standard'));
 assert.equal(supplyArtUrl('57x28-premium'),DEFAULT_WEAPON_ART_BASE+'/supply-premium-v1.webp');
 assert.equal(supplyArtUrl('norinco-surplus'),null);
 assert.equal(supplyArtUrl('jammer'),DEFAULT_WEAPON_ART_BASE+'/supply-jammer-v1.webp');
 assert.equal(supplyArtUrl('unknown'),null);
 assert.equal(supplyArtUrl('jammer','off'),null);
 assert.equal(supplyArtTargets().length,4);
 assert.deepEqual(supplyArtTargets('off'),[]);
});
test('supply illustrations preserve their original prop on failure and use a single image',()=>{
 const fallback={hidden:false},img={events:{},addEventListener(key,fn){this.events[key]=fn}};
 const host={ownerDocument:{createElement:()=>img},children:[],querySelector(){return this.children[0]},append(node){this.children.push(node)}};
 mountSupplyArt(host,'unknown',fallback);
 assert.equal(host.children.length,0);
 mountSupplyArt(host,'jammer',fallback);mountSupplyArt(host,'jammer',fallback);
 assert.equal(host.children.length,1);assert.equal(img.hidden,true);assert.equal(fallback.hidden,false);
 assert.equal(img.width,440);assert.equal(img.height,440);
 img.events.load();assert.equal(img.hidden,false);assert.equal(fallback.hidden,true);
 img.events.error();assert.equal(img.hidden,true);assert.equal(fallback.hidden,false);
});
test('medkit art hides an SVG fallback through its attribute, not a missing property',()=>{
 // SVGElement has no `hidden` property: only the attribute takes effect.
 const attributes=new Set(),svg={localName:'svg',toggleAttribute(name,on){on?attributes.add(name):attributes.delete(name);}};
 let image;
 const host={ownerDocument:{createElement:()=>(image={events:{},addEventListener(key,fn){this.events[key]=fn;}})},querySelector:s=>s==='svg'?svg:null,append(){}};
 mountMedkitArt(host);
 image.events.load();
 assert.ok(attributes.has('hidden'),'loaded art hides the outline icon');
 image.events.error?.();
 assert.ok(!attributes.has('hidden'),'failed art brings the outline icon back');
});
