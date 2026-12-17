// Lightweight fictional RPG morale: only currently perceived casualties count.
// No accumulated hidden meter, random panic, or new saved state.
export function guardShaken(guard,companions,visible){
 if(!(guard?.hp>0))return false;
 const required=guard.profile?.id==='patrol'?1:guard.profile?.id==='security'?2:Infinity;
 if(!Number.isFinite(required))return false;
 let count=0;
 for(const other of new Set(companions)){
  if(other!==guard&&other.hp===0&&!other.stashed&&visible(other)&&++count>=required)return true;
 }
 return false;
}

// A single fictional morale reaction per patrol, if no defensive move was chosen.
export function consumePatrolHesitation(guard,round,{shaken=false,disrupted=false}={}){
 if(guard?.profile?.id!=='patrol'||!(guard.hp>0)||!shaken||disrupted||guard.moraleHesitationRound!=null||!Number.isSafeInteger(round)||round<1)return false;
 guard.moraleHesitationRound=round;return true;
}
export const patrolHesitating=(guard,round)=>guard?.hp>0&&Number.isSafeInteger(round)&&guard.moraleHesitationRound===round;
