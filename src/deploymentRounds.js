import {weaponDefinition} from './loadout.js';
import {deploymentReserve} from './difficulty.js';
import {agentRoundsByCaliber} from './campaignSupplies.js';
import {slotAmmoMix} from './ammoJam.js';
// Operatives deploy with the rounds the warehouse holds, not a free full load.
const SLOTS=['primary','secondary'];
const safe=n=>Number.isSafeInteger(n)&&n>=0?n:0;
// What each weapon would carry full: its magazine, then its reserve after
// difficulty modifiers. Read before the deployment is sealed.
export function deploymentRoundNeeds(agents,difficulty){
 const needs=[];
 (Array.isArray(agents)?agents:[]).forEach((a,index)=>{
  for(const key of SLOTS){
   const slot=a?.loadout?.slots?.[key],caliber=weaponDefinition(slot?.weapon)?.caliber;
   if(!caliber)continue;
   const magazine=safe(slot.magazine),reserve=deploymentReserve(safe(slot.reserve),difficulty);
   needs.push({index,name:a.name,key,weapon:slot.weapon,caliber,magazine,reserve,rounds:magazine+reserve});
  }
 });
 return needs;
}
// Load what was drawn: the magazine first, then the reserve.
// Each weapon remembers the quality of what it was loaded with: bad rounds jam.
export function applyDeploymentRounds(agents,needs,allocated,mixes=[]){
 needs.forEach((need,i)=>{
  const slot=agents?.[need.index]?.loadout?.slots?.[need.key];
  if(!slot||slot.weapon!==need.weapon)return;
  const got=Math.min(safe(allocated?.[i]),need.rounds);
  slot.magazine=Math.min(need.magazine,safe(slot.magazine),got);slot.reserve=Math.min(got-slot.magazine,safe(slot.reserve));
  if(mixes[i])slot.ammoMix=slotAmmoMix(mixes[i]);
 });
}
// Shortfall per caliber, for the briefing: what is missing to deploy full.
export function deploymentRoundSummary(needs,allocated){
 const rows={};
 needs.forEach((need,i)=>{const row=rows[need.caliber]??={caliber:need.caliber,needed:0,loaded:0};row.needed+=need.rounds;row.loaded+=Math.min(safe(allocated?.[i]),need.rounds);});
 return Object.values(rows);
}
// Rounds standing operatives carry home. A fallen operative's rounds are lost.
export function carriedRoundsEvidence(agents){
 const out={};
 for(const a of Array.isArray(agents)?agents:[]){
  if(!(a?.hp>0)||a.downed)continue;
  for(const [caliber,n] of Object.entries(agentRoundsByCaliber(a).roundsByCaliber))if(n>0)out[caliber]=(out[caliber]??0)+n;
 }
 return out;
}
