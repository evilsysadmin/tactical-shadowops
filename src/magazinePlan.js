import {ammoLotId} from './ammunitionCatalog.js';
import {normalizeAmmoStock} from './ammunitionStock.js';
import {BEST_FIRST} from './ammoJam.js';
// What each weapon takes from the warehouse, chosen in the briefing, as in
// Black Protocol: an ordered magazine (index 0 fires first) and a reserve
// counted by quality. Untouched weapons load the best rounds available.
const safe=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const count=load=>safe(load?.magazine?.length)+BEST_FIRST.reduce((n,q)=>n+safe(load?.reserve?.[q]),0);
const used=(load,q)=>(load?.magazine??[]).filter(r=>r===q).length+safe(load?.reserve?.[q]);
export const emptyLoad=()=>({magazine:[],reserve:{}});
export const loadRounds=count;
// Rounds of a caliber still free in the warehouse, by quality.
export function caliberAvailability(stock,caliber){
 const s=normalizeAmmoStock(stock);
 return Object.fromEntries(BEST_FIRST.map(q=>[q,s[ammoLotId(caliber,q)]??0]));
}
// The best rounds available: the magazine first, best on top, then the reserve.
export function defaultLoad(available,need){
 const pool=[];
 for(const q of BEST_FIRST)for(let i=0;i<safe(available?.[q])&&pool.length<safe(need?.magazine)+safe(need?.reserve);i++)pool.push(q);
 const magazine=pool.slice(0,safe(need?.magazine)),reserve={};
 for(const q of pool.slice(magazine.length))reserve[q]=(reserve[q]??0)+1;
 return {magazine,reserve};
}
// A chosen load that no longer fits (stock sold, weapon changed) keeps what still does.
export function clampLoad(load,available,need){
 const left={...Object.fromEntries(BEST_FIRST.map(q=>[q,safe(available?.[q])]))},magazine=[],reserve={};
 for(const q of Array.isArray(load?.magazine)?load.magazine:[]){
  if(magazine.length>=safe(need?.magazine))break;
  if(BEST_FIRST.includes(q)&&left[q]>0){magazine.push(q);left[q]--;}
 }
 let room=safe(need?.reserve);
 for(const q of BEST_FIRST){const n=Math.min(safe(load?.reserve?.[q]),left[q],room);if(n){reserve[q]=n;left[q]-=n;room-=n;}}
 return {magazine,reserve};
}
// Every weapon's load, in roster order, and what the warehouse must hand out.
export function planLoads(stock,needs,chosen=[]){
 const remaining=normalizeAmmoStock(stock),selection={},loads=[];
 (Array.isArray(needs)?needs:[]).forEach((need,i)=>{
  const available=caliberAvailability(remaining,need.caliber);
  const load=chosen?.[i]?clampLoad(chosen[i],available,need):defaultLoad(available,need);
  for(const q of BEST_FIRST){const n=used(load,q),id=ammoLotId(need.caliber,q);if(n&&id){remaining[id]-=n;selection[id]=(selection[id]??0)+n;}}
  loads.push(load);
 });
 return {loads,selection,allocated:loads.map(count)};
}
// Rounds of each quality this weapon could still take, given the others' loads.
export function freeForLoad(stock,needs,loads,index){
 const need=needs[index],available=caliberAvailability(stock,need?.caliber);
 loads.forEach((load,i)=>{if(i!==index&&needs[i]?.caliber===need?.caliber)for(const q of BEST_FIRST)available[q]-=used(load,q);});
 for(const q of BEST_FIRST)available[q]=Math.max(0,available[q]-used(loads[index],q));
 return available;
}
// Briefing edits. Each returns a new load; callers check freeForLoad first.
export const pushRound=(load,q)=>({magazine:[q,...load.magazine],reserve:{...load.reserve}});
export const popRound=load=>({magazine:load.magazine.slice(1),reserve:{...load.reserve}});
export const clearMagazine=load=>({magazine:[],reserve:{...load.reserve}});
export function fillMagazine(load,free,need){
 const magazine=[...load.magazine],left={...free};
 for(const q of BEST_FIRST)while(magazine.length<safe(need?.magazine)&&left[q]>0){magazine.push(q);left[q]--;}
 return {magazine,reserve:{...load.reserve}};
}
// A whole magazine of one kind: rounds of that kind already in the magazine,
// then the warehouse, then the weapon's own reserve. Other rounds go back.
export function wholeMagazineCount(load,q,free){
 return load.magazine.filter(x=>x===q).length+safe(free?.[q])+safe(load.reserve?.[q]);
}
export function magazineOf(load,q,free,need){
 if(!BEST_FIRST.includes(q))return load;
 const n=Math.min(safe(need?.magazine),wholeMagazineCount(load,q,free));
 const fromReserve=Math.max(0,n-load.magazine.filter(x=>x===q).length-safe(free?.[q]));
 const reserve={...load.reserve};
 if(fromReserve){reserve[q]-=fromReserve;if(!reserve[q])delete reserve[q];}
 return {magazine:Array(n).fill(q),reserve};
}
export function changeReserve(load,q,delta,free,need){
 const reserve={...load.reserve},total=BEST_FIRST.reduce((n,id)=>n+safe(reserve[id]),0);
 if(!BEST_FIRST.includes(q))return load;
 if(delta>0&&(total>=safe(need?.reserve)||safe(free?.[q])<=0))return load;
 const n=Math.max(0,safe(reserve[q])+(delta>0?1:-1));
 if(n)reserve[q]=n;else delete reserve[q];
 return {magazine:[...load.magazine],reserve};
}
