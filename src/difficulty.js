export const normalizeDifficulty=value=>['high-alert','scarce-resources','timed-extraction'].includes(value)?value:'standard';
export const alertDifficultyFactor=value=>normalizeDifficulty(value)==='high-alert'?1.25:1;
export const difficultyRecordSuffix=value=>({standard:'','high-alert':'.alert','scarce-resources':'.scarce','timed-extraction':'.timed'})[normalizeDifficulty(value)];
export const difficultyLabel=value=>({standard:'','high-alert':'Alerta elevada','scarce-resources':'Recursos escasos','timed-extraction':'Extracción contrarreloj'})[normalizeDifficulty(value)];
export const difficultyDetail=(value,mode)=>({standard:'','high-alert':'detección +25%','scarce-resources':'reserva inicial de munición −50%','timed-extraction':mode==='turns'?'24 rondas para extraer':'180 s de simulación para extraer'})[normalizeDifficulty(value)];
export const deploymentReserve=(reserve,difficulty)=>normalizeDifficulty(difficulty)==='scarce-resources'?Math.floor(reserve/2):reserve;

// Only simulation time or completed rounds count; planning and pause are free.
export const EXTRACTION_LIMIT=Object.freeze({turns:24,realtime:180});
export function extractionRemaining(state){
 if(normalizeDifficulty(state.difficulty)!=='timed-extraction')return null;
 return state.mode==='turns'?Math.max(0,EXTRACTION_LIMIT.turns-(state.turn.round-1)):Math.max(0,EXTRACTION_LIMIT.realtime-state.time);
}
export function extractionCountdown(state){
 const left=extractionRemaining(state);if(left===null)return '';
 return state.mode==='turns'?'EXTRACCIÓN · '+left+' RONDAS': 'EXTRACCIÓN · '+Math.floor(Math.ceil(left)/60)+':'+String(Math.ceil(left)%60).padStart(2,'0');
}
