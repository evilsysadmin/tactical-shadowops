import {idle} from './nightEvents.js';
// Whoever was let go is out there. Some weeks later he turns up on the job, and
// he either owes the crew one or has been telling everybody about them.
export const SPARED_REST=3,SPARED_CHANCE=45;
const draw=(run,salt)=>{let n=(Math.imul(run+3,0x9e3779b1)^Math.imul(salt+5,0x85ebca6b))>>>0;n=Math.imul(n^(n>>>15),0x5bd1e995);n=Math.imul(n^(n>>>13),0x27d4eb2f);return (n^(n>>>16))>>>0;};
export const normalizeSpared=(raw,settled)=>Number.isSafeInteger(raw?.run)&&raw.run>0&&raw.run<=settled?{run:raw.run}:null;
export const sparedOutcome=state=>state?.guards?.some(g=>g.returned)?'met':state?.guards?.some(g=>g.released)?'new':null;
export const rememberSpared=(raw,report,run)=>report?.spared==='new'?{run}:report?.spared==='met'?null:normalizeSpared(raw,run);
export function sparedTonight(record,job,run){
 const last=normalizeSpared(record?.mercenary?.spared,record?.settled);
 if(!last||!job||job.odd||job.combat||job.siege||!Number.isSafeInteger(run)||run-last.run<SPARED_REST||draw(run,1)%100>=SPARED_CHANCE)return null;
 return {grateful:draw(last.run,2)%3!==0};
}
export function plantSpared(state,tonight){
 if(!tonight)return null;const g=state.guards.find((o,i)=>idle(state,o,i)&&o.rank!=='elite'&&!o.face);if(!g)return null;
 g.returned=true;const name=g.profile?.name??'Uno de ellos';
 if(tonight.grateful){g.dozing=true;g.route=[];return name+' os reconoce: es el que dejasteis marchar. Se sienta y cierra los ojos.';}
 g.rank='elite';return name+' es el que dejasteis marchar. Lleva semanas contando cómo trabajáis.';
}
