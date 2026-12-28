import {armorOf} from './armor.js';
import {enemyWeaponModel,enemyEffectiveRange} from './enemyGameDamage.js';
// What an observed guard's marker says about its threat to the squad.
// 'halt': it has given the halt and holds fire until its next enemy turn.
// 'alerted': it has heard gunfire or seen a comrade shot; it fires on sight.
export function guardThreatState(guard){
 if(!guard||!(guard.hp>0))return null;
 if(guard.haltWarning)return 'halt';
 if(guard.alerted)return 'alerted';
 return null;
}
// Dashed circle as [startAngle,endAngle] arcs of roughly `dash` px with
// `gap` px between them, for the weapon reach ring around a hovered guard.
export function dashedArcs(radius,dash=7,gap=6){
 if(!(radius>0))return [];
 const circumference=2*Math.PI*radius,count=Math.max(6,Math.floor(circumference/(dash+gap)));
 const step=2*Math.PI/count,span=step*dash/(dash+gap);
 return Array.from({length:count},(_,i)=>[i*step,i*step+span]);
}
// Caption on the reach ring: the weapon the guard visibly carries and how
// far it reaches, in tiles.
export function guardReachLabel(guard){
 const model=enemyWeaponModel(guard);if(!model)return '';
 return model.name+' · óptimo '+String(+enemyEffectiveRange(guard).toFixed(1)).replace('.',',')+' cas.'+(armorOf(guard)?' · '+armorOf(guard).name:'');
}
