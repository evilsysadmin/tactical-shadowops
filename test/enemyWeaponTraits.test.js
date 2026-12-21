import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {stampLootAppearance} from '../src/lootAppearance.js';
import {bodyLootObjects} from '../src/bodyLootSelection.js';
import {stampEnemyWeaponTraits,rollEnemyWeaponTraits} from '../src/enemyWeaponTraits.js';
import {rollSalvageTraits} from '../src/weaponTraits.js';
import {enemyGameDamage,enemyEffectiveRange,enemyWeaponModel} from '../src/enemyGameDamage.js';

function deployed(run){const s=makeSim(MAP,{mode:'turns'});stampLootAppearance(s.state,run);stampEnemyWeaponTraits(s.state);return s;}

test('each guard weapon carries the very traits it will have once recovered',()=>{
 let seen=0;
 for(let run=1;run<=40;run++){
  const s=deployed(run);
  s.state.guards.forEach((g,i)=>{
   const weapon=bodyLootObjects(i,g).find(o=>o.group==='weapons');if(!weapon)return;
   assert.deepEqual(g.weaponTraits??[],rollSalvageTraits(weapon.appearanceSeed,weapon.condition),'guard '+i+' run '+run);
   if(g.weaponTraits)seen++;
  });
 }
 assert.ok(seen>0,'some guards carry a quirky weapon');
});
test('stamping is stable: a resumed or re-stamped state keeps its traits',()=>{
 const s=deployed(7),before=JSON.stringify(s.state.guards.map(g=>g.weaponTraits??null));
 stampEnemyWeaponTraits(s.state);
 assert.equal(JSON.stringify(s.state.guards.map(g=>g.weaponTraits??null)),before);
 const fresh=makeSim(MAP,{mode:'turns'});stampEnemyWeaponTraits(fresh.state);
 assert.ok(fresh.state.guards.every(g=>!g.weaponTraits),'no loot scope, no traits');
});
test('a guard weapon quirk shifts its damage by one and its reach by half a tile',()=>{
 const g={inventory:{equipment:[{group:'weapons',id:'torque-38',quantity:1}]}};
 const base=enemyGameDamage(g),reach=enemyEffectiveRange(g);
 assert.equal(enemyGameDamage({...g,weaponTraits:['heavy-trigger']}),base-1);
 assert.equal(enemyGameDamage({...g,weaponTraits:['tuned-trigger']}),base+1);
 assert.equal(enemyEffectiveRange({...g,weaponTraits:['worn-barrel']}),reach-.5);
 assert.equal(enemyEffectiveRange({...g,weaponTraits:['fitted-barrel']}),reach+.5);
 assert.equal(enemyGameDamage({weaponTraits:['tuned-trigger']}),20,'unarmed legacy guards keep 20');
 assert.ok(enemyWeaponModel(g));
});

import {carriedWeaponPlan} from '../src/carriedLootUse.js';
import {activeWeapon,weaponDefinition} from '../src/loadout.js';
import {lootAppearanceSeed} from '../src/lootAppearance.js';
test('a weapon picked up mid-mission fires with its own quirks',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0];
 // Find a seed whose roll has a damage quirk, so the effect is visible.
 let seed=null,traits=[];
 for(let n=0;n<400&&!traits.some(t=>t.endsWith('trigger'));n++){seed=lootAppearanceSeed(3,'body:0:'+n);traits=rollSalvageTraits(seed,30);}
 Object.assign(g,{hp:0,searched:true,salvageRecovered:true,recoveredBy:a.serviceId,recoveredObjects:[{uid:'body:0:0',owner:a.serviceId,group:'weapons',id:'sidearm',condition:30,appearanceSeed:seed}]});
 const plan=carriedWeaponPlan(sim.state,a,'sidearm','primary');
 assert.ok(plan.ok,plan.reason);
 assert.deepEqual(plan.slot.lootWeapon.traits,traits);
 assert.equal(sim.useLootWeapon('sidearm',0),true);
 const shift=traits.includes('tuned-trigger')?1:-1;
 assert.equal(activeWeapon(a.loadout).damage,weaponDefinition('sidearm').damage+shift);
});
