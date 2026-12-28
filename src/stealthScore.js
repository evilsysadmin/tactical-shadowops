// Original ambient suite: sparse phrases and deliberate silence.
// Each section spans 16 eighth notes at a fixed 72 BPM.
const sections=[
 [[3,64,.55],[11,67,.4]],
 [[7,62,.42]],
 [[1,60,.55],[10,64,.4]],
 [],
 [[5,67,.42],[13,62,.34]],
 [[2,59,.4],[8,62,.5]],
 [[9,64,.45]],
 [[4,66,.32],[12,62,.34]],
 [],
 [[3,67,.38],[12,69,.34]],
 [[6,71,.4],[14,67,.32]],
 [[8,64,.44]],
 [[2,60,.4],[10,57,.44]],
 [],
 [[5,59,.4],[13,64,.35]],
 [[9,54,.36]],
 [[1,67,.45],[9,64,.36]],
 [[6,62,.35]],
 [],
 [[12,60,.37]],
 [[4,59,.34],[11,57,.42]],
 [[8,55,.38]],
 [[3,54,.3],[13,59,.36]],
 []
];
export const SCORE_STEPS=sections.length*16;
export const SCORE_INTERVAL=60/72/2;
export function scoreStep(step){
 const index=((step%SCORE_STEPS)+SCORE_STEPS)%SCORE_STEPS,section=Math.floor(index/16),beat=index%16;
 const event=sections[section].find(n=>n[0]===beat);
 return {note:event?.[1]??null,gain:event?.[2]??0,pan:section%2?.24:-.24};
}
