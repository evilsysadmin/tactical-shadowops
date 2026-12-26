import {weaponDefinition} from './loadout.js';
import {nexoDeliveryDraw} from './nexoReputation.js';
import {freeOperationLock} from './scenarioAccess.js';
import {explicitRecoveredObjects} from './missionSalvage.js';
// A contact who wants a piece also knows who has one. Once the crew gives its
// word, somebody at a named place carries that exact weapon until the crew
// owns one that will do. Taking it off them is one more way to keep the promise.
export const HEIST_SITES=Object.freeze({
 chata:['warehouse-v1','biker-club-v1','docks-v1','warehouse-expanded-v1','biker-den-v1'],
 bastian:['villa-v1','hotel-v1','bank-v1','consulate-v1','docks-v1'],
 sable:['barracks-v1','docks-v1','warehouse-expanded-v1','villa-v1']
});
export function heistSite(wallet,broker,round){
 const open=(Object.hasOwn(HEIST_SITES,broker)?HEIST_SITES[broker]:[]).filter(id=>!freeOperationLock(id,wallet?.mercenary?.reputation??0));
 return open.length?open[Math.floor(nexoDeliveryDraw(round+1,790)*open.length)]:null;
}
export const suitsOrder=(unit,order)=>!!order&&unit?.model===order.model&&unit.condition>=order.min&&!unit.edition;
// Every tip still worth following. The piece always meets the request.
export function openHeists(wallet){
 return Object.entries(wallet?.brokerTies??{}).filter(([,tie])=>tie.order?.site&&weaponDefinition(tie.order.model)&&!(wallet.weaponInstances?.items??[]).some(u=>suitsOrder(u,tie.order)))
  .map(([broker,{order}])=>({broker,site:order.site,model:order.model,label:weaponDefinition(order.model).name,condition:Math.min(100,order.min+4+Math.floor(nexoDeliveryDraw(order.due+1,791)*12))}));
}
export const heistsAt=(wallet,scenario)=>openHeists(wallet).filter(h=>h.site===scenario);
// The best of those on duty carries it. People who arrive later do not count.
export function plantHeists(state,heists){
 const planted=[];
 for(const heist of heists){
  const free=state.guards.filter(g=>g.hp>0&&!g.outside&&!g.heist&&g.inventory);
  const holder=free.reduce((best,g)=>!best||(g.profile?.level??0)>(best.profile?.level??0)?g:best,null);if(!holder)continue;
  const weapon=weaponDefinition(heist.model),old=holder.inventory,rest=old.equipment.filter(e=>e.group!=='weapons');
  holder.inventory={...old,equipment:[{group:'weapons',id:heist.model,quantity:1},...rest],weaponConditions:{[heist.model]:[heist.condition]},roundsCaliber:weapon.caliber};delete holder.inventory.weaponMarkings;
  const slots=Object.fromEntries(Object.entries(holder.bodySlots?.equipment??{}).filter(([k])=>!k.startsWith('weapons:')));
  holder.bodySlots={...holder.bodySlots,equipment:{...slots,['weapons:'+heist.model]:weapon.category==='pistols'?'holster':'hands'}};
  holder.heist={broker:heist.broker,model:heist.model};planted.push(holder);
 }
 return planted;
}
// Where the wanted piece is now, as far as the crew can tell.
export function heistStatus(guard,seen=false){
 if(!guard?.heist)return null;
 if(explicitRecoveredObjects(guard).some(o=>o.group==='weapons'&&o.id===guard.heist.model))return 'taken';
 if(guard.searched===true&&!(guard.remainingLoot??[]).some(o=>o.id===guard.heist.model))return 'lost';
 return guard.hp<=0?'down':seen?'seen':'hidden';
}
export const HEIST_LABELS=Object.freeze({hidden:'SIN LOCALIZAR',seen:'PORTADOR A LA VISTA',down:'REGISTRA AL PORTADOR',taken:'EN VUESTRO PODER · EXTRAE',lost:'PERDIDA'});
