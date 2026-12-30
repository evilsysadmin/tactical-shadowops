import test from 'node:test';
import assert from 'node:assert/strict';
import {weaponDefinition,isScatter,fitsWeaponSlot,modeOf,ARMORY} from '../src/loadout.js';
import {shotProfile,knocksDown,SCATTER,POINT_BLANK} from '../src/shotModel.js';
import {shotNoise,NOISE} from '../src/noise.js';
import {shotKind,shotSamples} from '../src/combatAudio.js';
import {accessoryAssignmentPlan} from '../src/accessoryLoadout.js';
import {guardDisrupted} from '../src/guardDisruption.js';
import {weaponPoseClass} from '../src/directionalArtLoading.js';
import {makeSim,MAP} from '../src/sim.js';
import {NEXO_WEAPON_CATALOG} from '../src/armoryEconomy.js';
import {nexoItemTier} from '../src/nexoReputation.js';
import {BROKERS} from '../src/brokers.js';
import {createEnemyProfile} from '../src/enemyProfiles.js';

test('shotguns are two-handed, loud and short on shells',()=>{
 for(const id of ['zabala-12','r870']){const w=weaponDefinition(id);assert.ok(isScatter(w));assert.equal(fitsWeaponSlot(w,'secondary'),false);assert.ok(w.capacity<=5);assert.deepEqual([...w.modes],['single']);assert.equal(weaponPoseClass(w),'rifle');}
 assert.ok(!isScatter(weaponDefinition('mp5'))&&!isScatter(null));
 assert.equal(shotNoise({weaponCategory:'shotguns'}),NOISE.shotgun);assert.ok(NOISE.shotgun>NOISE.smg);
 assert.equal(shotKind({weaponCategory:'shotguns'}),'player-shotgun');assert.notDeepEqual(shotSamples(8000,'player-shotgun'),shotSamples(8000,'player'));
});
test('the noise model recognises the real submachine gun category',()=>{
 assert.equal(shotNoise({weaponCategory:weaponDefinition('mp5').category}),NOISE.smg);
 assert.equal(shotNoise({weaponCategory:weaponDefinition('service').category}),NOISE.pistol);
});
test('the spread helps up close and wastes the shot at range',()=>{
 const at=(distance,scatter)=>shotProfile({distance,optimal:3,handling:20,skill:20,scatter});
 assert.equal(at(1,true).hitChance-at(1,false).hitChance,SCATTER.hit);
 assert.equal(at(2,true).damageMultiplier,1);assert.ok(at(5,true).damageMultiplier<at(5,false).damageMultiplier);assert.equal(at(9,true).damageMultiplier,.1);
 assert.ok(knocksDown(true,2)&&!knocksDown(true,2.5)&&!knocksDown(false,1));
});
test('a point-blank hit knocks a rival off balance and the preview says so',()=>{
 const duel=(id,gap)=>{const s=makeSim(MAP,{mode:'turns'});assert.ok(s.armoryEquip(0,'primary',id));const a=s.state.agents[0],g=s.state.guards[0];g.x=a.x+gap;g.y=a.y;g.hp=100;g.armor=0;return {s,a,g};};
 let near=null;
 for(let seed=1;seed<40&&!near;seed++){const d=duel('r870',2);d.s.state.combatRollSeed=seed;d.plan=d.s.previewAttack(0);if(!d.plan?.ok)break;d.s.attack(0);if(d.g.hp<100)near=d;}
 assert.ok(near,'a clear point-blank shot lands');assert.equal(near.plan.knockdown,true);
 assert.ok(near.g.hp>0);assert.ok(guardDisrupted(near.g,near.s.state.turn.round));
 assert.equal(duel('mp5',2).s.previewAttack(0).knockdown,undefined);
});
test('a suppressor does not fit a shotgun',()=>{
 const loadout=id=>({slots:{primary:{weapon:id,magazine:2,reserve:2}}});
 assert.equal(accessoryAssignmentPlan(loadout('r870'),'primary','suppressor',['suppressor']).reason,'unfit');
 assert.ok(accessoryAssignmentPlan(loadout('r870'),'primary','extended-mag',['extended-mag']).ok);
 assert.ok(accessoryAssignmentPlan(loadout('mp5'),'primary','suppressor',['suppressor']).ok);
});
test('both shotguns can actually be found: on a shelf or on a biker',()=>{
 for(const w of NEXO_WEAPON_CATALOG)if(w.id!=='kyonshang')assert.ok(Number.isFinite(nexoItemTier('weapons',w.id)),w.id+' has a trust tier');
 const sold=new Set(BROKERS.flatMap(b=>b.weapons));assert.ok(sold.has('r870')&&sold.has('zabala-12'));
 const carried=new Set();for(let seed=1;seed<40;seed++)carried.add(createEnemyProfile(0,{tier:'bikers',seed}).inventory.equipment[0]?.id);
 assert.ok(carried.has('zabala-12'));
});

test('pellets lose a quarter of their damage every tile past the best distance; bullets a tenth every two',()=>{
 const at=(over,scatter)=>shotProfile({distance:3+over,optimal:3,handling:50,skill:50,scatter}).damageMultiplier;
 assert.equal(at(1,true),.75);assert.equal(at(2,true),.5);assert.equal(at(2,false),.9);assert.equal(at(4,false),.8);
});

test('at the muzzle one shell drops an unarmoured man, and a shotgun fires twice a turn, not three times',()=>{
 for(const id of ['zabala-12','r870','spas12']){const w=weaponDefinition(id),hit=d=>Math.round(w.damage*shotProfile({distance:d,optimal:w.range,scatter:true}).damageMultiplier);
  assert.ok(hit(1.42)>=100,id);assert.ok(hit(2)<80,id);assert.equal(modeOf(w,'single').ap,3);}
 assert.equal(modeOf(weaponDefinition('usp'),'single').ap,2);assert.equal(modeOf(weaponDefinition('r870'),'auto'),null);assert.equal(POINT_BLANK.damage,1.6);
 // Two tiles away no family runs away with the turn: chance × damage × shots.
 const turn=w=>{const m=modeOf(w,'single'),p=shotProfile({distance:2,optimal:w.range,handling:w.handling,recoil:w.recoil,scatter:isScatter(w)});return Math.floor(6/m.ap)*p.hitChance/100*w.damage*p.damageMultiplier;};
 const best=kind=>Math.max(...ARMORY.filter(w=>w.category===kind).map(turn));
 assert.ok(best('shotguns')<best('pistols')&&best('shotguns')<best('rifles'));
});
