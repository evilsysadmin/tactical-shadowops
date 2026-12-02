// No implicit migration: legacy saves are not claimed by the first signed-in user.
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export const validSubject=value=>typeof value==='string'&&UUID.test(value);
const isGameKey=key=>typeof key==='string'&&(key.startsWith('tactical-shadowops:')||key.startsWith('tactical-shadowops.'));
export function scopedStorage(storage,subject){
 if(!validSubject(subject)||!storage)throw Error('Verified account storage required');
 const prefix='tactical-account:'+subject+':';
 const physical=key=>{if(!isGameKey(key))throw Error('Unknown game storage key');return prefix+key;};
 const keys=()=>Array.from({length:storage.length},(_,i)=>storage.key(i)).filter(key=>typeof key==='string'&&key.startsWith(prefix)&&isGameKey(key.slice(prefix.length))).map(key=>key.slice(prefix.length));
 return Object.freeze({
  get length(){return keys().length;},
  key(index){return keys()[index]??null;},
  getItem(key){return storage.getItem(physical(key));},
  setItem(key,value){storage.setItem(physical(key),String(value));},
  removeItem(key){storage.removeItem(physical(key));}
 });
}
let current=null;
let configured=false;
export function configureGameStorage(storage,subject){
 if(configured)throw Error('Game storage already initialized');
 current=subject===null?storage:scopedStorage(storage,subject);
 configured=true;
}
export function gameStorage(){if(!configured)throw Error('Game storage not initialized');return current;}
