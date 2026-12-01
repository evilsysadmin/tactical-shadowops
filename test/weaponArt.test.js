import test from 'node:test';
import assert from 'node:assert/strict';
import {ARMORY} from '../src/loadout.js';
import {weaponArt,createWeaponArt,DEFAULT_WEAPON_ART_BASE} from '../src/weaponArt.js';

test('every implemented weapon uses its honest family illustration',()=>{
 for(const item of ARMORY){
  const art=weaponArt(item.id);
  assert.equal(art.family,item.category);
  assert.equal(art.url,DEFAULT_WEAPON_ART_BASE+'/'+(item.category==='pistols'?'pistol.webp':'smg.webp'));
 }
 assert.equal(weaponArt('not-a-weapon'),null);
 assert.equal(weaponArt(null),null);
 assert.equal(weaponArt('service','off'),null);
 assert.equal(weaponArt('mp5','/art/nexo/v1/').url,'/art/nexo/v1/smg.webp');
});
test('art remains optional and invisible until successful load',()=>{
 const make=()=>({children:[],events:{},append(...nodes){this.children.push(...nodes)},addEventListener(key,fn){this.events[key]=fn}});
 const doc={createElement:make};
 const card=createWeaponArt('service',doc);
 assert.equal(card.hidden,true);
 assert.equal(card.children[0].alt,'');
 card.children[0].events.load();
 assert.equal(card.hidden,false);
 card.children[0].events.error();
 assert.equal(card.hidden,true);
 assert.equal(createWeaponArt(null,doc),null);
});
