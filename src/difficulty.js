export const normalizeDifficulty=value=>['high-alert','scarce-resources'].includes(value)?value:'standard';
export const alertDifficultyFactor=value=>normalizeDifficulty(value)==='high-alert'?1.25:1;
export const difficultyRecordSuffix=value=>({standard:'','high-alert':'.alert','scarce-resources':'.scarce'})[normalizeDifficulty(value)];
export const difficultyLabel=value=>({standard:'','high-alert':'Alerta elevada','scarce-resources':'Recursos escasos'})[normalizeDifficulty(value)];
export const difficultyDetail=value=>({standard:'','high-alert':'detección +25%','scarce-resources':'reserva inicial de munición −50%'})[normalizeDifficulty(value)];
export const deploymentReserve=(reserve,difficulty)=>normalizeDifficulty(difficulty)==='scarce-resources'?Math.floor(reserve/2):reserve;
