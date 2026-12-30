import {normalizeConduct,missionConduct} from './companyFame.js';
import {policeResponse} from './police.js';
// What the name is worth. Anyone can kick a door in, so that is paid as such;
// going in and out without anybody knowing is rare, and rare is expensive.
// Fictional game balance.
export const TOUCH_WINDOW=5;
const WORTH=Object.freeze({ghost:.1,quiet:.05,plain:0,loud:-.07}),PER_POINT=.005,MOST_NAME=.35;
export const FINISH=Object.freeze({ghost:.25,loud:-.15});
// Newest first: how the last few operations were left behind.
// Nothing but ordinary nights is nothing to talk about.
export function normalizeTouch(raw){
 const list=Array.isArray(raw)?raw.filter(t=>typeof t==='string'&&Object.hasOwn(WORTH,t)).slice(0,TOUCH_WINDOW):[];
 return list.some(t=>t!=='plain')?list:[];
}
export const missionTouch=report=>report?.finished>0?'loud':report?.success===true&&report.ghost===true?'ghost':report?.clean===true?'quiet':missionConduct(report);
// A war asks for noise and a held room cannot be quiet: neither says anything.
export function recordTouch(list,report){
 return report?.combatZone===true||report?.siege===true?normalizeTouch(list):normalizeTouch([missionTouch(report),...normalizeTouch(list)]);
}
// Saves from before this was written down still remember the noise.
const touchOf=state=>{const list=normalizeTouch(state?.touch);return list.length?list:normalizeConduct(state?.conduct);};
export const styleWorth=state=>Math.round(touchOf(state).reduce((sum,t)=>sum+(WORTH[t]??0),0)*100)/100;
export const GHOSTS_AT=3;
export const isGhostly=state=>{const list=touchOf(state);return list.filter(t=>t==='ghost'||t==='quiet').length>=GHOSTS_AT&&!list.includes('loud');};
// Rough work has its own tariff: nobody pays extra for manners there.
const rough=job=>!!(job?.brute||job?.message||job?.combat||job?.odd);
export function jobRate(state,job){
 // Small change is small change, whoever comes for it.
 if(job?.odd)return 1;
 const name=Math.min(MOST_NAME,Math.max(0,(Number.isFinite(state?.reputation)?state.reputation:0)-(job?.minReputation??0))*PER_POINT);
 return 1+name+(rough(job)?0:styleWorth(state));
}
export function priced(state,job){
 const pay=Math.max(10,Math.floor(job.pay*jobRate(state,job)/10+1e-6)*10);
 return Math.abs(jobRate(state,job)-1)<.001||pay===job.pay?job:{...job,pay,basePay:job.pay};
}
// Said where the offer is read, and only when the manners move the price.
export function rateNote(state,job){
 if(rough(job))return null;const worth=styleWorth(state);
 return worth>=.1?{kind:'ghost',text:'Pagan de más: no dejáis rastro.'}:worth<=-.1?{kind:'loud',text:'Pagan de menos: lo dejáis todo perdido.'}:null;
}
// Settled on the spot, on top of the agreed fee.
export function finishItem(job,report,fee){
 if(rough(job)||report?.combatZone===true||report?.siege===true)return null;
 const share=FINISH[missionTouch(report)];if(!share)return null;
 const credits=Math.round(fee*share);return credits?{label:share>0?'Fantasmas':'Chapuza',credits}:null;
}
const POLICE=['«¿Me estás diciendo que no falta nadie, que no hay ni una huella y que la caja está vacía? ¿Pero qué cojones ha pasado aquí?»','«Tres horas de cámaras. No sale nadie. NADIE.»','«Pon en el informe que se lo ha llevado el viento, yo qué sé.»','«La puerta estaba cerrada. Sigue cerrada. Explícamelo.»'];
const OTHERS=['«¿Quién ha estado aquí? ¿Cómo que nadie? ¡Alguien ha estado aquí!»','«Lo he contado cuatro veces. Falta. Y no ha entrado ni Dios.»','«Estaba yo en la puerta toda la noche. Te lo juro.»'];
export function ghostRemark(report,scenario,ordinal=0){
 if(missionTouch(report)!=='ghost'||report.combatZone||report.siege)return null;
 const law=policeResponse(scenario)!==null,lines=law?POLICE:OTHERS;
 return {speaker:law?'Un inspector, a la mañana siguiente':'El encargado, a la mañana siguiente',text:lines[(Number.isSafeInteger(ordinal)&&ordinal>0?ordinal:0)%lines.length]};
}
