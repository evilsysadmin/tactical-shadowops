import {clientHistory,sideJobClosure} from './mercenarySideJobs.js';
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
 return {...profile,voice:relationship?.message??clientMemoryVoice(wallet,job.client)?.message??profile.voice,history:history?history.completed+'/'+history.attempts+' encargos completados':'Sin encargos previos registrados',conditions:contractRequirements(job),continuation:!!job.branch};
}
export function narrativeSignal(wallet){
 const dossier=helixDossier(wallet);
 if(!dossier)return null;
 const job=HELIX_FOLLOWUPS.find(j=>j.branch===dossier.choice),closed=job&&sideJobClosure(wallet,job.id);
 if(closed&&!closed.success)return {title:dossier.title,status:'CONTINUACIÓN FALLIDA',message:'El encargo de seguimiento ha quedado cerrado sin cumplir sus condiciones. Consulta el expediente.',action:'Abrir expediente'};
 return {title:dossier.title,status:!dossier.choice?'DECISIÓN PENDIENTE':dossier.completedRun?'EXPEDIENTE RESUELTO':'CONTINUACIÓN PENDIENTE',message:!dossier.choice?'La inteligencia extraída contradice el briefing de Mantis. Hay que decidir quién recibe la copia.':dossier.completedRun?'Consulta las respuestas de los clientes en el expediente.':'Tu decisión ha abierto un nuevo encargo.',action:!dossier.choice?'Examinar pruebas':'Abrir expediente'};
}
