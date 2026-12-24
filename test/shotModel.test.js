import test from 'node:test';
import assert from 'node:assert/strict';
import {shotProfile} from '../src/shotModel.js';
test('range, skill, handling and cover affect chance without guaranteeing hits',()=>{
 const p={distance:3,optimal:5,handling:50,skill:50};
 const base=shotProfile(p);assert.ok(base.hitChance>0&&base.hitChance<100);assert.equal(base.damageMultiplier,1);
 assert.ok(shotProfile({...p,skill:80}).hitChance>base.hitChance);
 assert.ok(shotProfile({...p,handling:80}).hitChance>base.hitChance);
 assert.ok(shotProfile({...p,cover:'partial'}).hitChance<base.hitChance);
 assert.equal(shotProfile({...p,cover:'full'}).hitChance,0);
 const far=shotProfile({...p,distance:7});assert.ok(far.hitChance<base.hitChance);assert.equal(far.damageMultiplier,.8);
 assert.equal(shotProfile({...p,distance:100}).damageMultiplier,.3);
});

test('cover, aiming and easy handling each shift the chance the right way',()=>{
 const base={distance:3,optimal:5,handling:60,skill:50};const chance=extra=>shotProfile({...base,...extra}).hitChance;
 assert.ok(chance({cover:'partial'})<=chance({})-30);
 assert.ok(chance({aimed:true})>chance({}));
 assert.ok(chance({round:2})<chance({round:1})&&chance({round:1})<chance({}));
 assert.ok(chance({})-chance({round:4})>chance({handling:80})-chance({handling:80,round:4}),'easier weapons drift less');
});
