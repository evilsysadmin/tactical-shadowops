import test from 'node:test';
import assert from 'node:assert/strict';
import {kitBelts} from '../src/kitBelt.js';
import {makeLoadout} from '../src/loadout.js';
const agents=['Vega','Echo'].map(name=>({name,loadout:makeLoadout(),smokes:1,lures:2}));
const wallet={weaponInstances:{version:1,nextSerial:4,items:[{serial:1,model:'kyonshang',condition:66},{serial:2,model:'kyonshang',condition:58},{serial:3,model:'mp5',condition:71,identified:false}]},armor:{next:2,items:[{id:1,kind:'vest',condition:82,seat:1}]}};
const view=kitBelts(agents,wallet,{Vega:{primary:1},Echo:{primary:2}},['Vega','Marea']);
test('every pocket shows the exact weapon, vest and supplies of its owner',()=>{
 const [vega,marea]=view.belts;
 assert.equal(vega.primary.serial,1);assert.equal(vega.primary.state,'66 %');assert.equal(vega.secondary,null);assert.equal(vega.vest,null);
 assert.equal(marea.name,'Marea');assert.equal(marea.primary.serial,2);assert.equal(marea.vest,1);
 assert.deepEqual(vega.supplies.map(([id,,n])=>[id,n]),[['medkit',1],['smoke',1],['lure',2]]);
});
test('an unanalysed weapon never gives its condition away',()=>{
 const found=view.weapons.find(w=>w.serial===3);assert.equal(found.state,'Sin analizar');assert.equal(found.seat,-1);
 assert.doesNotMatch(found.name+found.state,/71/);
});
