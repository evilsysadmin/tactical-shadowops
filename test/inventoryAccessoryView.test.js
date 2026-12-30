import test from 'node:test';
import assert from 'node:assert/strict';
import {inventoryAccessoryState,renderInventoryAccessory,renderInventoryWeaponArt} from '../src/inventoryAccessoryView.js';
test('accessory state comes only from the actual occupied slot',()=>{
 assert.deepEqual(inventoryAccessoryState({weapon:'service'}),{id:null,label:'De serie',occupied:true});
 assert.deepEqual(inventoryAccessoryState({weapon:'glock21',accessory:'suppressor'}),{id:'suppressor',label:'SilencerCo Osprey 45',occupied:true});
 assert.equal(inventoryAccessoryState({weapon:'mp5',accessory:'optic'}).label,'Óptica táctica');
 assert.equal(inventoryAccessoryState({weapon:'mp5',accessory:'extended-mag'}).label,'Cargador ampliado');
 assert.equal(inventoryAccessoryState({weapon:'mp5',accessory:'unknown'}).id,null);
 assert.equal(inventoryAccessoryState({weapon:null,accessory:'suppressor'}).occupied,false);
});
test('reuses the existing badge on equip, remove and empty slot',()=>{
 const children=[];
 const icon={querySelector:()=>children[0]??null,append:node=>children.push(node)};
 const card={dataset:{},querySelector:()=>icon,ownerDocument:{createElement:()=>({hidden:false,setAttribute(){}})}};
 renderInventoryAccessory(card,{weapon:'service'});
 assert.equal(card.dataset.accessoryEquipped,'false');
 assert.equal(children[0].textContent,'De serie');
 renderInventoryAccessory(card,{weapon:'glock21',accessory:'suppressor'});
 assert.equal(card.dataset.accessoryEquipped,'true');
 assert.equal(children[0].textContent,'SilencerCo Osprey 45');
 renderInventoryAccessory(card,{weapon:null});
 assert.equal(children[0].hidden,true);
 renderInventoryAccessory(card,{weapon:'service'});
 assert.equal(children[0].hidden,false);
 assert.equal(children.length,1);
});

test('live slot art is stable, handles stale events and falls back on empty or error',()=>{
 const children=[];const icon={dataset:{},append(node){children.push(node)}};
 const card={querySelector:()=>icon,ownerDocument:{createElement:()=>({events:{},addEventListener(key,fn){this.events[key]=fn},remove(){children.splice(children.indexOf(this),1)}})}};
 renderInventoryWeaponArt(card,{weapon:'service'});const old=children[0];
 assert.equal(icon.dataset.weaponArtState,'loading');assert.equal(old.hidden,true);
 renderInventoryWeaponArt(card,{weapon:'service'});assert.equal(children.length,1);
 old.events.load();assert.equal(icon.dataset.weaponArtState,'ready');assert.equal(old.hidden,false);
 renderInventoryWeaponArt(card,{weapon:'glock21',accessory:'suppressor'});const next=children[0];
 assert.notEqual(old,next);assert.equal(children.length,1);
 old.events.load();assert.equal(icon.dataset.weaponArtState,'loading');
 next.events.error();assert.equal(icon.dataset.weaponArtState,'fallback');assert.equal(next.hidden,true);
 renderInventoryWeaponArt(card,{weapon:null});assert.equal(children.length,0);
 next.events.load();assert.equal(icon.dataset.weaponArtState,'fallback');
});

test('recognizable field loot shows family artwork and ignores stale image events',()=>{
 const children=[];const icon={dataset:{},append(node){children.push(node)}};
 const card={querySelector:()=>icon,ownerDocument:{createElement:()=>({events:{},addEventListener(key,fn){this.events[key]=fn},remove(){children.splice(children.indexOf(this),1)}})}};
 renderInventoryWeaponArt(card,{weapon:'service'});const old=children[0];
 renderInventoryWeaponArt(card,{weapon:'veil-4',lootWeapon:{guard:4,id:'veil-4'}});
 const next=children[0];assert.equal(children.length,1);assert.notEqual(next,old);assert.equal(icon.dataset.weaponArtState,'loading');
 old.events.load();assert.equal(icon.dataset.weaponArtState,'loading');
 next.events.load();assert.equal(icon.dataset.weaponArtState,'ready');
 renderInventoryWeaponArt(card,{weapon:'service'});assert.equal(children.length,1);assert.notEqual(children[0],next);
});
