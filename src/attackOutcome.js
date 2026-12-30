import {AIM_ZONES} from './aimedShot.js';
const labels=new Map(AIM_ZONES.map(z=>[z.id,z.label.toLowerCase()]));
// Summarize only actual committed fictional game shot events, not previews.
// Multiple rounds share one concise message in the existing field HUD.
export function attackOutcomeText(name,shots){
 const fired=shots.filter(s=>s&&s.hostile===false);
 const landed=fired.filter(s=>Number.isFinite(s.actualDamage)&&s.actualDamage>0);
 const localized=fired.some(s=>s.aimed===true);
 if(!landed.length)return name+' · '+(localized?'Disparo localizado fallido':'Sin impactos');
 const damage=landed.reduce((n,s)=>n+s.actualDamage,0);
 const zones=[...new Set(landed.map(s=>labels.get(s.hitZone)).filter(Boolean))];
 const critical=landed.filter(s=>s.critical===true).length;
 return [name,landed.length+' impacto'+(landed.length===1?'':'s'),damage+' daño',zones.join(' / '),critical?critical===1?'Crítico':critical+' críticos':'',landed.some(s=>s.disrupted===true)?'Desestabilizado':'',landed.some(s=>s.killed===true)?'Vigilante muerto':landed.some(s=>s.downed===true)?'Vigilante herido, fuera de combate':''].filter(Boolean).join(' · ');
}
