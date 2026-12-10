import test from 'node:test';
import assert from 'node:assert/strict';
import {nexoServiceRows} from '../src/nexoServices.js';
import {planIdentification} from '../src/equipmentIdentification.js';
const fixture=()=>({balance:500,issued:1,settled:1,equipmentUnits:{weapons:{sidearm:3}},weaponInstances:{version:1,nextSerial:4,items:[{serial:1,model:'sidearm',condition:24,identified:false,markingVisibility:'none'},{serial:2,model:'sidearm',condition:60,identified:true},{serial:3,model:'sidearm',condition:100,identified:true}]}});
test('Nexo separates unknown units from damaged identified units and never leaks hidden condition',()=>{
 const w=fixture(),[unknown]=nexoServiceRows(w,'identify');
 assert.equal(unknown.serial,1);assert.equal(unknown.label,'Arma sin identificar');assert.equal(unknown.artModel,null);assert.equal(unknown.condition,undefined);assert.equal(unknown.model,undefined);
 assert.deepEqual(nexoServiceRows(w,'maintain').map(r=>r.serial),[2]);
 const done=planIdentification(w,1,unknown.cost);assert.ok(done.accepted);
 assert.deepEqual(nexoServiceRows(done.record,'identify'),[]);
 assert.deepEqual(nexoServiceRows(done.record,'maintain').map(r=>r.serial),[1,2]);
 assert.equal(done.record.weaponInstances.items[0].condition,24);
});
test('service quotes show insufficient funds and reject invalid ledgers',()=>{
 const w=fixture();w.balance=0;
 assert.equal(nexoServiceRows(w,'identify')[0].reason,'funds');
 assert.equal(nexoServiceRows(w,'maintain')[0].ok,false);
 assert.deepEqual(nexoServiceRows({...w,weaponInstances:null},'identify'),[]);
});
