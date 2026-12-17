// An authored fictional scenario event, not an actual breaker interaction.
export function activePowerEvent(state){
 const e=state?.powerEvent,r=state?.turn?.round;
 return state?.mode==='turns'&&e&&Number.isSafeInteger(r)&&r>=e.startRound&&r<e.endRound?e:null;
}
export function powerEventNotice(state){
 const e=state?.powerEvent,r=state?.turn?.round;
 if(state?.mode!=='turns'||!e)return '';
 return r===e.startRound?'Avería ambiental: '+e.label+' sin iluminación hasta la ronda '+e.endRound+'.':r===e.endRound?'Avería ambiental resuelta: '+e.label+'. Los circuitos intervenidos siguen en su estado anterior.':'';
}
