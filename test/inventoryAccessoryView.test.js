import test from 'node:test';
import assert from 'node:assert/strict';
import {inventoryAccessoryState,renderInventoryAccessory} from '../src/inventoryAccessoryView.js';
test('accessory state comes only from the actual occupied slot',()=>{
 assert.deepEqual(inventoryAccessoryState({weapon:'service'}),{id:null,label:'De serie',occupied:true});
 assert.deepEqual(inventoryAccessoryState({weapon:'service',accessory:'suppressor'}),{id:'suppressor',label:'Silenciador',occupied:true});
 assert.equal(inventoryAccessoryState({weapon:'mp5',accessory:'optic'}).label,'Óptica táctica');
 assert.equal(inventoryAccessoryState({weapon:'mp5',accessory:'extended-mag'}).label,'Cargador ampliado');
 assert.equal(inventoryAccessoryState({weapon:'mp5',accessory:'unknown'}).id,null);
 assert.equal(inventoryAccessoryState({weapon:null,accessory:'suppressor'}).occupied,false);
});
test('reuses the existing badge on equip, remove and empty slot',()=>{
 const children=[];
 const icon={querySelector:()=>children[0]??null,append:node=>children.push(node)};
 const card={dataset:{},querySelector:()=>icon,ownerDocument:{createElement:()=>({hidden:false,setAttribute(){}})}};
 renderInventoryAccessory(card,{weapon:'service'});
 assert.equal(card.dataset.accessoryEquipped,'false');
 assert.equal(children[0].textContent,'De serie');
 renderInventoryAccessory(card,{weapon:'service',accessory:'suppressor'});
 assert.equal(card.dataset.accessoryEquipped,'true');
 assert.equal(children[0].textContent,'Silenciador');
 renderInventoryAccessory(card,{weapon:null});
 assert.equal(children[0].hidden,true);
 renderInventoryAccessory(card,{weapon:'service'});
 assert.equal(children[0].hidden,false);
 assert.equal(children.length,1);
});
