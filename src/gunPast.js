import {isStreetWeapon} from './loadout.js';
// Second-hand iron comes with a past, nought to ten. It belongs to the serial
// number, so it was always there: nobody sells it with the gun, and only
// somebody inside the police can look it up.
export const HOT_RECORD=5,OWN_CASES=3;
const mix=text=>{let h=2166136261;for(const ch of text)h=Math.imul(h^ch.charCodeAt(0),16777619);h=Math.imul(h^(h>>>15),0x5bd1e995);return (h^(h>>>13))>>>0;};
export function gunPast(gun){
 if(!gun||!Number.isSafeInteger(gun.serial)||gun.serial<1||typeof gun.model!=='string'||gun.edition)return 0;
 const h=mix('pasado|'+gun.model+'|'+gun.serial),r=h%100,step=n=>(h>>>8)%n,[clean,petty,serious]=isStreetWeapon(gun.model)?[30,58,82]:[68,84,95];
 return r<clean?0:r<petty?1+step(3):r<serious?4+step(3):7+step(4);
}
// What comes up when the number is typed in: its past, and whatever the crew added.
export const gunRecord=(gun,traced=false)=>Math.min(10,gunPast(gun)+(traced?OWN_CASES:0));
export const gunHot=(gun,traced=false)=>traced||gunPast(gun)>=HOT_RECORD;
const TALES=Object.freeze([
 ['Ni una línea. Este número no existe para nadie.','Limpia. La compró alguien con papeles y sin prisa.'],
 ['Una pelea de bar en Sants. Nadie declaró.','Robada en un piso de Hospitalet. Archivado.','La soltaron en un portal y se perdió la pista.'],
 ['Dos atracos a gasolineras. La misma cara en las dos.','Una joyería en Badalona. Un herido.','El último dueño cumple condena. Preguntó por ella.'],
 ['Dos muertos. Balística tiene la bala en un cajón.','Un furgón blindado. Salió en la tele.','Tres casos abiertos en dos países.']
]);
export function gunTale(gun){const n=gunPast(gun),row=TALES[n===0?0:n<4?1:n<7?2:3];return row[mix('cuento|'+gun?.model+'|'+gun?.serial)%row.length];}
export const recordWords=n=>n===0?'Sin antecedentes':n<HOT_RECORD?'Con antecedentes':n<8?'Quema':'Pieza de museo policial';
