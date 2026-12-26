import test from 'node:test';
import assert from 'node:assert/strict';
import {nexoServiceRows,nexoServiceReceipt,nexoWorkbenchView,stationTitle} from '../src/nexoServices.js';
import {planIdentification} from '../src/equipmentIdentification.js';
import {planMaintenance} from '../src/equipmentMaintenance.js';
const fixture=()=>({balance:500,issued:1,settled:1,equipmentUnits:{weapons:{sidearm:3}},weaponInstances:{version:1,nextSerial:4,items:[{serial:1,model:'sidearm',condition:24,identified:false,markingVisibility:'none'},{serial:2,model:'sidearm',condition:60,identified:true},{serial:3,model:'sidearm',condition:100,identified:true}]}});
test('Nexo separates unknown units from damaged identified units and never leaks hidden condition',()=>{
 const w=fixture(),[unknown]=nexoServiceRows(w,'identify');
 assert.equal(unknown.serial,1);assert.equal(unknown.label,'Beretta 92 · Sin analizar');assert.equal(unknown.artModel,'sidearm');assert.equal(unknown.condition,undefined);assert.equal(unknown.model,undefined);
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

test('receipt reveals the exact committed unit and condition only after success',()=>{
 const w=fixture(),quote=nexoServiceRows(w,'identify')[0];
 const denied=planIdentification({...w,balance:0},1,quote.cost);
 assert.equal(nexoServiceReceipt(denied,1,'identify'),'Fondos insuficientes');
 const done=planIdentification(w,1,quote.cost);
 const receipt=nexoServiceReceipt(done,1,'identify');
 assert.match(receipt,/Identificado.*Unidad #1.*24\/100.*25 CR abonados/);
 assert.equal(nexoServiceReceipt({accepted:true,cost:25,record:w},1,'identify'),'Servicio completado · 25 CR');
 const repair=planMaintenance(done.record,1,24);
 assert.match(nexoServiceReceipt(repair,1,'maintain'),/Reparado.*Unidad #1.*80\/100.*206 CR abonados/);
 const pristine=fixture();pristine.weaponInstances.items[0].condition=100;
 const identified=planIdentification(pristine,1,quote.cost);
 assert.match(nexoServiceReceipt(identified,1,'identify'),/100\/100/);
 assert.equal(nexoServiceRows(identified.record,'maintain').some(r=>r.serial===1),false);
});

test('workbench distinguishes an unreadable inventory from genuinely empty or populated services',()=>{
 const w=fixture();
 for(const mode of ['identify','maintain']){
  const broken=nexoWorkbenchView({...w,weaponInstances:null},mode);
  assert.equal(broken.available,false);
  assert.deepEqual(broken.rows,[]);
  assert.match(broken.emptyMessage,/Inventario no disponible/);
  assert.deepEqual(nexoWorkbenchView(null,mode),broken);
  const populated=nexoWorkbenchView(w,mode);
  assert.equal(populated.available,true);
  assert.equal(populated.rows.length,1);
  assert.equal(populated.emptyMessage,null);
 }
 const clean=fixture();
 for(const unit of clean.weaponInstances.items){unit.identified=true;unit.condition=100;}
 for(const mode of ['identify','maintain']){
  const empty=nexoWorkbenchView(clean,mode);
  assert.equal(empty.available,true);
  assert.deepEqual(empty.rows,[]);
  assert.match(empty.emptyMessage,/^(No hay armas|Nada que Nexo)/);
 }
});

test('the Nexo dialog heading names the station on screen',()=>{
 assert.equal(stationTitle('trade'),'Mercado negro');
 assert.equal(stationTitle('contracts'),'Encargos y expedientes');
 assert.equal(stationTitle('identify'),'Análisis de material');
 assert.equal(stationTitle('maintain'),'Taller de mantenimiento');
 assert.equal(stationTitle('unknown'),'Mercado negro');
});

test('identifying a unit also reveals its parts',()=>{
 const w=fixture(),quote=nexoServiceRows(w,'identify')[0];
 w.weaponInstances.items=w.weaponInstances.items.map(i=>i.serial===1?{...i,traits:['heavy-trigger']}:i);
 const done=planIdentification(w,1,quote.cost);
 assert.match(nexoServiceReceipt(done,1,'identify'),/Piezas: Gatillo duro \(−1 daño\)/);
 const clean=fixture(),plain=planIdentification(clean,1,quote.cost);
 assert.match(nexoServiceReceipt(plain,1,'identify'),/Todo de serie/);
 assert.doesNotMatch(nexoServiceReceipt(planMaintenance(done.record,1,done.record.weaponInstances.items.find(i=>i.serial===1).condition),1,'maintain'),/Piezas/);
});

test('the workshop bench lists the parts that change how a weapon shoots',()=>{
 const w=fixture();
 assert.deepEqual(nexoServiceRows(w,'maintain')[0].parts,[]);
 w.weaponInstances.items[1].traits=['heavy-trigger','fitted-barrel'];
 assert.deepEqual(nexoServiceRows(w,'maintain')[0].parts,[{label:'Gatillo duro',effect:'−1 daño',good:false},{label:'Cañón ajustado',effect:'+0,5 alcance',good:true}]);
 assert.equal(nexoServiceRows(w,'identify')[0].parts,undefined,'unknown units reveal nothing');
});
