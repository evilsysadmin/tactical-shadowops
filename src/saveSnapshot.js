import {validateRoster} from './operativeRoster.js';
// Explicit slots only: preferences, browser scores and foreign keys stay local.
export const SAVE_SLOTS=Object.freeze({
 career:'tactical-shadowops:career:v1',
 economy:'tactical-shadowops:economy:v1',
 roster:'tactical-shadowops:roster:v1',
 deployment:'tactical-shadowops:deployment:v1',
 campaign:'tactical-shadowops:campaign:black-ledger:v1',
 contracts:'tactical-shadowops:contracts:v1',
 mission:'tactical-shadowops.mission.v1'
});
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const valid={
 career:v=>object(v.operatives),economy:()=>true,roster:v=>!!validateRoster(v),
 deployment:v=>object(v.choices),campaign:v=>Array.isArray(v.stages)&&v.stages.length===3&&v.stages.every(object),
 contracts:v=>object(v.record),mission:v=>typeof v.scenario==='string'&&['turns','realtime'].includes(v.mode)&&object(v.sim)
};
export function validSaveSnapshot(s){
 return object(s)&&s.version===1&&Object.keys(s).sort().join(',')==='slots,version'&&object(s.slots)&&
 Object.entries(s.slots).every(([k,v])=>Object.hasOwn(valid,k)&&object(v)&&(k==='mission'||v.version===1)&&valid[k](v));
}
const readRaw=storage=>Object.fromEntries(Object.entries(SAVE_SLOTS).map(([slot,key])=>[slot,storage.getItem(key)]));
function decodeRaw(raw){
 const slots={};
 for(const [slot,value] of Object.entries(raw)){
  if(value!==null)slots[slot]=JSON.parse(value);
 }
 const snapshot={version:1,slots};
 if(!validSaveSnapshot(snapshot))throw Error('Unsupported local save snapshot');
 if(new TextEncoder().encode(JSON.stringify(snapshot)).length>512*1024-128)throw Error('Save snapshot exceeds budget');
 return {snapshot,raw};
}
export function captureSaveSnapshot(storage){return decodeRaw(readRaw(storage));}
// Call only before the game starts, after an explicit reconciliation decision.
// Compare the exact local bytes read by the caller before replacing any slot.
export function restoreSaveSnapshot(storage,snapshot,expectedRaw){
 if(!validSaveSnapshot(snapshot))return {ok:false,reason:'invalid_snapshot'};
 let before;
 try{before=readRaw(storage);}catch{return {ok:false,reason:'protected_local'};}
 if(!object(expectedRaw)||Object.keys(expectedRaw).length!==Object.keys(SAVE_SLOTS).length||Object.keys(SAVE_SLOTS).some(k=>!Object.hasOwn(expectedRaw,k)||before[k]!==expectedRaw[k]))return {ok:false,reason:'local_changed'};
 // Do not discard unknown or corrupt existing state, even on an explicit restore.
 try{decodeRaw(before);}catch{return {ok:false,reason:'protected_local'};}
 const encoded={};
 try{
  for(const [slot,value] of Object.entries(snapshot.slots))encoded[slot]=JSON.stringify(value);
  if(new TextEncoder().encode(JSON.stringify(snapshot)).length>512*1024-128)return {ok:false,reason:'too_large'};
 }catch{return {ok:false,reason:'invalid_snapshot'};}
 const touched=[];
 try{
  for(const [slot,key] of Object.entries(SAVE_SLOTS)){
   const value=Object.hasOwn(encoded,slot)?encoded[slot]:null;
   if(before[slot]===value)continue;
   touched.push(slot);
   if(value===null)storage.removeItem(key);else storage.setItem(key,value);
  }
  return {ok:true};
 }catch{
  let restored=true;
  for(const slot of touched.reverse()){
   try{if(before[slot]===null)storage.removeItem(SAVE_SLOTS[slot]);else storage.setItem(SAVE_SLOTS[slot],before[slot]);}catch{restored=false;}
  }
  return {ok:false,reason:'storage_failed',restored};
 }
}
