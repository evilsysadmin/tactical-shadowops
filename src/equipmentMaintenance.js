import {validateWeaponInstances} from './weaponInstances.js';
import {deploymentSerials} from './weaponInstanceAssignment.js';
import {weaponReferenceValue} from './armoryEconomy.js';
import {POLISH_MOST,gunLook} from './weaponWear.js';
// Fictional RPG economy, not real equipment servicing instructions.
// Nobody makes a used gun new again: each bench has a ceiling, a price and a
// chance of making things worse. A pristine gun is only bought or found.
export const REPAIR_SHOPS=Object.freeze([
 {id:'crew',name:'Vosotros mismos',cap:50,risk:25,price:.5,note:'En vuestro banco: solo pagáis las piezas.'},
 {id:'chata',name:'La Chata',cap:60,risk:20,price:.8,note:'«Algo le haré. No preguntes el qué.»'},
 {id:'nexo',name:'Joaquim',cap:80,risk:8,price:1,note:'«Decente. Nuevo no, decente.»'},
 {id:'bastian',name:'Bastian',cap:95,risk:0,price:1.5,note:'«Déjemela. No hable de precio, le dolerá.»'}
].map(Object.freeze));
// What can be asked of any of them. Cleaning is safe and only gets a filthy gun
// so far; mending is what moves the steel and can go wrong; the finish is looks.
export const REPAIR_JOBS=Object.freeze([
 {id:'clean',name:'Limpieza',note:'Fuera mugre y óxido suelto'},
 {id:'mend',name:'Mecánica',note:'Muelles, ajuste y cañón'},
 {id:'polish',name:'Estética',note:'Pavonado y cachas'},
 {id:'full',name:'Completa',note:'De arriba abajo'}
].map(Object.freeze));
const CLEAN={points:10,cap:45,price:.7},MEND=25,LOOKS={to:92,floor:8,rate:.004},FULL={price:.9,risk:5};
export const CREW_REPAIR_MAX=75,REPAIR_DAMAGE=Object.freeze([5,10]);
// A trained gunsmith in the crew reaches further and slips less.
export function repairShop(id,gunsmith=50){
 const shop=REPAIR_SHOPS.find(s=>s.id===id);if(!shop||id!=='crew')return shop??null;
 const trained=Math.max(0,(Number.isFinite(gunsmith)?gunsmith:50)-50);
 return {...shop,cap:Math.min(CREW_REPAIR_MAX,Math.floor(shop.cap+trained*.8)),risk:Math.max(5,Math.round(shop.risk-trained*.6))};
}
// Share of the gun's value paid per point: the last ones are the dear ones.
const RATES=Object.freeze([[50,.006],[80,.01],[100,.03]]);
const FLOOR_VALUE=60,UNLISTED_VALUE=1200;
export function repairCost(model,from,to,price=1){
 const known=weaponReferenceValue(model),value=known===null?UNLISTED_VALUE:Math.max(FLOOR_VALUE,known);
 let share=0,low=0;for(const [high,rate] of RATES){share+=Math.max(0,Math.min(to,high)-Math.max(from,low))*rate;low=high;}
 return Math.max(1,Math.ceil(value*share*price-1e-9));
}
// The same attempt always ends the same way: reloading does not reroll it.
function roll(serial,condition,settled,salt){
 let n=(Math.imul(serial,0x9e3779b1)^Math.imul(condition+1,0x85ebca6b)^Math.imul(settled+1,0xc2b2ae35)^Math.imul(salt+1,0x27d4eb2f))>>>0;
 n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return ((n^(n>>>16))>>>0)/4294967296*100;
}
export function maintenanceQuote(wallet,serial,{shop:id='nexo',target,gunsmith,job}={}){
 const ledger=wallet?.weaponInstances,shop=repairShop(id,gunsmith);
 const reject=reason=>({ok:false,reason,serial,cost:null});
 if(!shop)return reject('unknown-shop');
 if(!validateWeaponInstances(wallet?.equipmentUnits?.weapons,ledger))return reject('invalid-ledger');
 const item=ledger.items.find(i=>i.serial===serial);
 if(!item)return reject('unknown-unit');
 const out=wallet.issued>wallet.settled&&deploymentSerials(wallet.weaponDeployment).includes(serial);if(out&&job===undefined)return reject('deployed');
 if(!Number.isSafeInteger(wallet.balance)||wallet.balance<0)return reject('invalid-balance');
 const facts={serial,shop:id,condition:item.condition,cap:shop.cap,risk:shop.risk};
 if(job!==undefined){
  if(!REPAIR_JOBS.some(j=>j.id===job))return reject('unknown-job');
  const now=item.condition,cap=job==='clean'?Math.min(CLEAN.cap,shop.cap):shop.cap,to=job==='polish'?now:Math.max(now,Math.min(cap,job==='clean'?now+CLEAN.points:job==='mend'?now+MEND:cap));
  const seen=job==='full'?Math.max(to,gunLook(item)):gunLook(item),shine=job==='polish'||job==='full'?Math.max(0,Math.min(POLISH_MOST,LOOKS.to-to)):0,look=job==='polish'||job==='full'?Math.max(seen,Math.min(LOOKS.to,to+shine)):Math.max(gunLook(item),to);
  const risk=job==='clean'||job==='polish'||to===now?0:shop.risk&&job==='full'?shop.risk+FULL.risk:shop.risk,polish=Math.max(job==='polish'||job==='full'?shine:0,Math.min(item.polish??0,POLISH_MOST)-(to-now));
  if(to===now&&look<=gunLook(item)+2)return {ok:false,reason:'cap',...facts,job,to:null,cost:null};
  if(out)return reject('deployed');
  const value=Math.max(FLOOR_VALUE,weaponReferenceValue(item.model)??UNLISTED_VALUE),work=to>now?repairCost(item.model,now,to,shop.price*(job==='clean'?CLEAN.price:1)):0,paint=look>Math.max(to,gunLook(item))||job==='polish'?Math.max(LOOKS.floor,Math.ceil(value*LOOKS.rate*(look-Math.max(to,gunLook(item)))*shop.price)):0;
  const cost=Math.max(1,Math.ceil((work+paint)*(job==='full'?FULL.price:1)));
  return {ok:wallet.balance>=cost,reason:wallet.balance<cost?'funds':null,...facts,risk,job,to,look,polish,cost};
 }
 if(item.condition>=shop.cap)return {ok:false,reason:'cap',...facts,to:null,cost:null};
 const to=Number.isSafeInteger(target)?Math.max(item.condition+1,Math.min(shop.cap,target)):shop.cap,cost=repairCost(item.model,item.condition,to,shop.price);
 return {ok:wallet.balance>=cost,reason:wallet.balance<cost?'funds':null,...facts,to,cost};
}
function finished({polish:old,...item},condition,polish=old){return {...item,condition,...(polish>0?{polish}:{})};}
export function planMaintenance(wallet,serial,expectedCondition,options={}){
 const quote=maintenanceQuote(wallet,serial,options);
 if(!quote.ok)return {accepted:false,reason:quote.reason,record:wallet};
 if(quote.condition!==expectedCondition||options.expectedCost!==undefined&&options.expectedCost!==quote.cost)return {accepted:false,reason:'stale',record:wallet};
 const settled=Number.isSafeInteger(wallet.settled)?wallet.settled:0,botched=roll(serial,quote.condition,settled,0)<quote.risk,[lo,hi]=REPAIR_DAMAGE;
 const condition=botched?Math.max(1,quote.condition-lo-Math.floor(roll(serial,quote.condition,settled,1)/100*(hi-lo+1))):quote.to;
 const ledger=wallet.weaponInstances,finish=quote.job===undefined||botched?undefined:quote.polish;
 return {accepted:true,...(quote.job?{job:quote.job}:{}),cost:quote.cost,botched,from:quote.condition,condition,record:{...wallet,balance:wallet.balance-quote.cost,weaponInstances:{...ledger,items:ledger.items.map(i=>i.serial===serial?finished(i,condition,finish):i)}}};
}
