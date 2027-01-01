import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {initializeWeaponInstances} from '../src/weaponInstances.js';
import {restoreFiniteDeployment,captureDeployment} from '../src/deploymentLoadout.js';
import {weaponHolder,mountPlan,mountOnWeapon,giveWeapon,stowWeapon} from '../src/benchKit.js';

function setup(weapons,choices,accessories={}){
 const sim=makeSim(MAP,{mode:'turns'});sim.standby?.();
 const wallet={issued:0,settled:0,starterUnitsSold:2,ownedWeapons:Object.keys(weapons),ownedAccessories:Object.keys(accessories),equipmentUnits:{weapons,accessories},weaponInstances:initializeWeaponInstances(weapons).ledger};
 restoreFiniteDeployment(sim,choices,wallet);
 return {sim,wallet,serial:model=>wallet.weaponInstances.items.find(i=>i.model===model).serial};
}
const held=sim=>sim.state.agents.map(a=>[a.loadout.slots.primary.weapon,a.loadout.slots.secondary.weapon]);
const clean=(sim,wallet)=>{const serials=wallet.weaponInstances.items.map(i=>weaponHolder(sim,wallet,i.serial)).filter(Boolean).map(h=>h.name+h.key);assert.equal(new Set(serials).size,serials.length);};

test('a free long gun goes in front and the pistol moves to the hip',()=>{
 const {sim,wallet,serial}=setup({mp5:1,usp:1,p226:1},{Vega:{primary:'usp'},Echo:{primary:'p226'}});
 assert.equal(weaponHolder(sim,wallet,serial('mp5')),null);
 assert.equal(giveWeapon(sim,wallet,0,serial('mp5')).ok,true);
 assert.deepEqual(held(sim),[['mp5','usp'],['p226',null]]);
 assert.equal(weaponHolder(sim,wallet,serial('mp5')).name,'Vega');clean(sim,wallet);
 assert.equal(giveWeapon(sim,wallet,0,serial('mp5')).reason,'unchanged');
});
test('taking a companion weapon swaps it for the one it replaces',()=>{
 const {sim,wallet,serial}=setup({usp:1,p226:1},{Vega:{primary:'usp'},Echo:{primary:'p226'}});
 assert.equal(giveWeapon(sim,wallet,0,serial('p226')).ok,true);
 assert.deepEqual(held(sim),[['p226',null],['usp',null]]);clean(sim,wallet);
});
test('whoever gives the only gun away goes with bare hands',()=>{
 const {sim,wallet,serial}=setup({mp5:1,usp:1},{Vega:{primary:'usp'},Echo:{primary:'mp5'}});
 assert.equal(giveWeapon(sim,wallet,0,serial('mp5')).ok,true);
 assert.deepEqual(held(sim),[['mp5','usp'],[null,null]]);assert.equal(captureDeployment(sim).Echo.bare,true);
});
test('whoever hands over a long gun falls back on their own pistol',()=>{
 const {sim,wallet,serial}=setup({mp5:1,usp:1,p226:1},{Vega:{primary:'usp'},Echo:{primary:'mp5',secondary:'p226'}});
 assert.equal(giveWeapon(sim,wallet,0,serial('mp5')).ok,true);
 assert.deepEqual(held(sim),[['mp5','usp'],['p226',null]]);clean(sim,wallet);
});
test('a mounted part follows the exact weapon and can be taken off',()=>{
 const {sim,wallet,serial}=setup({usp:2,mp5:1},{Vega:{primary:'usp'},Echo:{primary:'usp'}},{optic:1});
 const mine=wallet.weaponInstances.items.find(i=>i.model==='usp'&&weaponHolder(sim,wallet,i.serial)?.name==='Vega').serial;
 const other=wallet.weaponInstances.items.find(i=>i.model==='usp'&&i.serial!==mine).serial;
 assert.equal(mountPlan(sim,wallet,serial('mp5'),'optic').reason,'unassigned');
 assert.equal(mountOnWeapon(sim,wallet,mine,'optic').ok,true);
 assert.equal(weaponHolder(sim,wallet,mine).accessory,'optic');
 assert.equal(mountPlan(sim,wallet,other,'optic').reason,'stock');
 assert.equal(mountOnWeapon(sim,wallet,mine,null).ok,true);
 assert.equal(mountPlan(sim,wallet,other,'optic').ok,true);
});
test('the place can be chosen: a pistol in front or at the hip, a long gun only in front',()=>{
 const {sim,wallet,serial}=setup({mp5:1,usp:1,p226:1,glock17:1},{Vega:{primary:'mp5',secondary:'usp'},Echo:{primary:'p226'}});
 assert.equal(giveWeapon(sim,wallet,0,serial('glock17'),'secondary').ok,true);assert.deepEqual(held(sim)[0],['mp5','glock17']);clean(sim,wallet);
 assert.equal(giveWeapon(sim,wallet,0,serial('glock17'),'secondary').reason,'unchanged');
 assert.equal(giveWeapon(sim,wallet,0,serial('glock17'),'primary').ok,true);assert.deepEqual(held(sim)[0],['glock17',null]);clean(sim,wallet);
 assert.equal(giveWeapon(sim,wallet,0,serial('usp'),'secondary').reason,'slot','one handgun each');
 assert.equal(giveWeapon(sim,wallet,0,serial('mp5'),'secondary').reason,'slot');assert.deepEqual(held(sim)[0],['glock17',null]);
});
test('any gun goes back on the shelf, and the pistol takes the place of the long one',()=>{
 const {sim,wallet,serial}=setup({mp5:1,usp:1,p226:1},{Vega:{primary:'mp5',secondary:'usp'},Echo:{primary:'p226'}});
 assert.equal(stowWeapon(sim,wallet,1,'secondary').reason,'unknown');
 assert.equal(stowWeapon(sim,wallet,0,'secondary').ok,true);assert.deepEqual(held(sim),[['mp5',null],['p226',null]]);assert.equal(weaponHolder(sim,wallet,serial('usp')),null);
 assert.equal(giveWeapon(sim,wallet,0,serial('usp'),'secondary').ok,true);assert.equal(stowWeapon(sim,wallet,0,'primary').ok,true);assert.deepEqual(held(sim),[['usp',null],['p226',null]]);assert.equal(weaponHolder(sim,wallet,serial('usp')).key,'primary');
 assert.equal(stowWeapon(sim,wallet,1,'primary').ok,true);assert.deepEqual(held(sim)[1],[null,null]);
 const again=setup({mp5:1,usp:1,p226:1},captureDeployment(sim));assert.deepEqual(held(again.sim),[['usp',null],[null,null]],'bare hands on purpose stay bare');
 assert.equal(giveWeapon(sim,wallet,1,serial('p226')).ok,true);assert.equal(captureDeployment(sim).Echo.bare,undefined);
});
test('a pistol left on the shelf does not come back by itself',()=>{
 const sim=makeSim(MAP,{mode:'turns'});sim.standby?.();const weapons={kyonshang:2,ak47:1},wallet={issued:0,settled:0,ownedWeapons:Object.keys(weapons),ownedAccessories:[],equipmentUnits:{weapons,accessories:{}},weaponInstances:initializeWeaponInstances(weapons).ledger};
 restoreFiniteDeployment(sim,{Vega:{primary:'ak47',secondary:null}},wallet);assert.deepEqual(held(sim)[0],['ak47',null]);
});
