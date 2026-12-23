error: could not lock config file /home/sysadmin/.gitconfig: Read-only file system
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {recommendedSideJob, sideJobOffers} from '../src/mercenarySideJobs.js';

test('la recomendación utiliza ofertas disponibles y empieza por el primer nivel',()=>{
 const job=recommendedSideJob({});
 assert.equal(job.id,'rook-warehouse');
 assert.ok(sideJobOffers({}).some(offer=>offer.id===job.id));
});

test('prioriza encargos sin exclusividad y no devuelve contratos cerrados',()=>{
 const record={issued:1,settled:1,mercenary:{reputation:20,closed:{'rook-warehouse':{id:'rook-warehouse',run:1,success:true,paid:90}}}};
 const job=recommendedSideJob(record);
 assert.notEqual(job.id,'rook-warehouse');
 assert.equal(job.conflictGroup,undefined);
 assert.ok(sideJobOffers(record).some(offer=>offer.id===job.id));
});
