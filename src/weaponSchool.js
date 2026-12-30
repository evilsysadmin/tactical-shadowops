// Two ways to build a gun. Old iron starts behind and forgives everything; a
// modern one is better out of the box and wants looking after.
// Fictional game balance, not gunsmithing.
const IRON=new Set(['kyonshang','cobre-9','torque-38','rata-9','star-bm','beretta-81','zabala-12','tt33','makarov','beretta-950','baby-25','ppk','sw-10','detective','cz82','aps','cz52','ppsh','ak47','sks','vz58','uzi','r870',
 'mustang-380','bersa-380','mark-2','webley','fn1910','sw-36','m1911','p38','luger','hipower','astra-600','c96','saa','python-357','sw-19','sw-29','redhawk','star-s','astra-cub','mab-d','beretta-70','zastava-70','ballester','llama-38','taurus-82']);
export const isIron=model=>IRON.has(model);
export const SCHOOLS=Object.freeze({
 iron:Object.freeze({id:'iron',label:'Hierro',note:'Aguanta sucia, se gasta poco y admite trabajos de taller',shotsPerPoint:12}),
 modern:Object.freeze({id:'modern',label:'Moderna',note:'Mejor de serie, pero se gasta antes y nota más el mal estado',shotsPerPoint:6})
});
export const weaponSchool=model=>SCHOOLS[isIron(model)?'iron':'modern'];
// The same old gun, shot after shot, ends up fitting the hand. It belongs to
// that exact unit: another one off the shelf starts from nothing.
export const BOND_SHOTS=Object.freeze([['bond-3',300],['bond-2',120],['bond-1',40]]);
export const bondTrait=unit=>isIron(unit?.model)?BOND_SHOTS.find(([,n])=>(unit.serviceRecord?.uses??0)>=n)?.[0]??null:null;
export function unitTraits(unit){const own=unit?.traits??[],bond=bondTrait(unit);return bond?[...own,bond]:own;}
