// Cold steel: dirty and it works. One blade a head, never runs out of rounds.
// Fictional game balance. `handling` moves the odds of landing a blow; `vest`
// and `plates` are the share of the damage that gets through each armour.
export const BLADES=Object.freeze({
 navaja:Object.freeze({id:'navaja',name:'Navaja',price:25,damage:9,handling:6,vest:.5,plates:.3,feel:'Ligera',takedown:8,skill:.15,note:'Cabe en cualquier bolsillo.'}),
 cuchillo:Object.freeze({id:'cuchillo',name:'Cuchillo',price:70,damage:14,handling:3,vest:.75,plates:.35,feel:'Equilibrado',takedown:15,skill:.25,note:'El que mejor calla a un centinela.'}),
 machete:Object.freeze({id:'machete',name:'Machete',price:55,damage:22,handling:-8,vest:.6,plates:.45,feel:'Pesado',takedown:3,skill:.2,note:'Bruto en la pelea, torpe en el sigilo.'})
});
export const bladeDefinition=id=>typeof id==='string'&&Object.hasOwn(BLADES,id)?BLADES[id]:null;
// Saves from before blades were gear only remember that there was a knife.
export const bladeOf=a=>bladeDefinition(a?.blade)??(a?.knife===true?BLADES.navaja:null);
export const bladeStats=id=>{const b=bladeDefinition(id);return b?'Daño +'+b.damage+' · '+b.feel+' · Atraviesa: chaleco '+Math.round(b.vest*100)+' %, placas '+Math.round(b.plates*100)+' %':'';};
// Some rivals keep one in the boot. It depends only on who they are and on the
// mission, so searching again or loading a save finds the same.
const STREET=Object.freeze({thug:[30,'navaja','navaja','cuchillo'],'gang-soldier':[25,'navaja','cuchillo'],lieutenant:[20,'cuchillo'],biker:[35,'navaja','cuchillo','machete'],militia:[30,'machete','cuchillo'],zealot:[35,'machete','cuchillo'],soldier:[25,'cuchillo']});
export function rivalBlade(profileId,index,seed){
 const row=typeof profileId==='string'&&Object.hasOwn(STREET,profileId)?STREET[profileId]:null;if(!row||!Number.isSafeInteger(seed))return null;
 let n=Math.imul((seed>>>0)^Math.imul(index+1,0x9e3779b1),0x85ebca6b);n^=n>>>13;n=Math.imul(n,0xc2b2ae35);n=(n^(n>>>16))>>>0;
 return n%100<row[0]?row[1+(n>>>8)%(row.length-1)]:null;
}
// One in the hand; whatever else turns up goes in the bag.
export function pocketBlade(agent,kind){if(!bladeDefinition(kind))return false;if(bladeOf(agent))agent.spareBlades=[...(agent.spareBlades??[]),kind];else agent.blade=kind;return true;}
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
 if(success)for(const a of (Array.isArray(agents)?agents:[]).slice(0,2))if(a?.hp>0&&Array.isArray(a.spareBlades))for(const kind of a.spareBlades.slice(0,MAX_BLADES))blades=addBlade(blades,kind)??blades;
 return blades;
}
