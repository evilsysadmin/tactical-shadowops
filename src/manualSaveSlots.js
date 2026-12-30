import {captureSaveSnapshot,restoreSaveSnapshot,validSaveSnapshot} from './saveSnapshot.js';
import {LAST_NIGHT_KEY,PRESS_KEY} from './lastNight.js';

export const MANUAL_SAVE_KEY='tactical-shadowops:manual-saves:v1';
export const MANUAL_SAVE_COUNT=3;
const extraKey=key=>key===LAST_NIGHT_KEY||key===PRESS_KEY||/^tactical-shadowops\.[a-z0-9-]+\.(?:(?:global-|op-)?best|intel)\.v1(?:[.:].*)?$/.test(key);
const validExtras=value=>value!==null&&typeof value==='object'&&!Array.isArray(value)&&Object.entries(value).every(([key,raw])=>extraKey(key)&&typeof raw==='string');
function extras(storage){
 const keys=Array.from({length:storage.length},(_,i)=>storage.key(i)).filter(extraKey);
 return Object.fromEntries(keys.map(key=>[key,storage.getItem(key)]));
}
const validIndex=index=>Number.isInteger(index)&&index>=0&&index<MANUAL_SAVE_COUNT;
function readSlots(storage){
 const value=JSON.parse(storage.getItem(MANUAL_SAVE_KEY)??'null');
 if(value===null)return Array(MANUAL_SAVE_COUNT).fill(null);
 if(value.version!==1||!Array.isArray(value.slots)||value.slots.length!==MANUAL_SAVE_COUNT||!value.slots.every(slot=>slot===null||Number.isFinite(slot.at)&&validSaveSnapshot(slot.snapshot)&&validExtras(slot.extras)))throw Error('Invalid manual saves');
 return value.slots;
}
export function manualSaves(storage){
 try{return {ok:true,slots:readSlots(storage)};}catch{return {ok:false,slots:[]};}
}
export function saveManualSlot(storage,index){
 if(!validIndex(index))return {ok:false};
 try{
  const slots=readSlots(storage),{snapshot}=captureSaveSnapshot(storage);
  slots[index]={at:Date.now(),snapshot,extras:extras(storage)};
  storage.setItem(MANUAL_SAVE_KEY,JSON.stringify({version:1,slots}));
  return {ok:true};
 }catch{return {ok:false};}
}
export function loadManualSlot(storage,index){
 if(!validIndex(index))return {ok:false};
 try{
  const slot=readSlots(storage)[index];
  if(!slot)return {ok:false};
  const {raw}=captureSaveSnapshot(storage);
  const before=extras(storage),keys=new Set([...Object.keys(before),...Object.keys(slot.extras)]),touched=[];
  const rollback=()=>{let restored=true;for(const key of touched.reverse())try{if(Object.hasOwn(before,key))storage.setItem(key,before[key]);else storage.removeItem(key);}catch{restored=false;}return restored;};
  try{
   for(const key of keys){
    if(before[key]===slot.extras[key])continue;
    touched.push(key);
    if(Object.hasOwn(slot.extras,key))storage.setItem(key,slot.extras[key]);else storage.removeItem(key);
   }
  }catch{return {ok:false,restored:rollback()};}
  const result=restoreSaveSnapshot(storage,slot.snapshot,raw);
  if(!result.ok){const restored=rollback();return {...result,restored:restored&&result.restored!==false};}
  return result;
 }catch{return {ok:false};}
}
