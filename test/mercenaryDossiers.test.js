import test from 'node:test';
import assert from 'node:assert/strict';
import {mercenaryBoard} from '../src/mercenaryCampaign.js';
import {sanitizeCampaign} from '../src/campaign.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {storyDossierCopy,clientDossierCopy,narrativeSignal,clientRecentWork,contractOutcomeTransmission} from '../src/mercenaryDossiers.js';

test('main story transmission follows the actual unlocked chapter',()=>{
 const first=storyDossierCopy(mercenaryBoard(sanitizeCampaign(null),{balance:0}));
 assert.equal(first.subtitle,'El origen del expediente');
 assert.match(first.message,/Helix/);
 const second=storyDossierCopy(mercenaryBoard(sanitizeCampaign([{attempts:1,completed:true}]),{}));
 assert.match(second.message,/Banco Aurelia/);
 assert.equal(storyDossierCopy({kind:'decision'}),null);
 assert.equal(storyDossierCopy({kind:'complete'}),null);
 assert.equal(storyDossierCopy({kind:'main',stage:99}),null);
});
test('client dossier gives authored voice and actual contractual conditions, not invented history',()=>{
 const job=SIDE_JOBS.find(j=>j.id==='iris-warehouse-rescue');
 const copy=clientDossierCopy(job,{mercenary:{reputation:100}});
 assert.equal(copy.mark,'I');
 assert.equal(copy.history,'Sin encargos previos registrados');
 assert.ok(copy.conditions.length);
 assert.equal(clientDossierCopy({client:'unknown'},{}),null);
 const rook=SIDE_JOBS.find(j=>j.id==='rook-warehouse');
 assert.equal(clientDossierCopy(rook,{settled:2,mercenary:{clients:{Rook:{attempts:2,completed:1}}}}).history,'1/2 encargos completados');
});
test('Helix signal exists only after valid recovered evidence and reflects recorded choice',()=>{
 assert.equal(narrativeSignal({mercenary:{reputation:100}}),null);
 const wallet={settled:5,mercenary:{story:{helix:{run:4}}}};
 assert.equal(narrativeSignal(wallet).status,'DECISIÓN PENDIENTE');
 wallet.mercenary.story.helix.choice='cipher';
 assert.equal(narrativeSignal(wallet).status,'CONTINUACIÓN PENDIENTE');
 wallet.mercenary.story.helix.completedRun=5;
 assert.equal(narrativeSignal(wallet).status,'EXPEDIENTE RESUELTO');
 wallet.mercenary.story.helix.run=7;
 assert.equal(narrativeSignal(wallet),null);
});

test('recent client history includes only settled jobs of the selected client',()=>{
 const wallet={settled:4,mercenary:{clients:{Rook:{attempts:2,completed:1,recent:[
 {id:'rook-docks',run:4,success:false,paid:0},
 {id:'mantis-helix',run:3,success:true,paid:300},
 {id:'rook-warehouse',run:2,success:true,paid:90}
 ]}}}};
 assert.deepEqual(clientRecentWork(wallet,'Rook'),[
 {title:'Manifiesto de carga',success:false,paid:0},
 {title:'Documentación extraviada',success:true,paid:90}
 ]);
 assert.deepEqual(clientRecentWork(wallet,'Mantis'),[]);
 assert.deepEqual(clientRecentWork({mercenary:{reputation:100}},'Rook'),[]);
});

test('contract transmission announces only durable settlement and actual new offers',()=>{
 const id='rook-warehouse',before={issued:1,settled:0,mercenary:{reputation:0,active:{id,run:1}}};
 const record={issued:1,settled:1,mercenary:{reputation:3,closed:{[id]:{id,run:1,success:true,paid:90}}}};
 const result={accepted:true,record};
 const message=contractOutcomeTransmission(before,result,id,1);
 assert.equal(message.success,true);
 assert.equal(message.title,'CONTRATO CUMPLIDO');
 assert.deepEqual(message.newJobs,['rook-docks','rook-warehouse-mark','rook-club-locked']);
 assert.match(message.message,/Manifiesto de carga/);
 assert.equal(contractOutcomeTransmission(before,{accepted:false,record},id,1),null);
 assert.equal(contractOutcomeTransmission(before,result,id,2),null);
 assert.equal(contractOutcomeTransmission(record,result,id,1),null);
 assert.equal(contractOutcomeTransmission(before,result,null,1),null);
 const failed={...record,mercenary:{reputation:0,closed:{[id]:{id,run:1,success:false,paid:0}}}};
 const failure=contractOutcomeTransmission(before,{accepted:true,record:failed},id,1);
 assert.equal(failure.success,false);
 assert.equal(failure.title,'CONTRATO FALLIDO');
 assert.deepEqual(failure.newJobs,['rook-docks','rook-warehouse-mark','rook-club-locked']);
});
test('contract transmission never announces an already available offer as new',()=>{
 const id='rook-warehouse',before={issued:5,settled:4,mercenary:{reputation:100,active:{id,run:5}}};
 const record={issued:5,settled:5,mercenary:{reputation:100,closed:{[id]:{id,run:5,success:true,paid:90}}}};
 const result=contractOutcomeTransmission(before,{accepted:true,record},id,5);
 assert.deepEqual(result.newJobs,[]);
 assert.match(result.message,/archivado/);
});
