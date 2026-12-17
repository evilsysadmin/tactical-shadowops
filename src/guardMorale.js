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
