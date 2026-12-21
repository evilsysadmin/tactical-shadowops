import {captureSaveSnapshot,restoreSaveSnapshot,validSaveSnapshot} from './saveSnapshot.js';
// Compare semantic JSON, not storage insertion order. Snapshots originate
// from bounded JSON envelopes; no timestamps or guessed merge of game state.
function canonical(v){
 if(Array.isArray(v))return '['+v.map(canonical).join(',')+']';
 if(v!==null&&typeof v==='object')return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';
 return JSON.stringify(v);
}
const equal=(a,b)=>canonical(a)===canonical(b);
const empty=s=>Object.keys(s.slots).length===0;
const validRevision=v=>Number.isSafeInteger(v)&&v>=0&&v<Number.MAX_SAFE_INTEGER;
export function planSaveReconciliation(local,remote){
 if(!validSaveSnapshot(local))return {status:'protected_local'};
 if(remote?.status==='empty'&&remote.revision===0)
  return empty(local)?{status:'ready',revision:0}:{status:'choose_upload',revision:0};
 if(remote?.status==='available'&&validRevision(remote.revision)&&remote.revision>0&&validSaveSnapshot(remote.snapshot)){
  if(equal(local,remote.snapshot))return {status:'ready',revision:remote.revision};
  return {status:empty(local)?'restore_remote':'choose_version',revision:remote.revision};
 }
 return {status:remote?.status==='protected_save'?'protected_remote':'local_only'};
}
// A single document owns a reconciliation session. Start before game readers
// initialize, and require explicit consent for competing or local-only saves.
export function createSaveReconciliation({storage,transport}){
 let initial=null,remote=null,revision=null,baseline=null,phase='idle',busy=false;
 const stop=()=>{phase='stopped';};
 const status=()=>phase;
 function current(){try{return captureSaveSnapshot(storage);}catch{return null;}}
 async function start(){
  if(phase!=='idle')return {status:phase};
  phase='loading';initial=current();
  if(!initial){phase='protected_local';return {status:phase};}
  try{remote=await transport.load();}catch{remote={status:'unavailable'};}
  if(phase==='stopped')return {status:phase};
  const latest=current();
  if(!latest||!equal(latest.raw,initial.raw)){phase='local_changed';return {status:phase};}
  const plan=planSaveReconciliation(initial.snapshot,remote);
  phase=plan.status;revision=plan.revision??null;
  if(phase==='ready')baseline=initial.snapshot;
  return plan;
 }
 async function choose(choice){
  if(busy||!['choose_upload','choose_version','restore_remote'].includes(phase))return {status:phase};
  if(choice==='local_only'){phase='local_only';return {status:phase};}
  const now=current();
  if(!now||!equal(now.raw,initial.raw)){phase='local_changed';return {status:phase};}
  if(choice==='remote'&&remote.status==='available'){
   const restored=restoreSaveSnapshot(storage,remote.snapshot,initial.raw);
   if(!restored.ok){phase=restored.reason;return {status:phase};}
   baseline=remote.snapshot;phase='ready';return {status:phase,revision};
  }
  // 'replace' is the player's explicit new game: their fresh local save
  // supersedes the account copy, even when the local side is empty.
  if(!(choice==='replace'||choice==='local'&&phase!=='restore_remote'))return {status:phase};
  busy=true;
  try{
   const ack=await transport.save(revision,initial.snapshot);
   if(phase==='stopped')return {status:phase};
   if(ack?.status==='saved'&&ack.revision===revision+1){revision=ack.revision;baseline=initial.snapshot;phase='ready';return {status:'saved',revision};}
   phase=ack?.status==='conflict'?'conflict':'local_only';return {status:phase};
  }catch{if(phase!=='stopped')phase='local_only';return {status:phase};}
  finally{busy=false;}
 }
 async function flush(){
  if(phase!=='ready'||busy)return {status:busy?'busy':phase};
  const now=current();
  if(!now){phase='protected_local';return {status:phase};}
  if(equal(now.snapshot,baseline))return {status:'unchanged',revision};
  // A local reset is also a snapshot change; no delete API is needed.
  busy=true;
  try{
   const ack=await transport.save(revision,now.snapshot);
   if(phase==='stopped')return {status:phase};
   if(ack?.status==='saved'&&ack.revision===revision+1){
    revision=ack.revision;baseline=now.snapshot;return {status:'saved',revision};
   }
   phase=ack?.status==='conflict'?'conflict':'local_only';return {status:phase};
  }catch{if(phase!=='stopped')phase='local_only';return {status:phase};}
  finally{busy=false;}
 }
 return Object.freeze({start,choose,flush,status,stop});
}
