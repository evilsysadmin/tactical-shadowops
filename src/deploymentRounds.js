import {qualityPool,takeQualities} from './roundPool.js';
import {weaponDefinition,CALIBER_BALANCE} from './loadout.js';
import {magazineRounds} from './magazines.js';
import {deploymentReserve} from './difficulty.js';
import {reconcileSlotRounds,slotRoundsByQuality} from './ammoJam.js';
// Operatives deploy with the rounds the warehouse holds, not a free full load.
const SLOTS=['primary','secondary'];
const safe=n=>Number.isSafeInteger(n)&&n>=0?n:0;
// What each weapon would carry full: its magazine, then its reserve after
// difficulty modifiers. Read before the deployment is sealed.
// With magazines counted, the spares on the belt decide the reserve.
export function deploymentRoundNeeds(agents,difficulty,magazines=null){
 const needs=[];
 (Array.isArray(agents)?agents:[]).forEach((a,index)=>{
  for(const key of SLOTS){
   const slot=a?.loadout?.slots?.[key],caliber=weaponDefinition(slot?.weapon)?.caliber;
   if(!caliber)continue;
   const belt=magazines?.[a.name]?.[key],held=belt?magazineRounds(slot,belt):{magazine:safe(slot.magazine),reserve:safe(slot.reserve)};
   const magazine=held.magazine,reserve=deploymentReserve(held.reserve,difficulty);
   needs.push({...(belt?{spares:belt.carried}:{}),index,name:a.name,owner:a.serviceId??a.name??null,key,weapon:slot.weapon,caliber,magazine,reserve,rounds:magazine+reserve});
  }
 });
 return needs;
}
// Load each weapon exactly as planned in the briefing: the magazine in its
// order, the reserve by quality. Each round remembers its quality: bad
// rounds jam.
export function applyDeploymentRounds(agents,needs,loads){
 needs.forEach((need,i)=>{
  const slot=agents?.[need.index]?.loadout?.slots?.[need.key],load=loads?.[i];
  if(!slot||slot.weapon!==need.weapon||!load)return;
  const magazine=Array.isArray(load.magazine)?load.magazine:[];
  const reserve=Object.values(load.reserve??{}).reduce((n,v)=>n+safe(v),0);
  slot.magazine=Math.min(need.magazine,safe(slot.magazine),magazine.length);
  slot.reserve=Math.min(need.reserve,need.spares===undefined?safe(slot.reserve):Infinity,reserve);
  slot.magazineRounds=magazine.slice(0,slot.magazine);slot.reserveRounds={...load.reserve};
  reconcileSlotRounds(slot);
 });
}
// Shortfall per caliber, for the briefing: what is missing to deploy full.
export function deploymentRoundSummary(needs,allocated){
 const rows={};
 needs.forEach((need,i)=>{const row=rows[need.caliber]??={caliber:need.caliber,needed:0,loaded:0};row.needed+=need.rounds;row.loaded+=Math.min(safe(allocated?.[i]),need.rounds);});
 return Object.values(rows);
}
// Operatives whose every weapon would leave the base without a single round.
export function unarmedOperatives(needs,allocated,agents=[]){
 const rounds=new Map(agents.filter(a=>SLOTS.every(key=>!a.loadout?.slots?.[key]?.weapon)).map(a=>[a.name,0]));
 needs.forEach((need,i)=>rounds.set(need.name,(rounds.get(need.name)??0)+safe(allocated?.[i])));
 return [...rounds].filter(([,n])=>!n).map(([name])=>name);
}
// Rounds standing operatives carry home, by caliber and quality. A fallen
// operative's rounds are lost; rounds without a record are junk.
export function carriedRoundsEvidence(agents){
 const out={};
 const add=(caliber,byQuality)=>{
  if(!Object.hasOwn(CALIBER_BALANCE,caliber??''))return;
  for(const [q,n] of Object.entries(byQuality))if(n>0){const row=out[caliber]??={};row[q]=(row[q]??0)+n;}
 };
 for(const a of Array.isArray(agents)?agents:[]){
  if(!(a?.hp>0)||a.downed)continue;
  for(const s of Object.values(a.loadout?.slots??{})){
   if(!s)continue;
   add(weaponDefinition(s.weapon)?.caliber,slotRoundsByQuality(s));
   const original=s.lootWeapon?.original;
   if(original)add(weaponDefinition(original.weapon)?.caliber,slotRoundsByQuality(original));
   // Set-aside rounds bring their recorded quality; anything unrecorded is junk.
   const grades=qualityPool(s.lootWeapon?.roundQualities??s.caliberReserveQualities);
   for(const [caliber,n] of Object.entries(s.lootWeapon?.ammoByCaliber??s.caliberReserves??{}))add(caliber,takeQualities({[caliber]:grades[caliber]??{}},caliber,safe(n)));
  }
 }
 return out;
}
