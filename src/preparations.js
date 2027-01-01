import {idle} from './nightEvents.js';
// Something arranged beforehand. One thing per job, paid in advance, and it
// is there on the night: no second chances and no refunds.
const thing=(id,label,cost,note,offered,apply)=>Object.freeze({id,label,cost,note,offered,apply});
const sleepers=state=>(state.guards??[]).filter((g,i)=>idle(state,g,i)&&g.rank!=='elite');
const lampsBy=(state,from)=>(state.security?.lamps??[]).filter(l=>!l.hacked).sort((a,b)=>Math.hypot(a.x-from.x,a.y-from.y)-Math.hypot(b.x-from.x,b.y-from.y));
export const LAMPS_OUT=2,DETOUR=2;
export const PREPARATIONS=Object.freeze([
 thing('guard','Comprar a un vigilante',80,'Uno de ellos se quedará dormido. Casualmente.',s=>sleepers(s).length>1,s=>{const g=sleepers(s).sort((a,b)=>(a.profile?.level??0)-(b.profile?.level??0))[0];if(g){g.dozing=true;g.route=[];}}),
 thing('lamps','Un electricista torpe',40,'Las luces más cercanas a la entrada no funcionarán.',(s,exit)=>lampsBy(s,exit).length>1,(s,exit)=>{for(const l of lampsBy(s,exit).slice(0,LAMPS_OUT))l.hacked=true;}),
 thing('key','Copia de una tarjeta',50,'Abre una cerradura electrónica sin tocarla.',s=>(s.security?.locks??[]).length>0,s=>{s.keycards=(s.keycards??0)+1;}),
 thing('roadworks','Obras en la calle',45,'Si alguien llama a la policía, dará un rodeo.',s=>!!s.police,s=>{s.police.detour=DETOUR;})
]);
const byId=id=>PREPARATIONS.find(p=>p.id===id)??null;
export function normalizePrep(value,issued){
 return value&&value.issued===issued&&Number.isSafeInteger(issued)&&typeof value.key==='string'&&value.key.length>0&&value.key.length<=512&&byId(value.id)?{key:value.key,issued,id:value.id}:null;
}
export const prepFor=(wallet,key)=>{const p=normalizePrep(wallet?.prep,wallet?.issued);return p&&p.key===key?byId(p.id):null;};
export function prepQuote(wallet,key,id){
 const item=byId(id),reject=reason=>({ok:false,reason,cost:item?.cost??0});
 if(!item||typeof key!=='string'||!key.length||key.length>512)return reject('scope');
 if(prepFor(wallet,key))return reject('complete');
 return Number.isSafeInteger(wallet?.balance)&&wallet.balance>=item.cost?{ok:true,reason:null,cost:item.cost}:reject('funds');
}
export const prepOffers=sim=>PREPARATIONS.filter(p=>p.offered(sim.state,sim.exit));
// On the night itself, before anybody moves.
export function applyPrep(sim,wallet,key){
 const item=prepFor(wallet,key);if(!item||!item.offered(sim.state,sim.exit))return null;
 item.apply(sim.state,sim.exit);return item.id;
}
