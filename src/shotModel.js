// Gameplay estimates, not measured firearm accuracy or terminal ballistics.
// A world unit is not yet a calibrated metre; tune only against playtests.
import {AVERAGE_RECOIL} from './recoil.js';
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
export const COVER_HIT_PENALTY=35,AIM_BONUS=8;
// Rounds after the first in one volley drift; a gun that kicks less drifts less.
export const recoilPenalty=(recoil,round)=>round*recoil*.1;
// Shotguns: the spread forgives aim up close and wastes itself further out.
// A hit from inside this distance knocks the target off balance.
export const SCATTER=Object.freeze({hit:10,falloff:.25,hitLoss:7,knockdown:2.2});
// Next to the muzzle the whole load lands in one place.
export const POINT_BLANK=Object.freeze({tiles:1.5,damage:1.6});
export const knocksDown=(scatter,distance)=>scatter===true&&Number.isFinite(distance)&&distance<=SCATTER.knockdown;
// Bullets: past the best distance every two tiles cost 10 % of the damage and 7 points
// of chance, distance included. Pellets
// lose far more, every single tile (SCATTER). The player asked for these figures.
const DISTANCE_HIT=1.6;
export const PAST_OPTIMUM=Object.freeze({tiles:2,damage:.1,hit:7});
// Points of chance lost for standing further than the gun likes.
export const farPenalty=(distance,optimal,scatter=false)=>Number.isFinite(distance)&&Number.isFinite(optimal)?Math.round(Math.max(0,distance-optimal)*(scatter?SCATTER.hitLoss:PAST_OPTIMUM.hit/PAST_OPTIMUM.tiles)):0;
export function shotProfile({distance,optimal,handling=50,recoil=AVERAGE_RECOIL,skill=50,cover='none',crouched=false,aimed=false,round=0,modifier=0,scatter=false}){
 if(!Number.isFinite(distance)||distance<0||!Number.isFinite(optimal)||optimal<=0)return null;
 const h=Number.isFinite(handling)?clamp(handling,0,100):50;
 const s=Number.isFinite(skill)?clamp(skill,0,100):50;
 const beyond=Math.max(0,distance-optimal);
 const hitChance=cover==='full'?0:clamp(Math.round(90+(h-50)*.2+(s-50)*.4-distance*DISTANCE_HIT-beyond*((scatter?SCATTER.hitLoss:PAST_OPTIMUM.hit/PAST_OPTIMUM.tiles)-DISTANCE_HIT)-(cover==='partial'?COVER_HIT_PENALTY:0)+(crouched?3:0)+(aimed?AIM_BONUS:0)-recoilPenalty(recoil,round)+(scatter&&!beyond?SCATTER.hit:0)+modifier),5,95);
 // Provisional game rule requested by the player; not a physical claim.
 const damageMultiplier=scatter&&distance<=POINT_BLANK.tiles?POINT_BLANK.damage:clamp(1-beyond*(scatter?SCATTER.falloff:PAST_OPTIMUM.damage/PAST_OPTIMUM.tiles),scatter?.1:.3,1);
 return {hitChance,damageMultiplier};
}
