// Cold steel: dirty and it works. One blade a head, never runs out of rounds.
// Fictional game balance.
export const BLADES=Object.freeze({
 navaja:Object.freeze({id:'navaja',name:'Navaja',price:25,damage:9,takedown:8,skill:.15,note:'Cabe en cualquier bolsillo.'}),
 cuchillo:Object.freeze({id:'cuchillo',name:'Cuchillo',price:70,damage:14,takedown:15,skill:.25,note:'El que mejor calla a un centinela.'}),
 machete:Object.freeze({id:'machete',name:'Machete',price:55,damage:22,takedown:3,skill:.2,note:'Bruto en la pelea, torpe en el sigilo.'})
});
export const bladeDefinition=id=>typeof id==='string'&&Object.hasOwn(BLADES,id)?BLADES[id]:null;
// Saves from before blades were gear only remember that there was a knife.
export const bladeOf=a=>bladeDefinition(a?.blade)??(a?.knife===true?BLADES.navaja:null);
export const MAX_BLADES=12;
const whole=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
export function normalizeBlades(raw){
 const items=[],ids=new Set(),seats=new Set();
 for(const i of Array.isArray(raw?.items)?raw.items:[]){
  if(items.length===MAX_BLADES||!bladeDefinition(i?.kind)||!whole(i.id,1,1e9)||ids.has(i.id))continue;
  const seat=(i.seat===0||i.seat===1)&&!seats.has(i.seat)?i.seat:null;ids.add(i.id);if(seat!==null)seats.add(seat);items.push({id:i.id,kind:i.kind,seat});
 }
 return {next:Math.max(whole(raw?.next,1,1e9)?raw.next:1,...items.map(i=>i.id+1)),items};
}
export function addBlade(raw,kind,seat=null){
 const blades=normalizeBlades(raw);if(!bladeDefinition(kind)||blades.items.length>=MAX_BLADES)return null;
 const free=seat!==null&&!blades.items.some(i=>i.seat===seat)?seat:null;
 return {next:blades.next+1,items:[...blades.items,{id:blades.next,kind,seat:free}]};
}
export function carryBlade(raw,id,seat){
 const blades=normalizeBlades(raw);if(seat!==0&&seat!==1||id!==null&&!blades.items.some(i=>i.id===id))return null;
 return {...blades,items:blades.items.map(i=>i.id===id?{...i,seat}:i.seat===seat?{...i,seat:null}:i)};
}
export function applyBlades(agents,raw){
 for(const item of normalizeBlades(raw).items){const a=item.seat===null?null:agents[item.seat];if(a){a.blade=item.kind;a.bladeId=item.id;}}
}
// A blade picked up out there goes home in the pocket of whoever took it.
export function settleBlades(raw,agents,success=true){
 let blades=normalizeBlades(raw);
 for(const [seat,a] of (Array.isArray(agents)?agents:[]).slice(0,2).entries())if(success&&a?.hp>0&&!a.bladeId&&bladeOf(a))blades=addBlade(blades,bladeOf(a).id,seat)??blades;
 return blades;
}
