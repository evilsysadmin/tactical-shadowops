import {extraNerve} from './enemyRanks.js';
// Lightweight fictional RPG morale: only currently perceived casualties count.
// Cohesion is derived from current observations, never a hidden morale meter.
export function guardShaken(guard,companions,visible){
 if(!(guard?.hp>0))return false;
 // Street thugs break as easily as a patrol; a lieutenant never does.
 const id=guard.profile?.id,required=['patrol','thug','private-guard'].includes(id)?1:['security','gang-soldier','biker','soldier','militia','police'].includes(id)?2:Infinity;
 if(!Number.isFinite(required))return false;
 let losses=0,supported=false;
 for(const other of new Set(companions)){
  if(other===guard||other.stashed)continue;
  if(other.hp===0){
   if(visible(other))losses++;
  }else if(!supported&&other.hp>0&&['veteran','lieutenant','bodyguard','warlord'].includes(other.profile?.id)&&visible(other))supported=true;
 }
 // A visible veteran or gang lieutenant provides one bounded buffer, never immunity.
 return losses>=required+Number(supported)+extraNerve(guard);
}

// A single fictional morale reaction per patrol, if no defensive move was chosen.
export function consumePatrolHesitation(guard,round,{shaken=false,disrupted=false}={}){
 if(!['patrol','thug','private-guard'].includes(guard?.profile?.id)||!(guard.hp>0)||!shaken||disrupted||guard.moraleHesitationRound!=null||!Number.isSafeInteger(round)||round<1)return false;
 guard.moraleHesitationRound=round;return true;
}
export const patrolHesitating=(guard,round)=>guard?.hp>0&&Number.isSafeInteger(round)&&guard.moraleHesitationRound===round;
