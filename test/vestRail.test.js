import test from 'node:test';
import assert from 'node:assert/strict';
import {vestCard} from '../src/vestRail.js';
import {wearArmor} from '../src/squadArmor.js';
const raw={next:3,items:[{id:1,kind:'vest',condition:100,seat:0},{id:2,kind:'plates',condition:41,seat:null}]};
const seats=armor=>armor.items.map(i=>i.seat);
test('a vest goes to whoever is clicked, and a second click takes it off',()=>{
 const taken=wearArmor(raw,vestCard(raw.items[0],1).target,1);assert.deepEqual(seats(taken),[1,null],'taken over from the partner');
 assert.deepEqual(seats(wearArmor(taken,vestCard(taken.items[0],1).target,1)),[null,null]);
 assert.deepEqual(seats(wearArmor(raw,vestCard(raw.items[1],0).target,0)),[null,0],'one piece per person');
});
test('its sheet tells the state and only charges for damage',()=>{
 assert.equal(vestCard(raw.items[0],0).cost,0);
 const hurt=vestCard(raw.items[1],0);assert.equal(hurt.level,'bad');assert.match(hurt.state,/^41 % · Muy dañado/);assert.ok(hurt.cost>0);
});
