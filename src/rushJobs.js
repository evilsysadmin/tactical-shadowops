import {jobHours,JOB_HOURS,normalizeClock} from './gameClock.js';
// Some clients cannot wait. The job is there for so many hours of the crew's
// own time (trips and nights, never the hours the game stays closed), and if
// nobody takes it another crew does. It pays a little more for the hurry.
export const RUSH_PAY=1.25,GONE_FOR=10,RUSH_FROM=2;
const mix=text=>{let h=2166136261;for(const ch of text)h=Math.imul(h^ch.charCodeAt(0),16777619);h=Math.imul(h^(h>>>15),0x5bd1e995);return (h^(h>>>13))>>>0;};
const ID=/^[a-z0-9-]{2,48}$/,whole=n=>Number.isSafeInteger(n)&&n>=0;
export function normalizeRush(raw,settled){
 if(!raw||typeof raw!=='object')return null;
 const gone=(Array.isArray(raw.gone)?raw.gone:[]).filter(g=>ID.test(g?.id??'')&&whole(g.run)&&g.run<=settled&&settled-g.run<GONE_FOR).map(g=>({id:g.id,run:g.run})).slice(-12);
 const open=ID.test(raw.id??'')&&whole(raw.since)&&whole(raw.hours)&&raw.hours>0&&raw.hours<400?{id:raw.id,since:normalizeClock(raw.since),hours:raw.hours}:null;
 return open||gone.length?{...(open??{}),...(gone.length?{gone}:{})}:null;
}
export const rushLeft=(record,id)=>record?.rush?.id&&record.rush.id===id?Math.max(0,record.rush.hours-(normalizeClock(record.clock)-record.rush.since)):null;
export const wasTaken=(record,id)=>(record?.rush?.gone??[]).some(g=>g.id===id);
// What was taken since the last job, for the crew to hear about it once.
export const justTaken=record=>(record?.rush?.gone??[]).filter(g=>g.run===record.settled).map(g=>g.id);
export const withRush=(record,job)=>{const left=rushLeft(record,job.id);return left===null?job:{...job,pay:Math.round(job.pay*RUSH_PAY/10)*10,rush:left};};
// Time has gone by: whoever was waiting has waited, and somebody new may call.
// `open` is asked for only when there is room for another hurry.
export function passTime(record,open=()=>[]){
 const {rush,...rest}=record,old=normalizeRush(rush,record.settled)??{},gone=old.gone??[];let current=old.id?{id:old.id,since:old.since,hours:old.hours}:null,lost=gone;
 if(current&&record.mercenary?.closed?.[current.id])current=null;
 if(current&&record.mercenary?.active?.id!==current.id&&rushLeft({...rest,rush:current},current.id)<=0){lost=[...gone,{id:current.id,run:record.settled}];current=null;}
 const turn=mix('prisa|'+record.settled);
 if(!current&&lost===gone&&record.settled>=RUSH_FROM&&turn%5<2&&!record.mercenary?.active){
  const pool=open({...rest,...(lost.length?{rush:{gone:lost}}:{})});
  // Always time to get there; seldom for much else first.
  if(pool.length){const job=pool[(turn>>>4)%pool.length];current={id:job.id,since:normalizeClock(record.clock),hours:jobHours(record,job)+JOB_HOURS*2+(turn>>>9)%10};}
 }
 const next=normalizeRush({...(current??{}),gone:lost},record.settled);return next?{...rest,rush:next}:rest;
}
