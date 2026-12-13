// Local diagnostics only. Nominal decoded RGBA8 bytes, not measured VRAM.
export const DIRECTIONAL_ART_BUDGET=80*1024*1024;
const groups=['idle','walk','aim'];
const scenes=new WeakMap();
const counters=()=>({requested:0,pending:0,loaded:0,failed:0,rgbaBytes:0});
export function createDirectionalArtMetrics(budgetBytes=DIRECTIONAL_ART_BUDGET){
 const records=new Map(),listeners=new Set();
 const snapshot=()=>{
  const total=counters(),byKind=Object.fromEntries(groups.map(k=>[k,counters()]));
  const failures={network:0,timeout:0,dimensions:0,registration:0};
  for(const entry of records.values()){
   const bytes=entry.status==='loaded'?entry.width*entry.height*4:0;
   for(const count of [total,byKind[entry.kind]]){
    count.requested++;count[entry.status]++;count.rgbaBytes+=bytes;
   }
   if(entry.status==='failed')failures[entry.reason]++;
  }
  return {...total,byKind,failures,budgetBytes,overBudget:total.rgbaBytes>budgetBytes};
 };
 const notify=()=>{const value=snapshot();for(const listener of listeners){try{listener(value);}catch(error){console.warn('[directional metrics]',error);}}};
 const transition=(key,entry)=>{
  if(records.get(key)?.status!=='pending')return;
  records.set(key,{...records.get(key),...entry});notify();
 };
 return {
  request(key,kind){
   if(!groups.includes(kind)||records.has(key))return;
   records.set(key,{kind,status:'pending'});notify();
  },
  loaded(key,width,height){transition(key,{status:'loaded',width,height});},
  failed(key,reason){transition(key,{status:'failed',reason:Object.hasOwn({network:1,timeout:1,dimensions:1,registration:1},reason)?reason:'network'});},
  snapshot,
  subscribe(listener){listeners.add(listener);try{listener(snapshot());}catch(error){console.warn('[directional metrics]',error);}return ()=>listeners.delete(listener);}
 };
}
export function directionalArtMetrics(scene){
 if(!scenes.has(scene))scenes.set(scene,createDirectionalArtMetrics());
 return scenes.get(scene);
}
