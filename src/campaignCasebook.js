import {CAMPAIGN_STAGES,sanitizeCampaign,campaignFollowup,campaignEvidenceSummary,campaignEpilogue,campaignHandoff} from './campaign.js';
import {mercenaryBoard} from './mercenaryCampaign.js';
import {SIDE_JOBS,closedSideJobFiles,sideJobOffers,patronFallouts,sideJobConflict,campaignFallout} from './mercenarySideJobs.js';
import {helixDossier,HELIX_FOLLOWUPS} from './mercenaryNarrative.js';
import {FERRAN_JOBS} from './ferran.js';
import {campaignAftermath} from './campaignAftermath.js';
const JOBS=new Map(SIDE_JOBS.map(j=>[j.id,j]));
const evidenceText={secured:'Prueba secundaria recuperada',missed:'Prueba secundaria perdida',unavailable:'Sin prueba secundaria disponible'};
function jobRow(id,archive,available){
 const job=JOBS.get(id),closed=archive.get(id),offer=available.get(id);
 if(!job)return null;
 if(closed?.success)return {id,title:job.title,state:'complete',text:'Entregado a '+job.client+' · operación '+closed.run};
 if(offer)return {id,title:job.title,state:'available',text:(closed?'Reintento disponible · ':'')+job.client+' · '+offer.pay+' €',launch:true};
 if(closed)return {id,title:job.title,state:'failed',text:job.retryable?'Retirada registrada · espera una nueva oportunidad.':'Encargo fallido · operación '+closed.run};
 return null;
}
// All progress and consequences come from the canonical campaign and paid-run
// ledger. A failed operation cannot fabricate a clue, client or chapter.
export function campaignCasebook(campaign,wallet){
 const state=sanitizeCampaign(campaign),board=mercenaryBoard(state,wallet),archive=new Map(closedSideJobFiles(wallet).map(row=>[row.id,row])),available=new Map(sideJobOffers(wallet).map(job=>[job.id,job]));
 const chapters=state.map((row,i)=>({title:row.completed||!board.locked&&board.kind==='main'&&board.stage===i?CAMPAIGN_STAGES[i].name:'Clasificado',state:row.completed?'complete':!board.locked&&board.kind==='main'&&board.stage===i?'available':'locked',text:row.completed?(evidenceText[row.evidence]??'Prueba sin registro')+' · '+row.attempts+' intento'+(row.attempts===1?'':'s'):row.attempts?'Intentos: '+row.attempts:'',...(board.kind==='main'&&board.stage===i&&!board.locked?{main:'main'}:{})}));
 const followup=campaignFollowup(state),handoff=campaignHandoff(state),summary=campaignEvidenceSummary(state);
 if(followup)chapters.push({title:followup.name,state:followup.completed?'complete':'available',text:followup.completed?campaignEpilogue(state):'Contacto: '+(followup.recipient==='cipher'?'Cipher':'Iris'),...(!followup.completed?{main:'followup'}:{})});
 const cases=[];
 const first=jobRow('rook-warehouse',archive,available),dockRoot=jobRow('rook-docks',archive,available),dock=sideJobConflict(wallet,'rook-dock-ledger');
 if(first||dockRoot){const rows=[first,dockRoot].filter(Boolean);if(dockRoot?.state==='complete'){
  const chosen=dock?.chosen;
  if(chosen){const prefix=chosen.startsWith('rook')?'rook':'cipher';for(const id of [chosen,prefix+'-dock-ledger-followup',prefix==='rook'?'rook-rail-cut':'cipher-rail-proof',prefix+'-garage-witness']){const row=jobRow(id,archive,available);if(!row)break;rows.push(row);if(row.state!=='complete')break;}}
  else for(const id of ['rook-dock-ledger','cipher-dock-ledger']){const row=jobRow(id,archive,available);if(row)rows.push(row);}
 }cases.push({title:'La ruta de los manifiestos',text:dock?.chosen?'Compromiso con '+JOBS.get(dock.chosen).client+'.':'Dos compradores buscan identificar la misma ruta de carga.',rows});}
 const helix=helixDossier(wallet);if(helix){const rows=[{title:'La copia de Biolab',state:'complete',text:'Recuperada en la operación '+helix.run}];const branch=HELIX_FOLLOWUPS.find(j=>j.branch===helix.choice),row=branch&&jobRow(branch.id,archive,available);if(row)rows.push(row);cases.push({title:'El expediente Helix',text:helix.choice?'Decisión registrada · '+(branch?.client??'Contacto privado'):'La copia contradice el encargo de Mantis. Hay que decidir qué hacer con ella.',rows});}
 const ferran=[];for(const job of FERRAN_JOBS){const row=jobRow(job.id,archive,available);if(!row)break;ferran.push(row);if(row.state!=='complete')break;}if(ferran.length)cases.push({title:'Los favores de Ferran',text:'Una cadena de favores. Las decisiones tomadas permanecen en el expediente.',rows:ferran});
 const recovery=[...available.values()].find(j=>j.odd),cf=campaignFallout(wallet);
 return {main:{title:board.locked?'Canal pendiente':board.cover?board.title:'Black Ledger',text:board.locked?'Reputación '+board.locked.reputation+'/'+board.locked.required+' para que alguien pregunte por vosotros.':handoff&&!handoff.recipient?'Decisión pendiente: entrega de las pruebas.':summary.complete?'Expediente principal recuperado.':board.brief,rows:chapters},cases,recovery:recovery?{id:recovery.id,title:recovery.title,text:recovery.pay+' € · Encargos de poca monta, siempre renovables.',launch:true}:null,fallouts:[...patronFallouts(wallet).filter(f=>f.triggered).map(f=>({title:f.client,text:f.message})),...(cf?.triggered?[{title:cf.client,text:cf.message}]:[])],aftermath:campaignAftermath(campaign,wallet)};
}
