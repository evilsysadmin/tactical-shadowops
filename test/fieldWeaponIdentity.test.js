import test from 'node:test';
import assert from 'node:assert/strict';
import {captureFieldWeaponIdentities,fieldWeaponIdentity} from '../src/fieldWeaponIdentity.js';
import {initializeWeaponInstances} from '../src/weaponInstances.js';
const counts={kyonshang:2},ledger=initializeWeaponInstances(counts).ledger;
const wallet={issued:1,settled:0,equipmentUnits:{weapons:counts},weaponInstances:{...ledger,items:ledger.items.map((row,i)=>i===0?{...row,nickname:'La Vieja'}:row)},weaponDeployment:{run:1,assignments:{Vega:{primary:1},Echo:{primary:2}}}};
const agent=(name,slot)=>({name,loadout:{slots:{primary:slot}}});
test('field appearance follows the exact deployed copy, not model or another seat',()=>{
 const snapshot=captureFieldWeaponIdentities(wallet,1);
 const first=fieldWeaponIdentity(snapshot,1,agent('Vega',{weapon:'kyonshang'}),'primary');
 const second=fieldWeaponIdentity(snapshot,1,agent('Echo',{weapon:'kyonshang'}),'primary');
 assert.equal(first.serial,1);assert.equal(first.nickname,'La Vieja');
 assert.equal(second.serial,2);assert.equal(second.nickname,'');
 assert.equal(fieldWeaponIdentity(snapshot,2,agent('Vega',{weapon:'kyonshang'}),'primary'),null);
 assert.equal(fieldWeaponIdentity(snapshot,1,agent('Vega',{weapon:'kyonshang',lootWeapon:{guard:1}}),'primary'),null);
 assert.equal(fieldWeaponIdentity(snapshot,1,agent('Vega',{weapon:'service'}),'primary'),null);
 assert.equal(fieldWeaponIdentity(snapshot,1,agent('Vega',{weapon:'kyonshang',identified:false}),'primary'),null);
 assert.deepEqual(fieldWeaponIdentity(snapshot,1,agent('Vega',{weapon:'kyonshang'}),'primary'),first);
});
test('no appearance when issued binding is missing, corrupt, settled or unidentified',()=>{
 assert.equal(captureFieldWeaponIdentities({...wallet,settled:1},1),null);
 assert.equal(captureFieldWeaponIdentities({...wallet,weaponDeployment:null},1),null);
 assert.equal(captureFieldWeaponIdentities(wallet,2),null);
 const masked={...wallet,weaponInstances:{...wallet.weaponInstances,items:wallet.weaponInstances.items.map(i=>i.serial===1?{...i,identified:false}:i)}};
 assert.equal(fieldWeaponIdentity(captureFieldWeaponIdentities(masked,1),1,agent('Vega',{weapon:'kyonshang'}),'primary'),null);
});

import {renderFieldWeaponIdentity} from '../src/fieldWeaponIdentity.js';
import {weaponPatinaSvg,weaponPatinaLabel} from '../src/weaponPatina.js';
import {individualWeaponSprite} from '../src/individualWeaponArt.js';
test('recovered appearance seed survives field snapshot and drives model sprite and family fallback',()=>{
 const appearanceSeed=2**32+123456;
 const serviceRecord={deployments:3,successes:2,uses:250,lastRun:3,operators:[]};
 const issued={...wallet,issued:4,settled:3,weaponDeployment:{...wallet.weaponDeployment,run:4},
  weaponInstances:{...wallet.weaponInstances,items:wallet.weaponInstances.items.map(i=>i.serial===1?{...i,appearanceSeed,serviceRecord}:i)}};
 const snapshot=captureFieldWeaponIdentities(issued,4);
 const unit=fieldWeaponIdentity(snapshot,4,agent('Vega',{weapon:'kyonshang'}),'primary');
 assert.equal(unit.serial,1);assert.equal(unit.appearanceSeed,appearanceSeed);assert.equal(unit.uses,250);
 // Minimal DOM contract: inspect the actual image source and title emitted
 // by the renderer without adding a browser or DOM dependency to node:test.
 const doc={createElement(tag){return {tag,ownerDocument:doc,dataset:{},children:[],listeners:{},
  append(...nodes){for(const node of nodes){node.parentNode=this;this.children.push(node)}},
  setAttribute(){},addEventListener(type,fn){this.listeners[type]=fn},
  remove(){if(this.parentNode){this.parentNode.children=this.parentNode.children.filter(node=>node!==this);this.parentNode=null}}
 };}};
 const host=doc.createElement('div'),card={querySelector:()=>host,ownerDocument:doc};
 renderFieldWeaponIdentity(card,unit);
 const node=host.children[0],preview=node.children[1];
 assert.equal(node.title,weaponPatinaLabel(appearanceSeed,250));
 assert.equal(preview.dataset.appearanceKind,'model');
 assert.equal(preview.children.length,1);
 const model=preview.children[0];
 assert.equal(model.src,individualWeaponSprite('kyonshang',appearanceSeed,250).url);
 assert.notEqual(model.src,individualWeaponSprite('kyonshang',unit.serial,250).url);
 // If the combined image fails, the original family art and seed must survive.
 model.listeners.error();
 assert.equal(preview.dataset.appearanceKind,'family');
 assert.equal(preview.children.length,2);
 assert.equal(preview.children[1].src,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(weaponPatinaSvg('pistols',appearanceSeed,250)));
 assert.notEqual(preview.children[1].src,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(weaponPatinaSvg('pistols',unit.serial,250)));
 assert.equal(node.children[0].textContent,'#1 · «La Vieja»');
 assert.equal(node.children.length,2,'factory identity stays compact');
 const configured={...unit,configuration:{version:1,caliber:'light',magazine:'compact'}};
 renderFieldWeaponIdentity(card,configured);
 assert.equal(host.children.length,1);
 assert.match(host.children[0].children[2].textContent,/Ligero.*Compacto.*No activo en combate/);
 const configuredNode=host.children[0];
 renderFieldWeaponIdentity(card,configured);
 assert.equal(host.children[0],configuredNode,'unchanged identity does not rebuild');
 renderFieldWeaponIdentity(card,null);
 assert.equal(host.children.length,0,'clearing identity also clears configuration');
 assert.equal(fieldWeaponIdentity(snapshot,4,agent('Vega',{weapon:'kyonshang',lootWeapon:{guard:1}}),'primary'),null);
});

test('field identity captures independent recorded configuration per known reserved serial',()=>{
 const custom={version:1,caliber:'light',magazine:'compact'};
 const issued={...wallet,weaponInstances:{...wallet.weaponInstances,items:wallet.weaponInstances.items.map(i=>i.serial===1?{...i,configuration:custom}:i)}};
 const snapshot=captureFieldWeaponIdentities(issued,1);
 const first=fieldWeaponIdentity(snapshot,1,agent('Vega',{weapon:'kyonshang'}),'primary');
 const second=fieldWeaponIdentity(snapshot,1,agent('Echo',{weapon:'kyonshang'}),'primary');
 assert.deepEqual(first.configuration,custom);
 assert.deepEqual(second.configuration,{version:1,caliber:'factory',magazine:'factory'});
 assert.notEqual(first.configuration,custom);
 const before=JSON.stringify(issued);
 first.configuration.magazine='extended';
 assert.equal(JSON.stringify(issued),before);
 const resumed=captureFieldWeaponIdentities(issued,1);
 assert.deepEqual(fieldWeaponIdentity(resumed,1,agent('Vega',{weapon:'kyonshang'}),'primary').configuration,custom);
 assert.equal(fieldWeaponIdentity(resumed,1,agent('Vega',{weapon:'kyonshang',lootWeapon:{guard:1}}),'primary'),null);
 const unknown={...issued,weaponInstances:{...issued.weaponInstances,items:issued.weaponInstances.items.map(i=>i.serial===1?{...i,identified:false}:i)}};
 assert.equal(fieldWeaponIdentity(captureFieldWeaponIdentities(unknown,1),1,agent('Vega',{weapon:'kyonshang'}),'primary'),null);
});

test('the deployed copy carries its traits into the field card snapshot',()=>{
 const traited={...wallet,weaponInstances:{...wallet.weaponInstances,items:wallet.weaponInstances.items.map(i=>i.serial===1?{...i,traits:['tuned-trigger']}:i)}};
 const snapshot=captureFieldWeaponIdentities(traited,1);
 assert.deepEqual(fieldWeaponIdentity(snapshot,1,agent('Vega',{weapon:'kyonshang'}),'primary').traits,['tuned-trigger']);
 assert.equal(fieldWeaponIdentity(snapshot,1,agent('Echo',{weapon:'kyonshang'}),'primary').traits,undefined);
});

import {inventorySlotStats} from '../src/inventorySlotStats.js';
test('field slot stats include the unit traits',()=>{
 const rows=Object.fromEntries(inventorySlotStats({weapon:'kyonshang',magazine:7,reserve:0,traits:['tuned-trigger','worn-barrel']}).map(r=>[r.label,r]));
 assert.equal(rows['Daño base'].delta,1);assert.equal(rows['Alcance óptimo'].delta,-.5);
 const loot=Object.fromEntries(inventorySlotStats({weapon:'kyonshang',magazine:0,reserve:0,traits:['tuned-trigger'],lootWeapon:{guard:0,id:'kyonshang',original:{}},identified:true}).map(r=>[r.label,r]));
 assert.ok(!loot['Daño base']||loot['Daño base'].delta===0);
});
