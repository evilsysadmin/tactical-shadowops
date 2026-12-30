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

test('una escuadra nueva que vuelve malherida oye primero hablar de algo pequeño',()=>{
 const hurt={issued:1,settled:1,mercenaryWounds:{Vega:55,Echo:10},mercenary:{reputation:0,closed:{'rook-warehouse':{id:'rook-warehouse',run:1,success:false,paid:0}}}};
 assert.equal(recommendedSideJob(hurt).odd,true);
 assert.ok(!recommendedSideJob({...hurt,mercenaryWounds:{Vega:0,Echo:10}}).odd,'curada, vuelve el trabajo de verdad');
 assert.ok(!recommendedSideJob({...hurt,mercenary:{...hurt.mercenary,reputation:20}}).odd,'con nombre, decide el jugador');
});
