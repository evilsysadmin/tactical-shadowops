// An authored fictional scenario event, not an actual breaker interaction.
export function activePowerEvent(state){
 const e=state?.powerEvent,r=state?.turn?.round;
 return state?.mode==='turns'&&e&&Number.isSafeInteger(r)&&Number.isSafeInteger(e.startRound)&&Number.isSafeInteger(e.endRound)&&r>=e.startRound&&r<e.endRound?e:null;
}
export function powerEventNotice(state){
 const e=state?.powerEvent,r=state?.turn?.round;
 if(state?.mode!=='turns'||!e)return '';
 return r===e.startRound?'Avería ambiental: '+e.label+' sin iluminación hasta la ronda '+e.endRound+'.':r===e.endRound?'Avería ambiental resuelta: '+e.label+'. Los circuitos intervenidos siguen en su estado anterior.':'';
}

// Start the authored fictional reward event once when optional intel is collected.
export function startPowerEventOnIntel(state){
 const e=state?.powerEvent,r=state?.turn?.round;
 if(state?.mode!=='turns'||state.intel?.collected!==true||e?.trigger!=='intel'||e.startRound!=null||e.endRound!=null||!Number.isSafeInteger(r)||r<1||!Number.isSafeInteger(e.durationRounds)||e.durationRounds<1||!Number.isSafeInteger(r+e.durationRounds))return false;
 e.startRound=r;e.endRound=r+e.durationRounds;return true;
}
