// An optional game objective may have a deadline, expressed as the first
// unavailable player round. Legacy snapshots and realtime remain untimed.
export function intelRoundsRemaining(state){
 const intel=state?.intel,round=state?.turn?.round,deadline=intel?.expiresAtRound;
 if(state?.mode!=='turns'||!intel||intel.collected||!Number.isSafeInteger(round)||round<1||!Number.isSafeInteger(deadline)||deadline<2)return null;
 return Math.max(0,deadline-round);
}
export const intelExpired=state=>intelRoundsRemaining(state)===0;
// Optional intel can be disclosed by a fictional archive interaction.
export const intelHidden=state=>!!state?.intel?.revealDevice&&state.intel.collected!==true&&!state.security?.computers?.some(c=>c.id===state.intel.revealDevice&&c.hacked===true);
export const intelAvailable=state=>!!state?.intel&&!state.intel.collected&&!state.intel.carried&&!intelExpired(state)&&!intelHidden(state);
export function intelWindowNotice(state){
 const left=intelRoundsRemaining(state);
 return left===0&&state.turn.round===state.intel.expiresAtRound?'Ventana de inteligencia secundaria agotada. El objetivo principal sigue disponible.':left===3?'Inteligencia secundaria: quedan 3 rondas para recuperarla.':'';
}

// A single explicit game-device reward can extend an open opportunity.
export function extendIntelWindow(state,deviceId){
 const intel=state?.intel,left=intelRoundsRemaining(state);
 if(left===null||left<=0||intel.extensionUsed||!intel.extensionDevice||intel.extensionDevice!==deviceId)return false;
 intel.expiresAtRound+=3;intel.extensionUsed=true;return true;
}

// Start a fictional optional reward clock only on the first primary pickup.
export function startIntelWindowOnPrimary(state){
 const intel=state?.intel,round=state?.turn?.round,window=intel?.roundsAfterPrimary;
 if(state?.mode!=='turns'||!intel||intel.collected||intel.expiresAtRound!=null||!Number.isSafeInteger(round)||round<1||!Number.isSafeInteger(window)||window<4||!Number.isSafeInteger(round+window))return false;
 intel.expiresAtRound=round+window;return true;
}
