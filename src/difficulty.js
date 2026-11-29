export const normalizeDifficulty=value=>value==='high-alert'?'high-alert':'standard';
export const alertDifficultyFactor=value=>normalizeDifficulty(value)==='high-alert'?1.25:1;
export const difficultyRecordSuffix=value=>normalizeDifficulty(value)==='high-alert'?'.alert':'';
