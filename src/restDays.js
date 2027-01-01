import {normalizeClock} from './gameClock.js';
import {normalizeHeat} from './heat.js';
import {sanitizeCampaignWounds} from './campaignMedical.js';
import {normalizeMercenaryInjuries} from './mercenaryMedical.js';
// Two days indoors. Everybody mends a little and the streets forget a little;
// outside, the clock runs and nobody waits for the crew.
export const REST_HOURS=48,REST_PRICE=40,REST_HEALS=30,REST_COOLS=12;
export function restQuote(record){
 const reject=reason=>({ok:false,reason,cost:REST_PRICE});
 if(!record||record.issued!==record.settled||record.mercenary?.active)return reject('active-run');
 const hurt=Object.values(sanitizeCampaignWounds(record.mercenaryWounds)).some(n=>n>0)||Object.keys(normalizeMercenaryInjuries(record.mercenaryInjuries)).length>0;
 if(!hurt&&!Object.keys(normalizeHeat(record.mercenary?.heat)).length)return reject('rested');
 return record.balance>=REST_PRICE?{ok:true,reason:null,cost:REST_PRICE,clock:normalizeClock(record.clock)}:reject('funds');
}
const less=(map,by)=>Object.fromEntries(Object.entries(map).map(([k,n])=>[k,n-by]).filter(([,n])=>n>0));
export function rested(record){
 const wounds=less(sanitizeCampaignWounds(record.mercenaryWounds),REST_HEALS),injuries={};
 for(const [id,i] of Object.entries(normalizeMercenaryInjuries(record.mercenaryInjuries))){const limbs=less({arms:i.arms??0,legs:i.legs??0},1);if(Object.keys(limbs).length)injuries[id]=limbs;}
 const {heat,...state}=record.mercenary??{},left=less(normalizeHeat(heat),REST_COOLS);
 return {...record,balance:record.balance-REST_PRICE,clock:normalizeClock(record.clock)+REST_HOURS,mercenaryWounds:wounds,mercenaryInjuries:injuries,...(record.mercenary?{mercenary:{...state,...(Object.keys(left).length?{heat:left}:{})}}:{})};
}
