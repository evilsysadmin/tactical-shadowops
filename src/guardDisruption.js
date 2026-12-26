// Abstract turn-based RPG status. It suppresses only the optional reposition
// action for one enemy phase; it is not an anatomical or real-world model.
export function guardDisrupted(guard,round){
 return guard?.hp>0&&Number.isSafeInteger(round)&&round>0&&guard.disruptedRound===round;
}
export function applyGuardDisruption(guard,round){
 if(!(guard?.hp>0)||!Number.isSafeInteger(round)||round<1)return false;
 guard.disruptedRound=round;return true;
}
export function applyCriticalDisruption(guard,round,critical){
 return critical===true&&applyGuardDisruption(guard,round);
}
export function expireGuardDisruption(guard,round){
 if(Object.hasOwn(guard,'pinnedRound')&&guard.pinnedRound!==round)delete guard.pinnedRound;
 if(Object.hasOwn(guard,'disruptedRound')&&!guardDisrupted(guard,round))delete guard.disruptedRound;
}
