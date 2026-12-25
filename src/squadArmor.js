import {ARMORS} from './armor.js';
// The crew's own vests and plates: bought used or new, worn by one operative
// each, shot up in the field and patched at the bench. Fictional balance.
export const ARMOR_GEAR=Object.freeze({
 vest:Object.freeze({kind:'vest',name:'Chaleco ligero',price:320,speed:4,note:'Frena munición de poco calibre. −4 de velocidad.'}),
 plates:Object.freeze({kind:'plates',name:'Portaplacas',price:950,speed:12,exposure:1.15,note:'Frena también el 9 mm. −12 de velocidad y se te ve antes.'})
});
export const armorGear=kind=>typeof kind==='string'&&Object.hasOwn(ARMOR_GEAR,kind)?ARMOR_GEAR[kind]:null;
export const MAX_ARMOR=12;
const whole=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
export function normalizeArmor(raw){
 const items=[],ids=new Set(),seats=new Set();
 for(const i of Array.isArray(raw?.items)?raw.items:[]){
  if(items.length===MAX_ARMOR||!armorGear(i?.kind)||!whole(i.id,1,1e9)||ids.has(i.id)||!whole(i.condition,0,100))continue;
  const seat=(i.seat===0||i.seat===1)&&!seats.has(i.seat)?i.seat:null;
  ids.add(i.id);if(seat!==null)seats.add(seat);items.push({id:i.id,kind:i.kind,condition:i.condition,seat});
 }
 return {next:Math.max(whole(raw?.next,1,1e9)?raw.next:1,...items.map(i=>i.id+1)),items};
}
export function addArmor(raw,kind,condition=100){
 const armor=normalizeArmor(raw);if(!armorGear(kind)||!whole(condition,0,100)||armor.items.length>=MAX_ARMOR)return null;
 return {next:armor.next+1,items:[...armor.items,{id:armor.next,kind,condition,seat:null}]};
}
// One piece per operative; picking one that a partner wears takes it over.
export function wearArmor(raw,id,seat){
 const armor=normalizeArmor(raw);if(seat!==0&&seat!==1||id!==null&&!armor.items.some(i=>i.id===id))return null;
 return {...armor,items:armor.items.map(i=>i.id===id?{...i,seat}:i.seat===seat?{...i,seat:null}:i)};
}
export const armorPrice=(kind,condition=100)=>Math.ceil(armorGear(kind).price*(.3+.7*condition/100));
export const armorRepairCost=item=>Math.ceil((100-item.condition)*armorGear(item.kind).price/250);
export function repairArmor(wallet,id,expected){
 const armor=normalizeArmor(wallet?.armor),item=armor.items.find(i=>i.id===id);
 if(!item)return {accepted:false,reason:'missing',record:wallet};
 const cost=armorRepairCost(item);
 if(!cost)return {accepted:false,reason:'sound',record:wallet};
 if(cost!==expected)return {accepted:false,reason:'stale',record:wallet};
 if(!(wallet.balance>=cost))return {accepted:false,reason:'funds',record:wallet};
 return {accepted:true,cost,record:{...wallet,balance:wallet.balance-cost,armor:{...armor,items:armor.items.map(i=>i.id===id?{...i,condition:100}:i)}}};
}
// Once, at deployment. The mission save carries it from there.
export function applySquadArmor(agents,raw){
 for(const item of normalizeArmor(raw).items){
  const a=item.seat===null?null:agents[item.seat];if(!a)continue;
  a.armor=item.kind;a.armorId=item.id;a.armorCondition=item.condition;a.speed=Math.max(1,(Number.isFinite(a.speed)?a.speed:50)-armorGear(item.kind).speed);
 }
}
// Back at base every piece keeps the holes it came home with.
export function settleArmor(raw,agents){
 const armor=normalizeArmor(raw);
 return {...armor,items:armor.items.map(i=>{const a=(agents??[]).find(x=>x?.armorId===i.id&&x.armor===i.kind);return a&&whole(a.armorCondition,0,100)?{...i,condition:Math.min(i.condition,a.armorCondition)}:i;})};
}
// Worn cloth and cracked plates stop less; a ruined piece stops nothing.
export function wornArmor(agent){
 const base=armorGear(agent?.armor)?ARMORS[agent.armor]:null;
 if(!base||!(agent.armorCondition>0))return null;
 return agent.armorCondition<50?{...base,resists:base.resists-1}:base;
}
export function damageArmor(agent,absorbed){
 if(!(absorbed>0)||!Number.isFinite(agent?.armorCondition))return 0;
 const before=agent.armorCondition;agent.armorCondition=Math.max(0,before-Math.max(1,Math.round(absorbed*1.5)));return before-agent.armorCondition;
}
export const armorExposure=agent=>armorGear(agent?.armor)?.exposure??1;
export const armorTag=agent=>armorGear(agent?.armor)?ARMORS[agent.armor].name+' '+agent.armorCondition+' %':'';
// Bodies that were searched give up their armor, holes included: one piece per
// operative who walks out, the best first.
export function recoverableArmor(state){
 const carriers=(state?.agents??[]).filter(a=>a.hp>0&&!a.downed).length;
 return (state?.guards??[]).filter(g=>g.hp===0&&g.searched===true&&armorGear(g.armor)).map(g=>({kind:g.armor,condition:Math.max(10,80-Math.round((g.armorAbsorbed??0)*1.5))})).sort((a,b)=>armorPrice(b.kind,b.condition)-armorPrice(a.kind,a.condition)).slice(0,carriers);
}
export function storeRecoveredArmor(raw,pieces){
 let armor=normalizeArmor(raw);
 for(const p of (Array.isArray(pieces)?pieces:[]).slice(0,2))armor=addArmor(armor,p?.kind,p?.condition)??armor;
 return armor;
}
