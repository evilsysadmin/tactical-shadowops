// Read-only contract board over the canonical campaign. No second wallet,
// campaign save, payout or synthetic reputation. Campaign deployment stays
// with its existing controller until the mission payment adapter is ready.
import {CAMPAIGN_STAGES,nextCampaignStage,campaignFollowup,campaignHandoff,sanitizeCampaign} from './campaign.js';
import {STREET_REPUTATION_LIMIT} from './encounterTier.js';
import {helixDossier} from './mercenaryNarrative.js';
// Black Ledger does not hire nobodies. A campaign never attempted waits for
// the reputation earned on underworld work; one already begun is never locked.
export const CAMPAIGN_REPUTATION=STREET_REPUTATION_LIMIT;
export function campaignLocked(record,wallet){
 const reputation=Number.isSafeInteger(wallet?.mercenary?.reputation)?wallet.mercenary.reputation:0;
 // The Biolab copy names the plot; street reputation only brings the anonymous
 // contact, a routine contract that turns out to be the investigation.
 if(nextCampaignStage(record)!==0||sanitizeCampaign(record)[0].attempts>0||reputation>=CAMPAIGN_REPUTATION||helixDossier(wallet))return null;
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
export function campaignCover(record,wallet){
 return mercenaryBoard(record,wallet).cover?CAMPAIGN_COVER:null;
}
export function mercenaryBoard(record,wallet){
 const stage=nextCampaignStage(record);
 const balance=Number.isSafeInteger(wallet?.balance)&&wallet.balance>=0?wallet.balance:null;
 if(stage!==null){
  const entry=CAMPAIGN_STAGES[stage];
  const locked=campaignLocked(record,wallet);
  const cover=!locked&&stage===0&&!helixDossier(wallet);
  return {balance,kind:'main',stage,scenario:entry.scenario,title:cover?CAMPAIGN_COVER.title:entry.name,brief:cover?CAMPAIGN_COVER.brief:entry.brief,...(locked?{locked}:{}),...(cover?{cover:true}:{})};
 }
 const route=campaignFollowup(record);
 if(route&&!route.completed)return {balance,kind:'followup',scenario:route.scenario,title:route.name,brief:route.brief,client:route.recipient==='cipher'?'Cipher':'Iris'};
 const handoff=campaignHandoff(record);
 return {balance,kind:handoff&&!handoff.recipient?'decision':'complete'};
}

// The hideout keeps the main investigation visible without revealing locked chapters.
export function campaignThread(record,wallet){
 const board=mercenaryBoard(record,wallet);
 if(board.locked)return 'Canal pendiente · '+board.locked.reputation+'/'+board.locked.required+' de reputación. Nadie pregunta por vosotros todavía.';
 if(board.kind==='main'){
  if(board.cover)return CAMPAIGN_COVER.thread;
  const reputation=Number.isSafeInteger(wallet?.mercenary?.reputation)?wallet.mercenary.reputation:0;
  const viaHelix=board.stage===0&&reputation<CAMPAIGN_REPUTATION&&helixDossier(wallet);
  return (viaHelix?'La copia de Biolab abre el expediente · ':'')+'Black Ledger · Capítulo '+(board.stage+1)+'/'+CAMPAIGN_STAGES.length+' · '+board.title;
 }
 if(board.kind==='followup')return 'Black Ledger · Epílogo · '+board.title;
 if(board.kind==='decision')return 'Black Ledger · Decidir el destino de las pruebas';
 return 'Black Ledger · Expediente cerrado';
}
