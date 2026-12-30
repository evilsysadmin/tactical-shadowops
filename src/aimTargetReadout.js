// Presentation of existing abstract game state and the engine's shot quote.
const covers={none:'Sin cobertura',partial:'Cobertura parcial',full:'Cobertura total'};
export const squares=d=>{const n=Math.max(1,Math.round(d));return n+(n===1?' casilla':' casillas');};
export function aimTargetReadout(plan,disrupted=false){
 if(!plan)return 'Objetivo no disponible';
 return [plan.hp+' HP',Number.isFinite(plan.distance)?'A '+squares(plan.distance):'',covers[plan.cover],plan.armor?plan.armor+' en el torso':'',disrupted?'Desestabilizado esta fase':''].filter(Boolean).join(' · ');
}
export function aimEffectReadout(plan,{unknown=false,disrupted=false}={}){
 if(!plan?.ok)return '';
 if(!unknown){
  if(plan.normalDamage>=plan.hp)return 'Un acierto neutralizaría al objetivo.';
  if(plan.criticalDamage>=plan.hp)return 'Un crítico neutralizaría al objetivo.';
 }
 if(disrupted)return 'Ya desestabilizado: el efecto no se acumula.';
 return {arms:'En el brazo: apuntará peor.',legs:'En la pierna: se moverá menos y actuará más tarde.',torso:'Un crítico lo deja sangrando.'}[plan.zone]??'Un crítico lo descoloca durante 1 fase enemiga.';
}

// Round the three mutually exclusive outcomes together, so displayed totals
// stay at 100%. This is presentation only, not a second simulation roll.
export function aimOutcomeBreakdown(plan,{unknown=false}={}){
 if(unknown||!plan?.ok||!Number.isFinite(plan.hitChance)||!Number.isFinite(plan.criticalChance))return null;
 const hit=Math.max(0,Math.min(100,plan.hitChance)),conditional=Math.max(0,Math.min(100,plan.criticalChance));
 const landed=Math.round(hit),critical=Math.min(landed,Math.round(hit*conditional/100));
 return {miss:100-landed,normal:landed-critical,critical};
}
