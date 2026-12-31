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
 // The Biolab copy pulls the thread open: a routine contract that turns out to
 // be the investigation. Street reputation remains the alternative way in.
 if(nextCampaignStage(record)!==0||sanitizeCampaign(record)[0].attempts>0||reputation>=CAMPAIGN_REPUTATION||helixDossier(wallet))return null;
 return {reputation,required:CAMPAIGN_REPUTATION};
}

export const QUIET_RADIO='Estática y nada más. Nadie os llama todavía.';
export function mercenaryBoard(record,wallet){
 const stage=nextCampaignStage(record);
 const balance=Number.isSafeInteger(wallet?.balance)&&wallet.balance>=0?wallet.balance:null;
 if(stage!==null){
  const entry=CAMPAIGN_STAGES[stage];
  const locked=campaignLocked(record,wallet);
  return {balance,kind:'main',stage,scenario:entry.scenario,title:entry.name,brief:entry.brief,...(locked?{locked}:{})};
 }
 const route=campaignFollowup(record);
 if(route&&!route.completed)return {balance,kind:'followup',scenario:route.scenario,title:route.name,brief:route.brief,client:route.recipient==='cipher'?'Cipher':'Iris'};
 const handoff=campaignHandoff(record);
 return {balance,kind:handoff&&!handoff.recipient?'decision':'complete'};
}

// The hideout keeps the main investigation visible without revealing locked chapters.
export function campaignThread(record,wallet){
 const board=mercenaryBoard(record,wallet);
 if(board.locked)return 'Investigación pendiente · '+board.locked.reputation+'/'+board.locked.required+' de reputación para abrir el canal.';
 if(board.kind==='main'){
  const reputation=Number.isSafeInteger(wallet?.mercenary?.reputation)?wallet.mercenary.reputation:0;
  const viaHelix=board.stage===0&&reputation<CAMPAIGN_REPUTATION&&helixDossier(wallet);
  return (viaHelix?'La copia de Biolab abre el expediente · ':'')+'Black Ledger · Capítulo '+(board.stage+1)+'/'+CAMPAIGN_STAGES.length+' · '+board.title;
 }
 if(board.kind==='followup')return 'Black Ledger · Epílogo · '+board.title;
 if(board.kind==='decision')return 'Black Ledger · Decidir el destino de las pruebas';
 return 'Black Ledger · Expediente cerrado';
}
