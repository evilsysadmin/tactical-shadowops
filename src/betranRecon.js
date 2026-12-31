import {sideJobOffers} from './mercenarySideJobs.js';
import {jobRoute} from './jobExpenses.js';
export const BETRAN_RECON_PRICE=25;
// The police contact's files cover domestic, named contract sites. They reveal
// static installation details and likely response time, never live people.
export function betranReconJobs(wallet){return sideJobOffers(wallet).filter(job=>!job.odd&&!(jobRoute(job)?.watch>0));}
export function normalizeBetranRecon(raw,issued){
 return raw&&raw.issued===issued&&typeof raw.jobId==='string'&&raw.jobId.length<=100&&typeof raw.scenario==='string'&&raw.scenario.length<=100?{issued,jobId:raw.jobId,scenario:raw.scenario}:null;
}
export function betranReconMatches(wallet,job){const dossier=normalizeBetranRecon(wallet?.betranRecon,wallet?.issued);return !!job&&dossier?.jobId===job.id&&dossier.scenario===job.scenario;}
export function betranMapMarkers(sim){
 if(!sim.state.betranRecon)return [];
 const groups=[['alarms','Alarma registrada'],['breakers','Cuadro registrado'],['terminals','Terminal registrado'],['computers','Ordenador registrado']];
 return groups.flatMap(([kind,label])=>(sim.state.security?.[kind]??[]).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<sim.w&&p.y>=0&&p.y<sim.h).map(p=>({x:p.x,y:p.y,label})));
}
export function betranBriefingText(sim){
 if(!sim.state.betranRecon)return '';
 const count=betranMapMarkers(sim).length,police=sim.state.police;
 return 'Betran · '+count+' dispositivos registrados en el plano. '+(police?'Si avisan a la policía, la respuesta estimada es de '+police.rounds+' turnos.':'No consta una patrulla de respuesta inmediata para este sitio.');
}
