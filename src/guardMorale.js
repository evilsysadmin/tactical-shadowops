// Lightweight fictional RPG morale: only currently perceived casualties count.
// Cohesion is derived from current observations, never a hidden morale meter.
export function guardShaken(guard,companions,visible){
 if(!(guard?.hp>0))return false;
 const required=guard.profile?.id==='patrol'?1:guard.profile?.id==='security'?2:Infinity;
 if(!Number.isFinite(required))return false;
 let losses=0,supported=false;
 for(const other of new Set(companions)){
  if(other===guard||other.stashed)continue;
  if(other.hp===0){
   if(visible(other))losses++;
  }else if(!supported&&other.hp>0&&other.profile?.id==='veteran'&&visible(other))supported=true;
 }
 // A visible veteran provides one bounded morale buffer, never immunity.
 return losses>=required+Number(supported);
}

// A single fictional morale reaction per patrol, if no defensive move was chosen.
export function consumePatrolHesitation(guard,round,{shaken=false,disrupted=false}={}){
 if(guard?.profile?.id!=='patrol'||!(guard.hp>0)||!shaken||disrupted||guard.moraleHesitationRound!=null||!Number.isSafeInteger(round)||round<1)return false;
 guard.moraleHesitationRound=round;return true;
}
export const patrolHesitating=(guard,round)=>guard?.hp>0&&Number.isSafeInteger(round)&&guard.moraleHesitationRound===round;
