import test from 'node:test';
import assert from 'node:assert/strict';
import {armoryKnowledge} from '../src/armoryKnowledge.js';
import {stowedEquipment} from '../src/carriedLootUse.js';
test('unanalysed-only stock shows its model but masks its condition, and mixed stock suppresses comparison',()=>{
 const wallet={weaponInstances:{items:[{model:'sidearm',identified:false,markingVisibility:'brand'},{model:'sidearm',identified:false,markingVisibility:'none'}]}};
 const k=armoryKnowledge(wallet,'sidearm');
 assert.equal(k.unknownOnly,true);assert.equal(k.uncertain,true);assert.equal(k.label,'Beretta 92 · Sin analizar');assert.equal(k.artId,'sidearm');
 wallet.weaponInstances.items.push({model:'sidearm',identified:true});
 assert.equal(armoryKnowledge(wallet,'sidearm').unknownOnly,false);
 assert.equal(armoryKnowledge(wallet,'sidearm').uncertain,true);
 assert.equal(armoryKnowledge({},'sidearm').uncertain,false);
});
test('stowed original retains its unanalysed label and artwork policy',()=>{
 const agent={loadout:{slots:{primary:{lootWeapon:{original:{weapon:'sidearm',identified:false,markingVisibility:'none'}}}}}};
 const [item]=stowedEquipment(agent);
 assert.equal(item.name,'Beretta 92 · Sin analizar');assert.equal(item.unidentified,true);assert.equal(item.markingVisibility,'none');
});
