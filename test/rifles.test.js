import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {ARMORY,weaponDefinition,fitsWeaponSlot} from '../src/loadout.js';
import {NOISE,shotNoise} from '../src/noise.js';
import {shotKind,shotSamples} from '../src/combatAudio.js';
import {armorFactor,ARMORS} from '../src/armor.js';
import {NEXO_WEAPON_CATALOG,weaponPrice,weaponReferenceValue} from '../src/armoryEconomy.js';
import {BROKERS} from '../src/brokers.js';
import {createEnemyProfile} from '../src/enemyProfiles.js';
import {weaponPoseClass} from '../src/directionalArtLoading.js';
import {caliberFacts} from '../src/caliberGuide.js';
const ak=weaponDefinition('ak47'),scar=weaponDefinition('scar-l'),others=ARMORY.filter(w=>w.category!=='rifles');
test('rifles reach further than anything else, in both hands and with their own rounds',()=>{
 for(const w of [ak,scar]){
  assert.equal(w.category,'rifles');assert.ok(others.every(o=>o.range<w.range));assert.ok(!fitsWeaponSlot(w,'secondary')&&fitsWeaponSlot(w,'primary'));assert.equal(weaponPoseClass(w),'rifle');
  assert.ok(caliberFacts(w.caliber).models.includes(w.id));
  for(const f of ['generated/'+w.id+'.webp','rack/'+w.id+'-rack-v1.webp'])assert.ok(existsSync(new URL('../public/art/weapons/'+f,import.meta.url)),f);
 }
 assert.ok(ak.damage>scar.damage&&ak.handling<scar.handling,'the AK hits harder and kicks more');
 assert.equal(armorFactor(ARMORS.plates,scar.caliber,'standard'),1);assert.ok(armorFactor(ARMORS.plates,ak.caliber,'standard')<1);assert.equal(armorFactor(ARMORS.vest,ak.caliber,'standard'),1);
});
test('everybody hears a rifle',()=>{
 const shot={weaponCategory:'rifles'};assert.equal(shotNoise(shot),NOISE.rifle);assert.ok(NOISE.rifle>NOISE.shotgun);
 assert.equal(shotKind(shot),'player-rifle');assert.notDeepEqual(shotSamples(8000,'player-rifle'),shotSamples(8000,'player'));
});
test('Joaquim has none: army surplus and war zones do',()=>{
 for(const w of [ak,scar]){assert.equal(weaponPrice(w.id),null);assert.ok(!NEXO_WEAPON_CATALOG.includes(w));assert.ok(weaponReferenceValue(w.id)>0);}
 assert.deepEqual(BROKERS.filter(b=>!b.local&&(b.weapons.includes('ak47')||b.weapons.includes('scar-l'))).map(b=>b.id),['sable']);
 const carried=new Set();for(let seed=1;seed<20;seed++)for(let i=0;i<8;i++)carried.add(createEnemyProfile(i,{tier:'warband',seed}).inventory.equipment.find(e=>e.group==='weapons')?.id);
 assert.ok(carried.has('ak47')&&!carried.has('scar-l'));
});
test('the Five-seveN is the P90 round in a holster: it goes through plates and hits lightly',()=>{
 const five=weaponDefinition('five-seven');assert.equal(five.caliber,weaponDefinition('p90').caliber);assert.ok(fitsWeaponSlot(five,'secondary'));
 assert.equal(armorFactor(ARMORS.plates,five.caliber,'standard'),1);assert.ok(five.damage<weaponDefinition('p226').damage&&five.capacity>weaponDefinition('p226').capacity);
 assert.equal(weaponPrice('five-seven'),null);assert.deepEqual(BROKERS.filter(b=>!b.local&&(b.weapons.includes('five-seven'))).map(b=>b.id),['bastian']);
});
test('eastern pistols: the Tokarev goes through a vest and the Makarov is the first gun Joaquim sells',()=>{
 const tt=weaponDefinition('tt33'),pm=weaponDefinition('makarov'),star=weaponDefinition('star-bm');
 assert.deepEqual([tt.caliber,pm.caliber],['7,62 × 25 mm','9 × 18 mm']);
 for(const armor of Object.values(ARMORS))assert.ok(armorFactor(armor,tt.caliber,'surplus')>armorFactor(armor,star.caliber,'surplus'),'even with junk rounds');
 assert.ok(armorFactor(ARMORS.vest,pm.caliber,'standard')<armorFactor(ARMORS.vest,star.caliber,'standard'));
 assert.ok(weaponPrice('makarov')<weaponPrice('sidearm'));assert.equal(weaponPrice('tt33'),null);
 assert.deepEqual(BROKERS.filter(b=>!b.local&&(b.weapons.includes('tt33'))).map(b=>b.id),['chata']);
});
