// An optional game objective may have a deadline, expressed as the first
// unavailable player round. Legacy snapshots and realtime remain untimed.
export function intelRoundsRemaining(state){
 const intel=state?.intel,round=state?.turn?.round,deadline=intel?.expiresAtRound;
 if(state?.mode!=='turns'||!intel||intel.collected||!Number.isSafeInteger(round)||round<1||!Number.isSafeInteger(deadline)||deadline<2)return null;
 return Math.max(0,deadline-round);
}
export const intelExpired=state=>intelRoundsRemaining(state)===0;
export const intelAvailable=state=>!!state?.intel&&!state.intel.collected&&!intelExpired(state);
export function intelWindowNotice(state){
 const left=intelRoundsRemaining(state);
 return left===0&&state.turn.round===state.intel.expiresAtRound?'Ventana de inteligencia secundaria agotada. El objetivo principal sigue disponible.':left===3?'Inteligencia secundaria: quedan 3 rondas para recuperarla.':'';
}
