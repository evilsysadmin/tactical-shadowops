import {validLootAppearanceSeed} from './lootAppearance.js';
const CITY=/^[\p{L} ]{2,24}$/u;
const positive=n=>Number.isSafeInteger(n)&&n>0;
const MAX_RECORDS=96;
// Fictional investigation clock: a sparse or partly cleaned scene takes more
// completed operations to match than an untouched pile of cases.
export function ballisticDelay(fired,left){
 if(left<=0)return null;
 if(left<fired)return left===1?3:left<=3?2:1;
 return left>=5?0:left>=3?1:2;
}
export function normalizeBallisticEvidence(raw,settled){
 const result=[],seen=new Set();
 for(const row of Array.isArray(raw)?raw:[]){
  if(!positive(row?.serial)||!positive(row.run)||row.run>settled||typeof row.city!=='string'||!CITY.test(row.city)||!positive(row.fired)||!positive(row.left)||row.left>row.fired||!Number.isSafeInteger(row.matchAt)||row.matchAt!==row.run+ballisticDelay(row.fired,row.left))continue;
  const key=row.serial+':'+row.run+':'+row.city;if(seen.has(key))continue;seen.add(key);
  result.push({serial:row.serial,city:row.city,run:row.run,fired:row.fired,left:row.left,matchAt:row.matchAt});
 }
 return result.sort((a,b)=>b.run-a.run).slice(0,MAX_RECORDS);
}
// Names and slots in the report are mapped against the issued weapon ledger,
// never against the current stash or the currently selected weapon.
export function missionBallisticRows(report,binding,items,city,run){
 const rows=[],legacy=[],bySerial=new Map();
 const groups=Array.isArray(report?.casingEvidence)?report.casingEvidence:[];
 const add=(serial,fired,left)=>{if(!positive(serial)||!positive(fired)||!Number.isSafeInteger(left)||left<0||left>fired)return;const old=bySerial.get(serial)??{fired:0,left:0};bySerial.set(serial,{fired:old.fired+fired,left:old.left+left});};
 for(const [name,slots] of Object.entries(report?.equipmentUse??{}))for(const [slot,count] of Object.entries(slots)){
  const serial=binding?.assignments?.[name]?.[slot];if(!positive(serial)||!positive(count))continue;
  const matching=groups.filter(g=>!g.loot&&g.agent===name&&g.slot===slot&&positive(g.fired)&&Number.isSafeInteger(g.left)&&g.left>=0&&g.left<=g.fired);
  const total=matching.reduce((n,g)=>n+g.fired,0);
  if(total===count)add(serial,total,matching.reduce((n,g)=>n+g.left,0));
  else if(!(Array.isArray(report.cleanedWeaponSlots?.[name])&&report.cleanedWeaponSlots[name].includes(slot)))legacy.push(serial);
 }
 for(const group of groups){
  if(!group.loot||!validLootAppearanceSeed(group.appearanceSeed))continue;
  const guns=items.filter(g=>g.salvageRun===run&&g.model===group.model&&g.appearanceSeed===group.appearanceSeed);
  if(guns.length===1)add(guns[0].serial,group.fired,group.left);
 }
 for(const [serial,{fired,left}] of bySerial)if(left>0)rows.push({serial,city,run,fired,left,matchAt:run+ballisticDelay(fired,left)});
 return {rows,legacy};
}
export function settleBallisticEvidence(previous,rows,run,owned){
 const evidence=normalizeBallisticEvidence([...rows,...(previous??[])],run),matched=evidence.filter(row=>row.matchAt===run&&owned.has(row.serial)).map(row=>row.serial);
 return {evidence,matched:[...new Set(matched)]};
}

// What the crew left on the floor, said the way they would say it.
const listed=names=>names.length>1?names.slice(0,-1).join(', ')+' y '+names.at(-1):names[0];
export function casingNote(rows,run,nameOf){
 if(!rows?.length)return '';const left=rows.reduce((n,r)=>n+r.left,0),known=rows.filter(r=>r.matchAt<=run).map(nameOf),later=rows.filter(r=>r.matchAt>run).map(nameOf);
 return (left===1?'Se quedó allí un casquillo.':'Se quedaron allí '+left+' casquillos.')+(known.length?' La policía ya tiene la huella de '+listed(known)+'.':'')+(later.length?' Con '+listed(later)+' tardarán más.':'');
}
