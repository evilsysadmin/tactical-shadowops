import test from 'node:test';
import assert from 'node:assert/strict';
import {bossGun,engraving,bossGunWord,bossGunCarrier,bossGunBark,BOSS_GUN} from '../src/bossGun.js';
import {createEnemyProfile,BOSS_PRIZES} from '../src/enemyProfiles.js';
const wallet=(extra={})=>({issued:2,mercenary:{closed:{'rook-warehouse':{run:1,success:true}}},weaponInstances:{items:[{serial:1,model:'kyonshang'},{serial:3,model:'cobre-9',salvageRun:1},{serial:4,model:'tt33',salvageRun:1},{serial:7,model:'tt33',salvageRun:2}]},...extra});
test('the first boss always carries a gun of his own',()=>{
 for(let seed=1;seed<200;seed++){const boss=[0,1,2].map(i=>createEnemyProfile(i,{tier:'debut',seed})).find(m=>m.profile.id==='lieutenant');assert.ok(BOSS_PRIZES.includes(boss.inventory.equipment.find(e=>e.group==='weapons').id));}
});
test('only the gun taken from him that night bears his letters',()=>{
 const w=wallet(),[mine,thug,boss,later]=w.weaponInstances.items;
 assert.equal(bossGun(w),boss);assert.equal(engraving(boss,w),BOSS_GUN.letters);
 for(const other of [mine,thug,later])assert.equal(engraving(other,w),null);
 assert.equal(bossGun({...w,mercenary:{closed:{'rook-warehouse':{run:1,success:false}}}}),null);
 assert.equal(bossGun({}),null);
});
test('La Chata knows it on sight, and nobody mentions it once it is sold',()=>{
 assert.match(bossGunWord('chata',wallet()),/Ramiro/);assert.equal(bossGunWord('klaus',wallet()),null);
 assert.equal(bossGunWord('chata',wallet({weaponInstances:{items:[]}})),null);
});
test('street crews remark on it only when somebody carries it',()=>{
 const carried=wallet({weaponDeployment:{run:2,assignments:{Vega:{primary:1},Echo:{primary:4}}}});
 assert.equal(bossGunCarrier(carried),'Echo');assert.equal(bossGunCarrier(wallet()),null);
 assert.equal(bossGunCarrier({...carried,issued:3}),null,'last night does not count');
 assert.match(bossGunBark('thug','combat',4),/Ramiro/);assert.equal(bossGunBark('patrol','combat'),null);assert.equal(bossGunBark('thug','suspect'),null);
});
