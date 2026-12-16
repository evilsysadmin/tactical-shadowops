import {campaignServiceIdentity} from './campaignIdentity.js';
// Evidence for a later explicit roster transition, not a transition itself.
// A failed mission alone is insufficient; an extracted downed agent survives.
export function finalizedServiceLosses(state){
 if(state?.phase!=='failed'||!Array.isArray(state.agents)||state.agents.length!==2)return [];
 const identities=state.agents.map(campaignServiceIdentity);
 if(identities.some(id=>!id)||new Set(identities).size!==identities.length)return [];
 if(state.agents.some(a=>!Number.isFinite(a.hp)||a.hp<0))return [];
 return state.agents.flatMap((a,i)=>{
  if(a.hp!==0)return [];
  if(a.downed===false&&a.bleed===null)return [{serviceId:identities[i],reason:'confirmed-death'}];
  if(a.downed===true&&state.aborted===true)return [{serviceId:identities[i],reason:'accepted-withdrawal'}];
  return [];
 });
}
