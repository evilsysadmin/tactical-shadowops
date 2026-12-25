import {ammoRoundsByCaliber} from './ammunitionStock.js';
import {deploymentReserve} from './difficulty.js';
// What the warehouse holds for a weapon, before anyone assigns it.
export function armoryAmmo(weapon,stock,difficulty){
 const rounds=ammoRoundsByCaliber(stock)[weapon.caliber]??0,load=weapon.capacity+deploymentReserve(weapon.initialReserve,difficulty);
 const state=!rounds?'empty':rounds<load?'low':'ok',magazines=Math.floor(rounds/weapon.capacity);
 return {caliber:weapon.caliber,rounds,load,state,note:state==='empty'?'Sin munición: saldría descargada':state==='low'?'No llena la carga ('+rounds+' de '+load+')':magazines+' cargadores'};
}
// Usable weapons first; equal ones keep the catalogue order.
export const armoryOrder=(items,stock,equipped)=>{
 const rank=w=>w.id===equipped?0:armoryAmmo(w,stock).rounds?1:2;
 return items.map((w,i)=>({w,i})).sort((a,b)=>rank(a.w)-rank(b.w)||a.i-b.i).map(o=>o.w);
};
