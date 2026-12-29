import {attackProtection} from './cover.js';
import {coverShift} from './enemyRanks.js';
// Deterministic local repositioning: trained enemies seek better cover earlier.
// A move must still improve the cover exchange without sacrificing a shot.
export const GUARD_TACTICS=Object.freeze({healthThreshold:50,speed:1.15,maxStep:1});
// Unknown/legacy profiles retain the original wounded-only behaviour.
export function guardCoverThreshold(guard){return Math.max(0,Math.min(100,baseCoverThreshold(guard)+coverShift(guard)));}
function baseCoverThreshold(guard){
 switch(guard?.profile?.id){
  case 'security':return 60;
  case 'specialist':return 75;
  case 'veteran':return 85;
  // Street crews: matones fight in the open; a lieutenant guards his life (and his gear).
  case 'gang-soldier':return 55;
  case 'lieutenant':return 70;
  // Close protection and troops are drilled; bikers and site guards are not.
  case 'bodyguard':return 70;
  case 'soldier':
  case 'police':return 65;
  // A zealot never bothers with cover; the boss lets others take the risks.
  case 'zealot':return 0;
  case 'warlord':return 75;
  default:return GUARD_TACTICS.healthThreshold;
 }
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

// Turn-based specialists use the same cover model as combat damage.
// Preserve the original nearest-target rule for patrols, real time and
// escort contacts so this change does not rebalance rescue missions.
export function chooseGuardTarget(geometry,guard,candidates,{range=5,turnBased=false,escort=null}={}){
 const eligible=candidates.filter(a=>a.hp>0&&a.hidden==null&&distance(guard,a)<=range&&geometry.sight(guard,a))
  .sort((a,b)=>distance(guard,a)-distance(guard,b));
 const nearest=eligible[0];
 if(!nearest||!turnBased||!['specialist','veteran','lieutenant'].includes(guard.profile?.id)||eligible.includes(escort))return nearest;
 // Veterans distinguish critical in-game HP only as a tie-break between equally exposed contacts.
 const critical=a=>a.hp<=.25*(Number.isFinite(a.maxHp)&&a.maxHp>0?a.maxHp:100);
 const veteran=guard.profile?.id==='veteran';
 let best=nearest,bestProtection=attackProtection(geometry,guard,nearest).multiplier;
 for(const candidate of eligible.slice(1)){
  const protection=attackProtection(geometry,guard,candidate).multiplier;
  if(protection>bestProtection||(veteran&&protection>0&&protection===bestProtection&&critical(candidate)&&!critical(best))){best=candidate;bestProtection=protection;}
 }
 return best;
}

export function chooseGuardStep(geometry,guard,target,{range=5,occupied=()=>false,maxStep=GUARD_TACTICS.maxStep,knownThreats=[],shaken=false}={}){
 if(guard.hp<=0||guard.hp>(shaken?100:guardCoverThreshold(guard))||target.hp<=0||distance(guard,target)>range||!geometry.sight(guard,target))return null;
 const own=attackProtection(geometry,target,guard).multiplier,other=attackProtection(geometry,guard,target).multiplier;
 // Experienced profiles account for additional contacts they can currently see.
 // Never inspect hidden, fallen or out-of-range operatives.
 const trained=['specialist','veteran'].includes(guard.profile?.id);
 const threats=trained?knownThreats.filter(t=>t!==target&&t.hp>0&&t.hidden==null&&distance(guard,t)<=range&&geometry.sight(guard,t))
  .map(t=>({target:t,protection:attackProtection(geometry,t,guard).multiplier})): [];
 let best=null,bestScore=.25;
 for(const radius of [.7,1]){
  if(radius>maxStep+1e-8)continue;
  for(let i=0;i<8;i++){
   const angle=i*Math.PI/4,p={x:guard.x+radius*Math.cos(angle),y:guard.y+radius*Math.sin(angle)};
   if(occupied(p)||!geometry.clearTravel(guard,p)||distance(p,target)>range||!geometry.sight(p,target))continue;
   const nextOwn=attackProtection(geometry,target,p).multiplier,nextOther=attackProtection(geometry,p,target).multiplier;
   if(nextOwn>own||nextOther<other||(shaken&&nextOwn>=own))continue;
   const secondaryGains=threats.map(t=>t.protection-attackProtection(geometry,t.target,p).multiplier);
   if(secondaryGains.some(gain=>gain<0))continue;
   // Bounded bonus: extra known contacts may justify a defensive step, but
   // cannot outvote the primary exchange or reward worsening another contact.
   const secondaryGain=Math.max(0,...secondaryGains);
   const score=2*(own-nextOwn)+(nextOther-other)+secondaryGain-radius*.1;
   if(score>bestScore){bestScore=score;best={...p,kind:nextOwn<own||secondaryGain>0?'cover':'reposition'};}
  }
 }
 return best;
}
