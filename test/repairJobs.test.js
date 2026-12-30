import test from 'node:test';
import assert from 'node:assert/strict';
import {REPAIR_JOBS,REPAIR_SHOPS,maintenanceQuote,planMaintenance} from '../src/equipmentMaintenance.js';
import {validateWeaponInstances} from '../src/weaponInstances.js';
import {ordinaryWeaponValuation} from '../src/nexoValuation.js';
import {gunLook} from '../src/weaponWear.js';
import {benchRows} from '../src/nexoBench.js';
const wallet=(condition,extra={},settled=0)=>({balance:5000,issued:settled,settled,equipmentUnits:{weapons:{makarov:1},accessories:{}},weaponInstances:{version:1,nextSerial:2,items:[{serial:1,model:'makarov',condition,...extra}]}});
const ask=(w,shop,job)=>maintenanceQuote(w,1,{shop,job});
test('each job gives back its own share',()=>{
 const w=wallet(30);assert.deepEqual([ask(w,'nexo','clean').to,ask(w,'nexo','mend').to,ask(w,'nexo','polish').to,ask(w,'nexo','full').to],[40,55,30,80]);
 assert.equal(ask(w,'chata','full').to,60);assert.equal(ask(wallet(70),'chata','mend').reason,'cap');assert.equal(ask(wallet(50),'nexo','clean').reason,'cap','a gun that is not filthy has nothing to clean');
 assert.equal(ask(w,'nexo','shine').reason,'unknown-job');
});
test('cleaning and finishing are safe, and more work costs more',()=>{
 for(const s of REPAIR_SHOPS){const w=wallet(30),[clean,mend,polish,full]=REPAIR_JOBS.map(j=>ask(w,s.id,j.id));assert.equal(clean.risk,0);assert.equal(polish.risk,0);assert.ok(full.risk>=mend.risk);assert.ok(clean.cost<mend.cost&&mend.cost<full.cost,s.id+' '+[clean.cost,mend.cost,full.cost]);}
});
test('the finish changes the look and not the gun, and wears off with it',()=>{
 const w=wallet(30),plan=planMaintenance(w,1,30,{shop:'crew',job:'polish'}),gun=plan.record.weaponInstances.items[0];
 assert.equal(plan.accepted,true);assert.equal(gun.condition,30);assert.ok(gunLook(gun)>=88);assert.equal(validateWeaponInstances(plan.record.equipmentUnits.weapons,plan.record.weaponInstances),true);assert.equal(ask(plan.record,'crew','polish').reason,'cap');
 const before=ordinaryWeaponValuation(w,w.weaponInstances.items[0]),after=ordinaryWeaponValuation(plan.record,gun);assert.ok(after>before&&after-before<=plan.cost,'nobody lives off painting guns');
 assert.equal(validateWeaponInstances({makarov:1},{version:1,nextSerial:2,items:[{serial:1,model:'makarov',condition:30,polish:900}]}),false);assert.equal(gunLook({condition:95,polish:20}),95);
});
test('the rest of the work can go wrong, and then nothing is gained',()=>{
 let bad=0,good=0;for(let run=0;run<80;run++){const p=planMaintenance(wallet(30,{},run),1,30,{shop:'chata',job:'full'}),gun=p.record.weaponInstances.items[0];if(p.botched){bad++;assert.ok(gun.condition<30);assert.equal(gun.polish,undefined);}else{good++;assert.equal(gun.condition,60);assert.ok(gun.polish>0);}}
 assert.ok(bad&&good>bad);
});
test('a bench lists only what it can still do something for',()=>{
 assert.equal(benchRows(wallet(30),'nexo').length,1);assert.equal(benchRows(wallet(95),'nexo').length,0);assert.equal(benchRows(wallet(30,{identified:false}),'nexo').length,0);assert.equal(benchRows(null,'nexo').length,0);
});
