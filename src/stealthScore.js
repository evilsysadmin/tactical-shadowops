// Original ambient suite: sparse phrases, changing harmony, deliberate silence.
// Each section spans 16 eighth notes at a fixed 72 BPM.
const sections=[
 [[40,52,55,59],[[3,64,.55],[11,67,.4]]],
 [[40,50,55,57],[[7,62,.42]]],
 [[36,48,55,64],[[1,60,.55],[10,64,.4]]],
 [[38,50,57,60],[]],
 [[40,52,55,62],[[5,67,.42],[13,62,.34]]],
 [[43,50,57,59],[[2,59,.4],[8,62,.5]]],
 [[45,52,55,60],[[9,64,.45]]],
 [[38,50,54,60],[[4,66,.32],[12,62,.34]]],
 [[40,52,57,59],[]],
 [[36,48,55,62],[[3,67,.38],[12,69,.34]]],
 [[43,50,55,59],[[6,71,.4],[14,67,.32]]],
 [[38,50,57,64],[[8,64,.44]]],
 [[33,45,52,60],[[2,60,.4],[10,57,.44]]],
 [[36,48,52,59],[]],
 [[40,47,55,62],[[5,59,.4],[13,64,.35]]],
 [[35,47,54,57],[[9,54,.36]]],
 [[40,52,55,59],[[1,67,.45],[9,64,.36]]],
 [[43,50,57,62],[[6,62,.35]]],
 [[36,48,55,64],[]],
 [[38,50,57,60],[[12,60,.37]]],
 [[45,52,55,59],[[4,59,.34],[11,57,.42]]],
 [[36,48,55,62],[[8,55,.38]]],
 [[35,47,54,57],[[3,54,.3],[13,59,.36]]],
 [[40,52,55,59],[]]
];
export const SCORE_STEPS=sections.length*16;
export const SCORE_INTERVAL=60/72/2;
export function scoreStep(step,intensity=0){
 const index=((step%SCORE_STEPS)+SCORE_STEPS)%SCORE_STEPS,section=Math.floor(index/16),beat=index%16,[chord,phrase]=sections[section];
 const event=phrase.find(n=>n[0]===beat),tension=Math.max(0,Math.min(1,intensity));
 return {chord:beat===0?chord:null,root:chord[0],note:event?.[1]??null,gain:event?.[2]??0,pan:section%2?.24:-.24,bass:beat===0&&section%4!==3?(.012+tension*.008):0};
}
