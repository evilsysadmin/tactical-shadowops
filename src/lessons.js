// Nobody learns from what they could do asleep. A job is as good as the best
// rivals that make up at least a quarter of it, and each operative is measured
// against that on their own: the recruit learns where the veteran yawns.
const LEVEL=Object.freeze({rookie:1,veteran:3,elite:4});
export function jobLevel(guards){
 const met=(Array.isArray(guards)?guards:[]).filter(g=>g&&!g.outside&&Object.hasOwn(LEVEL,g.rank??''));
 // Fixtures and old saves have nobody ranked: those teach as they always did.
 if(!met.length)return null;
 return ['elite','veteran'].map(id=>met.filter(g=>g.rank===id||id==='veteran'&&g.rank==='elite').length*4>=met.length?LEVEL[id]:0).find(Boolean)||LEVEL.rookie;
}
export function lessonShare(rankIndex,guards){
 const level=jobLevel(guards),above=level===null?0:(Number.isSafeInteger(rankIndex)?rankIndex:0)-level;
 return above<=0?1:above===1?.5:0;
}
const YAWNS=Object.freeze(['«Esto ya lo hacía dormido.»','«Ni he sudado.»','«¿Para esto me despiertas?»','«Dinero fácil. Aprender, nada.»']);
export const yawn=ordinal=>YAWNS[(Number.isSafeInteger(ordinal)&&ordinal>0?ordinal:0)%YAWNS.length];
