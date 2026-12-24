import {isScatter} from './loadout.js';
// "¡Al suelo!": order one rival to give up instead of shooting. Game odds.
export const INTIMIDATE=Object.freeze({ap:2,range:4,noise:4.5});
// How ready each kind is to die for the job. Missing kinds never give up.
const BASE=Object.freeze({'private-guard':35,thug:28,patrol:25,militia:20,'gang-soldier':20,security:15,biker:10,soldier:5});
const RANK=Object.freeze({rookie:15,veteran:0,elite:-20});
export const givesUp=guard=>Object.hasOwn(BASE,guard?.profile?.id??'');
export function intimidateChance({guard,weapon,armed=1,companions=0,shaken=false,combatZone=false}){
 if(!givesUp(guard))return 0;
 const hurt=Math.max(0,100-(guard.hp??100));
 const n=BASE[guard.profile.id]+(RANK[guard.rank]??0)+hurt*.4+(companions?-15*Math.min(2,companions):15)+(isScatter(weapon)?15:0)+(armed>1?20:0)+(shaken?15:0)-(combatZone?15:0);
 return Math.max(5,Math.min(80,Math.round(n)));
}
const REASONS=Object.freeze({range:'Acércate más',blocked:'No te ve',ammo:'Arma descargada',budget:'AP insuficientes',never:'Este no se rinde',defiant:'Ya se ha negado',phase:'Espera tu turno',busy:'Operativo ocupado'});
export const intimidateLabel=plan=>plan.ok?plan.chance+'% de que se rinda · '+plan.ap+' AP · Si se niega, os ataca':REASONS[plan.reason]??'No disponible';
