import {clientHistory,sideJobClosure,SIDE_JOBS,deskJobs,sideJobOffers,disputedPatronFallout} from './mercenarySideJobs.js';
import {contractRequirements} from './mercenaryContractRequirements.js';
import {clientMemoryVoice} from './clientMemoryVoice.js';
import {helixDossier,helixClientRelationship,HELIX_FOLLOWUPS} from './mercenaryNarrative.js';

// Authored fictional communications, never presented as observed player history.
// Only the currently unlocked stage or offered contract is projected by the hub.
const chapters=Object.freeze([
 {subtitle:'El origen del expediente',sender:'Canal anónimo',message:'Hay un expediente en Helix que no debería salir del laboratorio. Necesito que llegue a otras manos antes de que alguien decida destruirlo.'},
 {subtitle:'Seguir el dinero',sender:'Canal anónimo',message:'El laboratorio era solo el principio. En el Banco Aurelia hay un archivo financiero que puede relacionar los nombres con las transferencias.'},
 {subtitle:'La última entrega',sender:'Canal anónimo',message:'El rastro acaba en Muelle 9. Recuperad el último expediente. Después tendremos que decidir qué hacer con lo que sabemos.'}
].map(Object.freeze));
const clients=Object.freeze({
 Rook:Object.freeze({mark:'R',channel:'CANAL LOGÍSTICO',voice:'El trabajo se cobra cuando está hecho. Lo que saquéis de allí es cosa vuestra.'}),
 Mantis:Object.freeze({mark:'M',channel:'CANAL CORPORATIVO',voice:'El objetivo está especificado. Las preguntas que no figuran en el contrato no se remuneran.'}),
 Iris:Object.freeze({mark:'I',channel:'CANAL RESERVADO',voice:'Leed las condiciones con cuidado. El resultado importa tanto como la forma de conseguirlo.'}),
 Cipher:Object.freeze({mark:'C',channel:'CANAL CIFRADO',voice:'Necesito pruebas, no suposiciones. Traed exactamente lo que figura en el encargo.'})
});
export function storyDossierCopy(board){
 if(board?.kind==='main'&&Number.isInteger(board.stage))return chapters[board.stage]??null;
 if(board?.kind==='followup'&&clients[board.client])return {subtitle:'Consecuencias de la entrega',sender:board.client,message:board.brief};
 return null;
}
export function clientDossierCopy(job,wallet){
 if(!job||!Object.hasOwn(clients,job.client))return null;
 const profile=clients[job.client],history=clientHistory(wallet,job.client),relationship=helixClientRelationship(wallet,job.client);
 const fallout=disputedPatronFallout(wallet);
 return {...profile,voice:(fallout?.triggered&&fallout.client===job.client?fallout.message:null)??relationship?.message??clientMemoryVoice(wallet,job.client)?.message??profile.voice,history:history?history.completed+'/'+history.attempts+' encargos completados':'Sin encargos previos registrados',conditions:contractRequirements(job),continuation:!!job.branch};
}
export function narrativeSignal(wallet){
 const dossier=helixDossier(wallet);
 if(!dossier)return null;
 const job=HELIX_FOLLOWUPS.find(j=>j.branch===dossier.choice),closed=job&&sideJobClosure(wallet,job.id);
 if(closed&&!closed.success)return {title:dossier.title,status:'CONTINUACIÓN FALLIDA',message:'El encargo de seguimiento ha quedado cerrado sin cumplir sus condiciones. Consulta el expediente.',action:'Abrir expediente'};
 return {title:dossier.title,status:!dossier.choice?'DECISIÓN PENDIENTE':dossier.completedRun?'EXPEDIENTE RESUELTO':'CONTINUACIÓN PENDIENTE',message:!dossier.choice?'La inteligencia extraída contradice el briefing de Mantis. Hay que decidir quién recibe la copia.':dossier.completedRun?'Consulta las respuestas de los clientes en el expediente.':'Tu decisión ha abierto un nuevo encargo.',action:!dossier.choice?'Examinar pruebas':'Abrir expediente'};
}

// Only the canonical settled client ledger provides evidence of prior work.
export function clientRecentWork(wallet,client){
 return (clientHistory(wallet,client)?.recent??[]).map(entry=>({
  title:SIDE_JOBS.find(job=>job.id===entry.id)?.title??entry.id,
  success:entry.success,paid:entry.paid
 }));
}
export function createClientHistory(wallet,client,doc=document){
 const rows=clientRecentWork(wallet,client);if(!rows.length)return null;
 const details=doc.createElement('details');details.className='hub-client-communication client-recent-work';
 const summary=doc.createElement('summary');summary.textContent='Últimos encargos registrados';
 const list=doc.createElement('ul');
 for(const row of rows){
  const item=doc.createElement('li');
  item.textContent=row.title+' · '+(row.success?'Cumplido · '+row.paid+' CR cobrados':'Incumplido · sin pago');
  list.append(item);
 }
 details.append(summary,list);return details;
}

// A receipt is not a forecast. Only an accepted settlement with a matching
// durable closure can announce an outcome or newly available work.
export function contractOutcomeTransmission(before,result,id,run){
 if(!id||!result?.accepted||!Number.isSafeInteger(run)||run<1)return null;
 const closure=sideJobClosure(result.record,id);
 if(!closure||closure.run!==run||sideJobClosure(before,id))return null;
 const previous=new Set(sideJobOffers(before).map(job=>job.id));
 const newJobs=deskJobs(result.record).filter(job=>!previous.has(job.id));
 const fallout=disputedPatronFallout(result.record);
 const newFallout=fallout?.triggered&&fallout.triggerRun===run&&!disputedPatronFallout(before)?.triggered;
 const baseMessage=newJobs.length?'Nexo tiene nuevos expedientes disponibles: '+newJobs.map(job=>job.client+' · '+job.title).join('; ')+'.':closure.success?'Encargo liquidado. El expediente queda archivado.':'Encargo cerrado sin remuneración contractual. El expediente queda archivado.';
 return {success:closure.success,title:closure.success?'CONTRATO CUMPLIDO':'CONTRATO FALLIDO',
  message:baseMessage+(newFallout?' · TRANSMISIÓN DE '+fallout.client.toUpperCase()+': «'+fallout.message+'»':''),
  newJobs:newJobs.map(job=>job.id)};
}
