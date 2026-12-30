// Where a round lands leaves its mark, on either side. An arm spoils the aim,
// a leg slows whoever walks on it, and a bad one in the chest keeps bleeding.
// Fictional tabletop balance only: no real anatomy.
export const LIMB=Object.freeze({most:2,aim:9,pace:.25,speed:12,bleed:6,rivalBleed:8,spare:10});
const level=n=>Number.isSafeInteger(n)&&n>0?Math.min(LIMB.most,n):0;
export function normalizeLimbs(raw){
 const arms=level(raw?.arms),legs=level(raw?.legs),bleeding=raw?.bleeding===true;
 return arms||legs||bleeding?{...(arms?{arms}:{}),...(legs?{legs}:{}),...(bleeding?{bleeding:true}:{})}:null;
}
// A critical counts twice on a limb. Only a critical opens the chest.
export function limbsAfter(raw,zone,critical=false){
 const now=normalizeLimbs(raw)??{};
 if(zone==='arms'||zone==='legs')return {...now,[zone]:Math.min(LIMB.most,level(now[zone])+(critical?2:1))};
 return zone==='torso'&&critical?{...now,bleeding:true}:normalizeLimbs(raw);
}
export const aimWound=unit=>level(unit?.limbs?.arms)*LIMB.aim;
export const legPace=unit=>1-level(unit?.limbs?.legs)*LIMB.pace;
export const legSpeed=unit=>level(unit?.limbs?.legs)*LIMB.speed;
export const isBleeding=unit=>unit?.hp>0&&unit.limbs?.bleeding===true;
export const isMarked=unit=>normalizeLimbs(unit?.limbs)!==null;
const WORDS=Object.freeze({arms:['','Brazo tocado','Brazo inútil'],legs:['','Cojea','Pierna rota']});
export const limbWords=unit=>[isBleeding(unit)?'Sangra':'',WORDS.arms[level(unit?.limbs?.arms)],WORDS.legs[level(unit?.limbs?.legs)]].filter(Boolean);
// How often a rival places one that hurts: the head when the round went there,
// a lucky one anywhere else. Green ones hardly ever do.
export const RIVAL_CRITICAL=Object.freeze({rookie:[20,1],veteran:[50,4],elite:[80,8]});
export function rivalHit(rank,zone,roll){
 const [head,luck]=RIVAL_CRITICAL[rank]??RIVAL_CRITICAL.veteran,critical=roll<(zone==='head'?head:luck);
 return {critical,zone:zone==='head'&&!critical?'torso':zone};
}
// Nobody in good shape goes down to one lucky round: there is always a moment to react.
export const sparedDamage=(unit,damage)=>unit.hp*2>=(unit.maxHp??100)?Math.min(damage,Math.max(0,unit.hp-LIMB.spare)):damage;
