// Scene-update cadence and synchronous JS cost only, not GPU render time.
// Keep a fixed-size rolling sample window; publish at most once per second.
const WINDOW=240,PUBLISH_MS=1000;
const round=n=>Math.round(n*100)/100;
function summarize(values){
 if(!values.length)return null;
 const sorted=[...values].sort((a,b)=>a-b);
 const mean=values.reduce((sum,n)=>sum+n,0)/values.length;
 return {meanMs:round(mean),p95Ms:round(sorted[Math.ceil(sorted.length*.95)-1]),maxMs:round(sorted.at(-1))};
}
export function makeFrameDiagnostics(){
 const intervals=[],costs=[];
 let previous=null,published=null,enabled=false;
 function append(list,value){if(list.length===WINDOW)list.shift();list.push(value);}
 function suspend(){
  if(!enabled)return null;
  enabled=false;previous=null;published=null;intervals.length=0;costs.length=0;
  return {state:'inactive',samples:0,interval:null,update:null,fps:null,slowFrames:0,severeFrames:0};
 }
 function sample(now,workMs,active=true){
  if(!active)return suspend();
  if(!Number.isFinite(now)||!Number.isFinite(workMs)||workMs<0)return null;
  if(previous!==null&&now<=previous)return null;
  enabled=true;
  if(previous!==null)append(intervals,now-previous);
  previous=now;append(costs,workMs);
  if(published===null){published=now;return null;}
  if(now-published<PUBLISH_MS)return null;
  published=now;
  const interval=summarize(intervals),update=summarize(costs);
  const mean=intervals.length?intervals.reduce((sum,n)=>sum+n,0)/intervals.length:0;
  return {state:'active',samples:intervals.length,interval,update,fps:mean>0?round(1000/mean):null,
   slowFrames:intervals.filter(n=>n>33.3333333333).length,severeFrames:intervals.filter(n=>n>50).length};
 }
 return {sample,suspend};
}
