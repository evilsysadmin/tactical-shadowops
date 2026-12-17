import test from 'node:test';
import assert from 'node:assert/strict';
import {ARMORY,weaponDefinition} from '../src/loadout.js';
import {ACCESSORIES,effectiveAccessoryStats} from '../src/accessoryCatalog.js';
import {DEFAULT_WEAPON_CONFIGURATION,GAME_CALIBER_PROFILES,GAME_MAGAZINE_PROFILES} from '../src/weaponConfiguration.js';
import {configuredWeaponProfile} from '../src/configuredWeaponProfile.js';

test('legacy identified copies retain exactly the existing game stats and accessory behavior',()=>{
 for(const weapon of ARMORY){
  const unit={serial:1,model:weapon.id,condition:73};
  const profile=configuredWeaponProfile(unit);
  assert.deepEqual(profile.stats,weapon);
  assert.deepEqual(profile.configuration,DEFAULT_WEAPON_CONFIGURATION);
  assert.equal(profile.ammoClass,'legacy');
  for(const accessory of ACCESSORIES)assert.deepEqual(configuredWeaponProfile(unit,accessory.id).stats,effectiveAccessoryStats(weapon,accessory.id));
 }
});
test('all fictional profiles conserve the original game ammunition budget and keep independent configuration axes',()=>{
 for(const model of ARMORY)for(const caliber of GAME_CALIBER_PROFILES)for(const magazine of GAME_MAGAZINE_PROFILES){
  const configuration={version:1,caliber:caliber.id,magazine:magazine.id};
  const unit={serial:7,model:model.id,condition:73,nickname:'Veterana',configuration};
  const prior=structuredClone(unit);
  const profile=configuredWeaponProfile(unit);
  const stats=profile.stats;
  assert.equal(profile.serial,7);assert.equal(stats.id,model.id);
  assert.deepEqual(unit,prior);
  assert.ok(Number.isInteger(stats.capacity)&&stats.capacity>=1&&stats.initialReserve>=0);
  assert.equal(stats.capacity+stats.initialReserve,model.capacity+model.initialReserve);
  assert.equal(stats.damage,configuredWeaponProfile({...unit,configuration:{...configuration,magazine:'factory'}}).stats.damage);
  assert.equal(stats.capacity,configuredWeaponProfile({...unit,configuration:{...configuration,caliber:'factory'}}).stats.capacity);
  for(const accessory of ACCESSORIES){
   const fitted=configuredWeaponProfile(unit,accessory.id);
   if(magazine.id!=='factory'&&accessory.id==='extended-mag')assert.equal(fitted,null);
   else assert.equal(fitted.stats.capacity+fitted.stats.initialReserve,model.capacity+model.initialReserve);
  }
 }
});
test('unknown, corrupt and unsupported records cannot reveal a profile',()=>{
 const unit={serial:2,model:weaponDefinition('kyonshang').id,condition:44};
 assert.equal(configuredWeaponProfile({...unit,identified:false}),null);
 assert.equal(configuredWeaponProfile({...unit,model:'other'}),null);
 assert.equal(configuredWeaponProfile({...unit,configuration:{version:3}}),null);
 assert.equal(configuredWeaponProfile(unit,'not-an-accessory'),null);
 assert.equal(configuredWeaponProfile(null),null);
});
