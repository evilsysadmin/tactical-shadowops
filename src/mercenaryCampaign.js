// Read-only contract board over the canonical campaign. No second wallet,
// campaign save, payout or synthetic reputation. Campaign deployment stays
// with its existing controller until the mission payment adapter is ready.
import {CAMPAIGN_STAGES,nextCampaignStage,campaignFollowup,campaignHandoff} from './campaign.js';

const clients=['Cipher','Cipher','Cipher'];
export function mercenaryBoard(record,wallet){
 const stage=nextCampaignStage(record);
 const balance=Number.isSafeInteger(wallet?.balance)&&wallet.balance>=0?wallet.balance:null;
 if(stage!==null){
  const entry=CAMPAIGN_STAGES[stage];
  return {balance,kind:'main',stage,scenario:entry.scenario,title:entry.name,brief:entry.brief,client:clients[stage]};
 }
 const route=campaignFollowup(record);
 if(route&&!route.completed)return {balance,kind:'followup',scenario:route.scenario,title:route.name,brief:route.brief,client:route.recipient==='cipher'?'Cipher':'Iris'};
 const handoff=campaignHandoff(record);
 return {balance,kind:handoff&&!handoff.recipient?'decision':'complete'};
}
