import {concealmentOf,hidden} from './concealment.js';
import {cityRoute} from './jobExpenses.js';
import {canVisit} from './travel.js';
// Iron that travels without its owners. Anybody can hand a crate to a parcel
// firm; the drivers who never open the back are met through a broker abroad.
// Fictional firms, people and prices.
export const CARRIERS=Object.freeze([
 {id:'rayo',name:'Rayo Postal',base:10,per:5,risk:27},
 {id:'bultos',name:'Bultos Paco',base:22,per:8,risk:18},
 {id:'nikos',name:'El carguero de Nikos',base:42,per:13,risk:9,by:'legrec'},
 {id:'dragan',name:'La furgoneta de Dragan',base:58,per:16,risk:5,by:'goran'}
]);
export const MAX_CRATE=6,FRIEND_TRUST=2;
export const knownCarriers=record=>CARRIERS.filter(c=>!c.by||(record?.brokerTies?.[c.by]?.trust??0)>=FRIEND_TRUST);
const bulk=id=>1+(100-concealmentOf(id))/50;
export function parcelQuote(id,city,models,{heat=0,craft=50}={}){
 const c=CARRIERS.find(x=>x.id===id),route=cityRoute(city);if(!c||!route||!canVisit(city)||!models.length||models.length>MAX_CRATE)return null;
 const load=models.reduce((sum,m)=>sum+bulk(m),0);
 return {id,name:c.name,price:Math.round((c.base+c.per*load)*(1+route.fare/200)),risk:Math.max(2,Math.min(80,Math.round((c.risk+route.watch*3+Math.max(0,Math.min(100,heat))*.2+load*1.2)*hidden(craft))))};
}
// One luck per trip: closing the page or packing again changes nothing.
export function parcelLost(quote,city,run,back=false){
 let h=2166136261;for(const ch of 'parcel|'+city+'|'+run+'|'+(back?'back':'out'))h=Math.imul(h^ch.charCodeAt(0),16777619);
 h=Math.imul(h^(h>>>15),0x5bd1e995);return ((h^(h>>>13))>>>0)%100<quote.risk;
}
