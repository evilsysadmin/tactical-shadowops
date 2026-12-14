import test from 'node:test';
import assert from 'node:assert/strict';
import {nexoClientHistoryLabel} from '../src/nexoServices.js';
test('no recorded client history is unknown even for high reputation',()=>{
 assert.match(nexoClientHistoryLabel({mercenary:{reputation:100}},'Rook'),/Sin historial registrado/);
 assert.match(nexoClientHistoryLabel({mercenary:{clients:{Rook:{attempts:4,completed:5}}}},'Rook'),/desconocida/);
});
test('client dossier shows actual outcomes without claiming trust',()=>{
 const wallet={mercenary:{clients:{Rook:{attempts:4,completed:3,recent:[{success:true,paid:90}]},Mantis:{attempts:1,completed:0,recent:[{success:false,paid:0}]}}}};
 assert.equal(nexoClientHistoryLabel(wallet,'Rook'),'Historial: 3/4 completados · Último encargo: 90 CR cobrados · Fiabilidad del cliente sin evaluar');
 assert.match(nexoClientHistoryLabel(wallet,'Mantis'),/0\/1 completados · Último encargo fallido/);
 assert.match(nexoClientHistoryLabel(wallet,'Iris'),/Sin historial registrado/);
});
