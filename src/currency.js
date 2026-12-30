import {jobSite} from './worldMap.js';
import {CONTACTS} from './cityContacts.js';
import {tieOf,trustLevel} from './brokerTies.js';
// The crew counts in euros. Clients outside the euro pay in what they have, and
// somebody in town has to change it: that somebody keeps a slice, and a smaller
// one the better they know you. Rates are fixed; this is a game, not a bank.
const money=(code,rate)=>Object.freeze({code,rate});
const USD=money('USD',1.15);
export const MONEY=Object.freeze({'Basilea':money('CHF',.94),'Belgrado':money('RSD',117),'Estambul':money('TRY',49),'Londres':money('GBP',.86),'Bangkok':money('THB',38),'Dubái':money('AED',4.2),'Buenos Aires':money('ARS',1700),'Asunción':money('PYG',8000),
 // Nobody signs in local notes where the banks are gone.
 'Norte de Irak':USD,'Afganistán':USD,'Sahel':USD});
export const CHANGERS=Object.freeze({'Basilea':'klaus','Belgrado':'goran','Estambul':'yusuf','Dubái':'samir','Buenos Aires':'tano','Asunción':'rosa','Londres':'maureen','Bangkok':'lek'});
// By trust: known by sight, trusted, family.
export const CUTS=Object.freeze([.15,.1,.06]),MOST_CUT=CUTS[0];
const cityOf=job=>jobSite(job)?.city;
export const foreignMoney=job=>{const city=cityOf(job);return Object.hasOwn(MONEY,city)?MONEY[city]:null;};
export function exchangeCut(job,fee,wallet=null){
 if(!foreignMoney(job))return 0;
 const id=CHANGERS[cityOf(job)];return Math.floor(fee*CUTS[id?trustLevel(tieOf(wallet,id).trust):0]);
}
// Three figures are enough: nobody counts out 86.583 dinars.
export function inTheirMoney(job,euros){
 const m=foreignMoney(job);if(!m)return null;
 const raw=euros*m.rate,step=10**Math.max(0,Math.floor(Math.log10(Math.max(1,raw)))-2);
 return String(Math.round(raw/step)*step).replace(/\B(?=(\d{3})+$)/g,'.')+' '+m.code;
}
// A name only once the crew has met them.
export const changerName=(job,wallet=null,met=false)=>{const city=cityOf(job),id=CHANGERS[city];return id&&(met||tieOf(wallet,id).trust>0)?CONTACTS[city].name:null;};
