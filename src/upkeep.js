import {hasLeft,retainerFactor} from './loyalty.js';
import {recruitmentContacts} from './mercenaryRecruitment.js';
// A roof has a price. Every few jobs a month has gone by and the landlady
// leaves an envelope; nothing is ever taken from the safe behind the crew's back.
export const MONTH=4,MOST_OWED=3,RENT=60,POWER=15,RETAINER=15;
// The better known the crew, the more people are paid not to know it.
export const COVER_FROM=30,COVER_POINT=5;
export const coverCost=record=>{const rep=record?.mercenary?.reputation;return Number.isFinite(rep)?Math.max(0,Math.round(Math.min(100,rep)-COVER_FROM))*COVER_POINT:0;};
const whole=n=>Number.isSafeInteger(n)&&n>=0;
// `rentPaid` is the job up to which the rent is settled. A wallet from before
// there was any rent starts clean today, and nobody ever owes more than a season.
export function normalizeRentPaid(value,settled){
 if(!whole(settled)||settled<MONTH)return 0;
 return whole(value)&&value<=settled?Math.max(value,settled-MOST_OWED*MONTH-(settled-value)%MONTH):settled;
}
export const monthsOwed=record=>whole(record?.settled)?Math.min(MOST_OWED,Math.floor((record.settled-normalizeRentPaid(record.rentPaid,record.settled))/MONTH)):0;
// Three months and somebody goes down to the meter.
export const lightsOut=record=>monthsOwed(record)>=MOST_OWED;
export function monthlyBill(record){
 const hired=record?.recruitment?.hired??[],months=monthsOwed(record);
 // Whoever fell is owed nothing any more.
 const fallen=new Set((record?.companyCheckpoint?.roster?.fallen??[]).map(m=>m.serviceId));
 const items=[{label:'Alquiler del piso',cost:RENT},{label:'Luz y teléfono',cost:POWER},...(coverCost(record)?[{label:'Tapadera y silencio',cost:coverCost(record)}]:[]),
  ...hired.filter(h=>!fallen.has(h.serviceId)&&!hasLeft(record,h.serviceId)).map(h=>({label:'Retén de '+(recruitmentContacts.find(c=>c.id===h.id)?.alias??h.id),cost:RETAINER*retainerFactor(record,h.serviceId)}))];
 const month=items.reduce((n,i)=>n+i.cost,0);
 return {items,month,months,total:month*months};
}
export function payRent(record,months,expected){
 const bill=monthlyBill(record),cost=bill.month*months;
 if(!Number.isSafeInteger(months)||months<1||months>bill.months)return {accepted:false,reason:'settled',record};
 if(expected!==cost)return {accepted:false,reason:'stale',record};
 if(record.balance<cost)return {accepted:false,reason:'funds',record};
 return {accepted:true,cost,record:{...record,balance:record.balance-cost,rentPaid:normalizeRentPaid(record.rentPaid,record.settled)+months*MONTH}};
}
const NOTES=Object.freeze([null,'El sobre de este mes. Dejadlo donde siempre. — Remedios','Ya van dos. No me hagáis subir. — Remedios','Os he cortado la luz. Cuando paguéis, la enciendo. — Remedios']);
export const landladyNote=months=>NOTES[Math.min(months,NOTES.length-1)]??'';
