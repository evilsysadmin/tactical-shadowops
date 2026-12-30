import {ammoLotId} from './ammunitionCatalog.js';
import {normalizeAmmoStock} from './ammunitionStock.js';
import {BEST_FIRST} from './ammoJam.js';
// What each weapon takes from the warehouse, chosen in the briefing, as in
// Black Protocol: an ordered magazine (index 0 fires first) and a reserve
// counted by quality. Untouched weapons load the best reliable rounds available.
const safe=n=>Number.isSafeInteger(n)&&n>=0?n:0;
// What a weapon nobody chose for takes: reliable rounds, then junk; special
// rounds were bought for a purpose and are left for the weapons given them.
export const DEFAULT_ORDER=Object.freeze(['premium','standard','surplus',...BEST_FIRST.filter(q=>!['premium','standard','surplus'].includes(q))]);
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
 for(const q of DEFAULT_ORDER)for(let i=0;i<safe(available?.[q])&&pool.length<safe(need?.magazine)+safe(need?.reserve);i++)pool.push(q);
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
// A remembered preference applied to today's stock: each round as wished
// where there is one, otherwise the best left, so the weapon still goes full.
export function patternLoad(pattern,available,need){
 const left=Object.fromEntries(BEST_FIRST.map(q=>[q,safe(available?.[q])])),magazine=[],reserve={};
 const best=()=>DEFAULT_ORDER.find(q=>left[q]>0);
 const wish=Array.isArray(pattern?.magazine)?pattern.magazine:[];
 for(let k=0;k<safe(need?.magazine);k++){
  const q=BEST_FIRST.includes(wish[k])&&left[wish[k]]>0?wish[k]:best();
  if(!q)break;magazine.push(q);left[q]--;
 }
 let room=safe(need?.reserve);
 for(const q of BEST_FIRST){const n=Math.min(safe(pattern?.reserve?.[q]),left[q],room);if(n){reserve[q]=n;left[q]-=n;room-=n;}}
 for(const q of DEFAULT_ORDER){const n=Math.min(left[q],room);if(n){reserve[q]=(reserve[q]??0)+n;left[q]-=n;room-=n;}}
 return {magazine,reserve};
}
// Short stock is shared: nobody goes out empty while a partner carries spares.
// First every primary's magazine, round by round, then second weapons',
// then the reserves the same way.
function shares(stock,needs,indexes){
 const share=new Map(indexes.map(i=>[i,{magazine:0,reserve:0}])),left={};
 for(const i of indexes)left[needs[i].caliber]??=Object.values(caliberAvailability(stock,needs[i].caliber)).reduce((a,b)=>a+b,0);
 for(const [part,second] of [['magazine',false],['magazine',true],['reserve',false],['reserve',true]]){
  const group=indexes.filter(i=>(needs[i].key==='secondary')===second);
  for(let more=true;more;){
   more=false;
   for(const i of group){const s=share.get(i),c=needs[i].caliber;if(left[c]>0&&s[part]<safe(needs[i][part])){s[part]++;left[c]--;more=true;}}
  }
 }
 return share;
}
// Every weapon's load and what the warehouse must hand out. Weapons loaded
// by hand take their rounds first, then remembered preferences, then the rest.
export function planLoads(stock,needs,chosen=[],patterns=[]){
 const remaining=normalizeAmmoStock(stock),selection={},list=Array.isArray(needs)?needs:[],loads=Array(list.length);
 const rank=i=>chosen?.[i]?0:patterns?.[i]?1:2;
 const order=list.map((_,i)=>i).sort((x,y)=>rank(x)-rank(y)||x-y);
 let share=null;
 for(const i of order){
  if(!chosen?.[i])share??=shares(remaining,list,order.filter(k=>!chosen?.[k]));
  const need=chosen?.[i]?list[i]:{...list[i],...share.get(i)},available=caliberAvailability(remaining,need.caliber);
  const load=chosen?.[i]?clampLoad(chosen[i],available,need):patterns?.[i]?patternLoad(patterns[i],available,need):defaultLoad(available,need);
  for(const q of BEST_FIRST){const n=used(load,q),id=ammoLotId(need.caliber,q);if(n&&id){remaining[id]-=n;selection[id]=(selection[id]??0)+n;}}
  loads[i]=load;
 }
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
 for(const q of DEFAULT_ORDER)while(magazine.length<safe(need?.magazine)&&left[q]>0){magazine.push(q);left[q]--;}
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
