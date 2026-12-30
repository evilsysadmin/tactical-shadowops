import {weaponDefinition} from './loadout.js';
import {accessorySlotStats} from './accessoryLoadout.js';
// Spare magazines are things the crew owns: one model each, never shared
// between guns. Every gun comes with its own inside; what an operative can
// reload in the field is what hangs from their belt. Revolvers and shotguns
// keep feeding from loose rounds.
export const BELT_LOOPS=4;
const LOOSE=new Set(['torque-38','sw-10','detective','sks','python-357','gp100','sw-19','sw-29','redhawk','webley','saa','sw-36','c96','llama-38','taurus-82']),SLOTS=['primary','secondary'],MAX=999;
const count=n=>Number.isSafeInteger(n)&&n>0?Math.min(n,MAX):0;
export function takesMagazines(id){const w=weaponDefinition(id);return !!w&&w.category!=='shotguns'&&!LOOSE.has(w.id);}
// What a gun used to be handed out with, before magazines were counted.
export const usualSpares=id=>{const w=weaponDefinition(id);return takesMagazines(id)?Math.min(BELT_LOOPS,Math.round(w.initialReserve/w.capacity)):0;};
export const magazinePrice=id=>{const w=weaponDefinition(id);return takesMagazines(id)?8+w.capacity*(w.category==='pistols'?1:2):null;};
// Joaquim finds one for anything you own, dearer than whoever deals in it.
export const nexoMagazinePrice=id=>{const p=magazinePrice(id);return p===null?null:Math.ceil(p*1.3);};
export const magazineKind=id=>({smgs:'smg',rifles:'rifle'})[weaponDefinition(id)?.category]??'pistol';
// Crews from before this keep a set of spares for every gun they own.
export function normalizeMagazines(value,weapons={}){
 const out={};
 if(value===undefined||value===null){for(const [id,n] of Object.entries(weapons)){const spares=count(n)*usualSpares(id);if(spares)out[id]=count(spares);}return out;}
 if(typeof value==='object'&&!Array.isArray(value))for(const [id,n] of Object.entries(value))if(takesMagazines(id)&&count(n))out[id]=count(n);
 return out;
}
const unitOf=(wallet,serial)=>wallet?.weaponInstances?.items?.find(i=>i.serial===serial)??null;
// Who carries which spares. Chosen numbers go first, then everyone else takes
// the usual ones while they last. A gun without its own magazine uses one.
export function planMagazines(agents,wallet,assignments){
 const left=normalizeMagazines(wallet?.magazines,wallet?.equipmentUnits?.weapons),plan={},rows=[];
 for(const a of agents??[]){plan[a.name]={};for(const key of SLOTS){
  const slot=a.loadout?.slots?.[key];if(!takesMagazines(slot?.weapon))continue;
  const unit=unitOf(wallet,assignments?.[a.name]?.[key]),chosen=Number.isSafeInteger(slot.spares)&&slot.spares>=0;
  rows.push({name:a.name,key,model:slot.weapon,inside:unit?.magazineOut!==true,chosen,want:Math.min(BELT_LOOPS,chosen?slot.spares:usualSpares(slot.weapon))});
 }}
 for(const row of [...rows.filter(r=>r.chosen),...rows.filter(r=>!r.chosen)]){
  const carried=Math.min(row.want,left[row.model]??0);left[row.model]=(left[row.model]??0)-carried;
  plan[row.name][row.key]={model:row.model,inside:row.inside,carried};
 }
 return {plan,free:Object.fromEntries(Object.entries(left).filter(([,n])=>n>0))};
}
// Rounds those magazines hold, for the warehouse to fill.
export function magazineRounds(slot,entry){
 const capacity=accessorySlotStats(slot)?.capacity??0,spare=entry.carried-(entry.inside?0:1);
 return {magazine:spare<0?0:capacity,reserve:Math.max(0,spare)*capacity};
}
// Hang one more from the belt, or put one back.
export function changeSpares(sim,wallet,assignments,index,key,delta){
 const a=sim?.state?.agents?.[index],slot=a?.loadout?.slots?.[key];
 if(!sim?.canConfigureArmory?.())return {ok:false,reason:'sealed'};
 if(!SLOTS.includes(key)||!takesMagazines(slot?.weapon))return {ok:false,reason:'no-magazine'};
 const {plan,free}=planMagazines(sim.state.agents,wallet,assignments),now=plan[a.name][key].carried,next=now+delta;
 if(delta>0&&!free[slot.weapon])return {ok:false,reason:'none-left'};
 if(next<0||next>BELT_LOOPS)return {ok:false,reason:'belt-full'};
 // Freeze what everybody has, so nobody else's belt changes by itself.
 for(const b of sim.state.agents)for(const k of SLOTS)if(plan[b.name]?.[k])b.loadout.slots[k].spares=plan[b.name][k].carried;
 slot.spares=next;return {ok:true,reason:null};
}
// Warehouse operations: pull the magazine out of a gun, put it back, buy one.
export function planMagazineChange(wallet,action,target,expected){
 const reject=reason=>({accepted:false,reason,record:wallet});
 if(wallet.issued>wallet.settled)return reject('deployed');
 const magazines=normalizeMagazines(wallet.magazines,wallet.equipmentUnits?.weapons);
 const done=(id,delta,more={})=>{const n=(magazines[id]??0)+delta,next={...magazines};if(n<0)return reject('none-left');if(n>MAX)return reject('overflow');if(n)next[id]=n;else delete next[id];return {accepted:true,reason:null,record:{...wallet,...more,magazines:next}};};
 if(action==='buy'){
  const price=nexoMagazinePrice(target);if(price===null||!(wallet.equipmentUnits?.weapons?.[target]>0))return reject('unknown');
  if(expected!==price)return reject('stale');if(!(wallet.balance>=price))return reject('funds');
  return {...done(target,1,{balance:wallet.balance-price}),price};
 }
 const unit=unitOf(wallet,target);if(!unit||!takesMagazines(unit.model))return reject('unknown');
 const out=action==='take';if(!out&&action!=='put')return reject('unknown');
 if(out===(unit.magazineOut===true))return reject('unchanged');
 const items=wallet.weaponInstances.items.map(i=>{if(i.serial!==target)return i;const {magazineOut,...rest}=i;return out?{...rest,magazineOut:true}:rest;});
 return done(unit.model,out?1:-1,{weaponInstances:{...wallet.weaponInstances,items}});
}
