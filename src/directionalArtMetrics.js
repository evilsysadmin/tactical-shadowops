// Local diagnostics only. Nominal decoded RGBA8 bytes, not measured VRAM.
export const DIRECTIONAL_ART_BUDGET=80*1024*1024;
const groups=['idle','walk','aim'];
const scenes=new WeakMap();
const counters=()=>({requested:0,pending:0,loaded:0,failed:0,rgbaBytes:0});
const round=n=>Math.round(n*100)/100;
function summarizeDurations(entries,status){
 const valid=entries.filter(e=>e.status===status&&Number.isFinite(e.durationMs));
 if(!valid.length)return {samples:0,meanMs:null,p95Ms:null,maxMs:null,slowestKey:null};
 valid.sort((a,b)=>a.durationMs-b.durationMs);
 const last=valid.at(-1);
 return {samples:valid.length,meanMs:round(valid.reduce((s,e)=>s+e.durationMs,0)/valid.length),
  p95Ms:round(valid[Math.ceil(valid.length*.95)-1].durationMs),maxMs:round(last.durationMs),slowestKey:last.key};
}
export function createDirectionalArtMetrics(budgetBytes=DIRECTIONAL_ART_BUDGET,now=()=>performance.now()){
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
  const entries=[...records].map(([key,entry])=>({...entry,key}));
  const timing=items=>({ready:summarizeDurations(items,'loaded'),failed:summarizeDurations(items,'failed')});
  return {...total,byKind,failures,budgetBytes,overBudget:total.rgbaBytes>budgetBytes,
   timing:timing(entries),timingByKind:Object.fromEntries(groups.map(kind=>[kind,timing(entries.filter(e=>e.kind===kind))]))};

 };
 const notify=()=>{const value=snapshot();for(const listener of listeners){try{listener(value);}catch(error){console.warn('[directional metrics]',error);}}};
 const transition=(key,entry)=>{
  if(records.get(key)?.status!=='pending')return;
  const previous=records.get(key),ended=now();
  const durationMs=Number.isFinite(previous.started)&&Number.isFinite(ended)&&ended>=previous.started?ended-previous.started:null;
  records.set(key,{...previous,...entry,durationMs});notify();
 };
 return {
  request(key,kind){
   if(!groups.includes(kind)||records.has(key)&&records.get(key).status!=='failed')return;
   records.set(key,{kind,status:'pending',started:now()});notify();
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
