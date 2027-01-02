import {AMMO_LOTS} from './ammunitionCatalog.js';
// Fictional supplier confidence. Company-wide, not individual operative XP.
export const NEXO_TRUST_LABELS=Object.freeze(['Desconocidos','Clientes fiables','Contacto de confianza','Acceso reservado']);
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
export function newNexoReputation(legacy=false){return {version:1,wins:0,recent:[],legacy};}
export function normalizeNexoReputation(value,legacy=true){
 if(value?.version!==1)return newNexoReputation(legacy);
 const recent=Array.isArray(value.recent)?value.recent.filter(n=>Number.isInteger(n)&&n>=0&&n<=3).slice(-5):[];
 return {version:1,wins:Math.max(count(value.wins),recent.filter(n=>n>0).length),recent,legacy:value.legacy===true};
}
export function nexoOutcome(report){
 if(report?.success!==true)return 0;
 // An extraction under general alarm or with serious losses is a success,
 // but not strong evidence that the supplier can rely on the company.
 if(report.alarm===true||(Number.isFinite(report.health)&&report.health<100))return 1;
 return report.clean===true?3:2;
}
export function recordNexoOutcome(value,report){
 const old=normalizeNexoReputation(value),outcome=nexoOutcome(report);
 return {...old,wins:Math.min(Number.MAX_SAFE_INTEGER,old.wins+(outcome>0?1:0)),recent:[...old.recent,outcome].slice(-5)};
}
export function nexoTrustTier(value){
 const {wins,recent}=normalizeNexoReputation(value),successes=recent.filter(n=>n>0).length,reliable=recent.filter(n=>n>=2).length;
 if(wins>=10&&recent.length===5&&successes>=4&&reliable>=4)return 3;
 if(wins>=5&&recent.length>=4&&successes>=4&&reliable>=3)return 2;
 if(wins>=2&&successes>=2&&successes*3>=recent.length*2)return 1;
 return 0;
}
// Preserve old games' stock and trading access during five new recorded
// operations. No historical results are invented from missing evidence.
export function nexoAccessTier(value){
 if(!value)return 3; // legacy standalone projections, without progression
 const state=normalizeNexoReputation(value);
 return state.legacy&&state.recent.length<5?3:nexoTrustTier(state);
}
const itemTiers=Object.freeze({
 // A nobody gets a worn Makarov and no 9 × 19 mm at all. Service pistols need trust,
 // SMGs a proven client, and the best kit is kept for Joaquim's top clients.
 weapons:Object.freeze({makarov:0,p22:0,'beretta-84':1,p38:1,hipower:1,'astra-600':1,'lcp-380':1,sidearm:1,glock17:1,p226:1,r870:1,ppk:1,cz82:1,service:2,usp:2,'cz-p10':2,p99:2,uzi:2,'usp-compact':3,mp5:3,mp7:3,p90:3}),
 accessories:Object.freeze({'extended-mag':0,optic:1,suppressor:2}),
 // Junk rounds for anyone; reliable service rounds need trust; expanding and
 // subsonic rounds a trusted contact; premium and piercing for top clients.
 ammo:Object.freeze(Object.fromEntries(AMMO_LOTS.map(l=>[l.id,{surplus:0,standard:1,hollow:2,subsonic:2,piercing:3,premium:3}[l.quality]])))
});
export function nexoItemTier(group,id){
 const items=Object.hasOwn(itemTiers,group)?itemTiers[group]:null;
 return items&&Object.hasOwn(items,id)?items[id]:Infinity;
}
export function nexoCanOffer(reputation,group,id){return nexoItemTier(group,id)<=nexoAccessTier(reputation);}
// Stable pseudorandomness per committed run: no new draw on opening Joaquim,
// reloading, or retrying a failed persistence write.
export function nexoDeliveryDraw(run,salt=0){
 let n=(Math.imul(run>>>0,0x9e3779b1)^Math.imul(Math.floor(run/4294967296),0x85ebca6b)^Math.imul(salt+1,0xc2b2ae35))>>>0;
 n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);
 return ((n^(n>>>16))>>>0)/4294967296;
}
