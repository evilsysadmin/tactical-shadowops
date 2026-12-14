import test from 'node:test';
import assert from 'node:assert/strict';
import {armoryKnowledge} from '../src/armoryKnowledge.js';
import {stowedEquipment} from '../src/carriedLootUse.js';
test('unanalysed-only stock masks technical identity and mixed stock suppresses comparison',()=>{
 const wallet={weaponInstances:{items:[{model:'sidearm',identified:false,markingVisibility:'brand'},{model:'sidearm',identified:false,markingVisibility:'none'}]}};
 const k=armoryKnowledge(wallet,'sidearm');
 assert.equal(k.unknownOnly,true);assert.equal(k.uncertain,true);assert.equal(k.label,'Arma sin identificar');assert.equal(k.artId,null);
 wallet.weaponInstances.items.push({model:'sidearm',identified:true});
 assert.equal(armoryKnowledge(wallet,'sidearm').unknownOnly,false);
 assert.equal(armoryKnowledge(wallet,'sidearm').uncertain,true);
 assert.equal(armoryKnowledge({},'sidearm').uncertain,false);
});
test('stowed original retains its unanalysed label and artwork policy',()=>{
 const agent={loadout:{slots:{primary:{lootWeapon:{original:{weapon:'sidearm',identified:false,markingVisibility:'none'}}}}}};
 const [item]=stowedEquipment(agent);
 assert.equal(item.name,'Arma sin identificar');assert.equal(item.unidentified,true);assert.equal(item.markingVisibility,'none');
});
