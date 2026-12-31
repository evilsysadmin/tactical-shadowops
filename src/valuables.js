// What comes out of other people's pockets. It is worth nothing until somebody
// who knows the trade puts a price on it. Game figures.
export const VALUABLES=Object.freeze({
 phone:{name:'Móvil',worth:[24]},
 // A stolen card is good until its owner finds a telephone.
 card:{name:'Tarjeta de crédito',worth:[44,20,6]},
 watch:{name:'Reloj',worth:[58]}
});
export const MAX_VALUABLES=40;
const isKind=kind=>typeof kind==='string'&&Object.hasOwn(VALUABLES,kind),runOf=v=>Number.isSafeInteger(v)&&v>=0?v:0;
// Each one remembers the operation it came from.
export const normalizeValuables=raw=>Array.isArray(raw)?raw.filter(v=>isKind(v?.kind)&&Number.isSafeInteger(v.run)&&v.run>=0).map(({kind,run})=>({kind,run})).slice(-MAX_VALUABLES):[];
export const addValuables=(raw,kinds,run)=>normalizeValuables([...normalizeValuables(raw),...(Array.isArray(kinds)?kinds:[]).filter(isKind).slice(0,12).map(kind=>({kind,run:runOf(run)}))]);
export const worthOf=({kind,run},settled)=>{const {worth}=VALUABLES[kind];return worth.length===1?worth[0]:worth[Math.max(0,runOf(settled)-run)]??0;};
// Best first, one line per kind and age: the counter shows them in piles.
export function findRows(wallet,broker){
 const settled=runOf(wallet?.settled),piles=new Map();
 for(const item of normalizeValuables(wallet?.valuables)){
  const refund=Math.floor(worthOf(item,settled)*(broker?.appraises?.[item.kind]??0));if(refund<1)continue;
  const id=item.kind+'-'+item.run,pile=piles.get(id);if(pile)pile.left++;else piles.set(id,{id,kind:item.kind,label:VALUABLES[item.kind].name,refund,left:1,cooling:VALUABLES[item.kind].worth.length>1&&settled>item.run});
 }
 return [...piles.values()].sort((a,b)=>b.refund-a.refund);
}
export function takeValuable(raw,id){
 const list=normalizeValuables(raw),at=list.findIndex(v=>v.kind+'-'+v.run===id);return at<0?null:list.filter((_,i)=>i!==at);
}

// All recovered objects, even those which have expired or have no known buyer.
export function inventoryValuables(wallet,brokers=[]){
 const settled=runOf(wallet?.settled),piles=new Map();
 for(const item of normalizeValuables(wallet?.valuables)){
  const id=item.kind+'-'+item.run,row=piles.get(id);
  if(row){row.quantity++;continue;}
  const worth=worthOf(item,settled),buyers=brokers.map(b=>({id:b.id,name:b.name,refund:Math.floor(worth*(b.appraises?.[item.kind]??0))})).filter(b=>b.refund>0).sort((a,b)=>b.refund-a.refund);
  piles.set(id,{id,kind:item.kind,name:VALUABLES[item.kind].name,run:item.run,quantity:1,expired:worth===0,buyers});
 }
 return [...piles.values()].sort((a,b)=>a.kind.localeCompare(b.kind)||b.run-a.run);
}
