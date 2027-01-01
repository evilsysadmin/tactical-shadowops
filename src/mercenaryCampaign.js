// Read-only contract board over the canonical campaign. No second wallet,
// campaign save, payout or synthetic reputation. Campaign deployment stays
// with its existing controller until the mission payment adapter is ready.
// Presentation is parameterised by campaign descriptor so the hub can show
// whichever investigation the player has selected.
import {CAMPAIGN_STAGES,nextCampaignStage,campaignFollowup,campaignHandoff,sanitizeCampaign,BLACK_LEDGER} from './campaign.js';
import {STREET_REPUTATION_LIMIT} from './encounterTier.js';
import {helixDossier} from './mercenaryNarrative.js';
// Black Ledger does not hire nobodies. A campaign never attempted waits for
// the reputation earned on underworld work; one already begun is never locked.
export const CAMPAIGN_REPUTATION=STREET_REPUTATION_LIMIT;
export function campaignLocked(record,wallet,camp=BLACK_LEDGER){
 const reputation=Number.isSafeInteger(wallet?.mercenary?.reputation)?wallet.mercenary.reputation:0;
 if(nextCampaignStage(record,camp)!==0||sanitizeCampaign(record,camp)[0].attempts>0)return null;
 if(camp.id!==BLACK_LEDGER.id){
  // The second investigation is pulled open by the Biolab copy, not by fame.
  if(helixDossier(wallet))return null;
  return {copy:true,reputation,required:CAMPAIGN_REPUTATION};
 }
 // The Biolab copy names the plot; street reputation only brings the anonymous
 // contact, a routine contract that turns out to be the investigation.
 if(reputation>=CAMPAIGN_REPUTATION||helixDossier(wallet))return null;
 return {reputation,required:CAMPAIGN_REPUTATION};
}

export const QUIET_RADIO='Estática y nada más. Nadie os llama todavía.';
// The first contact is just another job. Until the Biolab copy or the first
// completed chapter, nothing on the table names the investigation.
export const CAMPAIGN_COVER=Object.freeze({
 title:'Un encargo más',
 brief:'Un intermediario anónimo paga por recuperar un expediente del laboratorio Helix. Un trabajo de recuperación, nada más. Lo que haya dentro no es asunto vuestro.',
 thread:'Un intermediario anónimo pregunta por vosotros · Helix',
 sender:'Canal anónimo',
 subtitle:'Trabajo de recuperación',
 message:'Alguien paga por recuperar un expediente de un laboratorio. Nada personal: entrad, coged la carpeta y salid. Lo que haya dentro no es asunto vuestro.',
 status:'Encargo anónimo · Recuperación en Helix',
 action:'Aceptar encargo',
 report:'ENCARGO ANÓNIMO · INFORME DE CAMPO'
});
export function campaignCover(record,wallet,camp=BLACK_LEDGER){
 return mercenaryBoard(record,wallet,camp).cover?CAMPAIGN_COVER:null;
}
export function mercenaryBoard(record,wallet,camp=BLACK_LEDGER){
 const stage=nextCampaignStage(record,camp);
 const balance=Number.isSafeInteger(wallet?.balance)&&wallet.balance>=0?wallet.balance:null;
 if(stage!==null){
  const entry=camp.stages[stage];
  const locked=campaignLocked(record,wallet,camp);
  const cover=!locked&&stage===0&&camp.id===BLACK_LEDGER.id&&!helixDossier(wallet);
  return {balance,kind:'main',stage,scenario:entry.scenario,title:cover?CAMPAIGN_COVER.title:entry.name,brief:cover?CAMPAIGN_COVER.brief:entry.brief,...(locked?{locked}:{}),...(cover?{cover:true}:{})};
 }
 const route=campaignFollowup(record,camp);
 if(route&&!route.completed)return {balance,kind:'followup',scenario:route.scenario,title:route.name,brief:route.brief,client:route.recipient==='cipher'?'Cipher':'Iris'};
 const handoff=campaignHandoff(record,camp);
 return {balance,kind:handoff&&!handoff.recipient?'decision':'complete'};
}

// The hideout keeps the selected investigation visible without revealing locked chapters.
export function campaignThread(record,wallet,camp=BLACK_LEDGER){
 const board=mercenaryBoard(record,wallet,camp);
 if(board.locked){
  if(board.locked.copy)return 'Expediente reservado · la copia de Biolab abre esta investigación.';
  return 'Canal pendiente · '+board.locked.reputation+'/'+board.locked.required+' de reputación. Nadie pregunta por vosotros todavía.';
 }
 if(board.kind==='main'){
  if(board.cover)return CAMPAIGN_COVER.thread;
  const reputation=Number.isSafeInteger(wallet?.mercenary?.reputation)?wallet.mercenary.reputation:0;
  const viaHelix=camp.id===BLACK_LEDGER.id&&board.stage===0&&reputation<CAMPAIGN_REPUTATION&&helixDossier(wallet);
  return (viaHelix?'La copia de Biolab abre el expediente · ':'')+camp.name+' · Capítulo '+(board.stage+1)+'/'+camp.stages.length+' · '+board.title;
 }
 if(board.kind==='followup')return camp.name+' · Epílogo · '+board.title;
 if(board.kind==='decision')return camp.name+' · Decidir el destino de las pruebas';
 return camp.name+' · Expediente cerrado';
}
