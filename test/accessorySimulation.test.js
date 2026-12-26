import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {activeWeapon,weaponDefinition} from '../src/loadout.js';
import {captureDeployment,restoreDeployment} from '../src/deploymentLoadout.js';
import {effectiveAccessoryStats} from '../src/accessoryCatalog.js';
test('equipped game accessory uses the same stats in preview, committed action and reload',()=>{
 const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0];
 const base=weaponDefinition(a.loadout.weapon);
 assert.ok(s.armoryAccessory(0,'primary','extended-mag',['extended-mag']).ok);
 const modified=activeWeapon(a.loadout);
 assert.ok(modified.capacity>base.capacity);
 a.loadout.magazine--;const plan=s.previewReload();
 assert.equal(plan.ap,3);assert.ok(plan.ok);assert.ok(s.reload());assert.equal(a.loadout.magazine,modified.capacity);assert.equal(a.ap,3);
 assert.equal(s.armoryAccessory(0,'primary',null,[]).reason,'sealed');
});
test('fictional optic changes effective profile while baseline stays intact',()=>{
 const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0],base=weaponDefinition(a.loadout.weapon);s.state.combatRollSeed=11848;
 assert.ok(s.armoryAccessory(0,'primary','optic',['optic']).ok);
 assert.deepEqual(activeWeapon(a.loadout),effectiveAccessoryStats(base,'optic'));
 a.x=2.5;a.y=4.5;
 const plan=s.previewAttack(0);assert.ok(plan.ok);
 const before=s.state.guards[0].hp;assert.ok(s.attack(0));
 assert.equal(before-s.state.guards[0].hp,plan.damage);
 assert.equal(activeWeapon(s.state.agents[1].loadout),base);
});
test('fresh deployment restores owned accessories only on matching weapons, not spent ammo',()=>{
 const s=makeSim(MAP,{mode:'turns'});assert.ok(s.armoryEquip(0,'primary','mp5'));
 assert.ok(s.armoryAccessory(0,'primary','extended-mag',['extended-mag']).ok);
 assert.ok(s.armoryAccessory(0,'secondary','optic',['optic']).ok);
 const choices=captureDeployment(s);assert.equal(choices.Vega.primaryAccessory,'extended-mag');assert.equal(choices.Vega.secondaryAccessory,'optic');
 s.state.agents[0].loadout.magazine=1;
 const n=makeSim(MAP,{mode:'turns'});restoreDeployment(n,choices,['mp5','service'],['extended-mag']);
 const l=n.state.agents[0].loadout;assert.equal(l.slots.primary.accessory,'extended-mag');assert.equal(l.magazine,activeWeapon(l).capacity);assert.equal(l.slots.secondary.accessory,undefined);
 const other=makeSim(MAP,{mode:'turns'});restoreDeployment(other,choices,['service'],['extended-mag','optic']);assert.equal(other.state.agents[0].loadout.slots.primary.accessory,undefined);
 const restored=makeSim(MAP,{mode:'turns'});assert.ok(restored.restore(s.snapshot()));assert.equal(restored.state.agents[0].loadout.magazine,1);assert.equal(restored.state.agents[0].loadout.slots.primary.accessory,'extended-mag');
});
