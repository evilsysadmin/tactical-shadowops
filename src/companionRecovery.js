import {serviceIdentity} from './operativeIdentity.js';
import {normalizeCompanions} from './companionHistory.js';
export const COMPANION_RECOVERY_HP=5;
// Only reciprocal, identity-bound evidence; legacy totals are not enough.
export function companionRecoveryPair(agents,career){
 if(!Array.isArray(agents)||agents.length!==2)return null;
 const ids=agents.map(serviceIdentity);
 if(ids.some(id=>!id)||ids[0]===ids[1])return null;
 const rows=ids.map((id,i)=>normalizeCompanions(Object.hasOwn(career??{},id)?career[id]?.companions:null).find(r=>r.serviceId===ids[1-i]));
 if(rows.some(r=>!r||r.successes<3))return null;
 const [a,b]=rows;
 if(!(Math.min(a.revived,b.revivedBy)>0||Math.min(b.revived,a.revivedBy)>0||Math.min(a.carriedOut,b.carriedBy)>0||Math.min(b.carriedOut,a.carriedBy)>0))return null;
 return {ids:ids.slice().sort(),used:false};
}
export function prepareCompanionRecovery(state,career){
 const pair=state.mode==='turns'?companionRecoveryPair(state.agents,career):null;
 if(pair)state.companionRecovery=pair;
 else delete state.companionRecovery;
}
export function companionRecoveryBonus(state,actor,target){
 const pair=state?.companionRecovery;
 if(state?.mode!=='turns'||!pair||pair.used!==false||!Array.isArray(pair.ids)||pair.ids.length!==2)return 0;
 const ids=[serviceIdentity(actor),serviceIdentity(target)].sort();
 return ids[0]&&ids[1]&&ids[0]!==ids[1]&&ids.every((id,i)=>id===pair.ids[i])?COMPANION_RECOVERY_HP:0;
}
