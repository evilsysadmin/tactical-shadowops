import {MANUAL_SAVE_KEY} from './manualSaveSlots.js';
import {AUDIO_LEVELS_KEY} from './audioPreferences.js';
// Browser-local only. Keep unrelated applications on a shared origin and
// player preferences intact; include both historical progress namespaces.
export function isLocalProgressKey(key){
 return typeof key==='string'&&key!==AUDIO_LEVELS_KEY&&key!==MANUAL_SAVE_KEY&&(key.startsWith('tactical-shadowops:')||key.startsWith('tactical-shadowops.'));
}
export function resetLocalProgress(storage){
 if(!storage)return {ok:false,restored:true};
 const entries=[],removed=[];
 try{
  for(let i=0;i<storage.length;i++){
   const key=storage.key(i);if(isLocalProgressKey(key))entries.push([key,storage.getItem(key)]);
  }
  for(const [key,value] of entries){
   storage.removeItem(key);removed.push([key,value]);
  }
  return {ok:true,removed:removed.length};
 }catch{
  let restored=true;
  for(const [key,value] of removed){
   try{if(value!==null)storage.setItem(key,value);}catch{restored=false;}
  }
  return {ok:false,restored};
 }
}
