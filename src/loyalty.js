import {recruitmentContacts} from './mercenaryRecruitment.js';
// People who signed are not furniture. They count the nights that went well,
// the ones they came home bleeding, who did not come home, and the envelopes
// that never arrived. Fed up they ask for double, and one day the chair is
// empty. Some find work with the competition. The founders never leave.
export const TRUST=Object.freeze({start:6,most:10,restless:3,loyal:8,back:4});
export const SHARE=Object.freeze({price:45,trust:2}),RAISE=2,HURT_AT=35,LATE_AT=2,TURNCOAT=Object.freeze({chance:30,after:2});
const whole=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const mix=text=>{let h=2166136261;for(const ch of text)h=Math.imul(h^ch.charCodeAt(0),16777619);h=Math.imul(h^(h>>>15),0x5bd1e995);return (h^(h>>>13))>>>0;};
export const exFace=serviceId=>'ex-'+String(serviceId).replace(/^merc-/,'');
const aliasOf=serviceId=>recruitmentContacts.find(c=>'merc-'+c.id===serviceId)?.alias??'';
export function normalizeLoyalty(raw,hired,settled){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return {};
 const out={};
 for(const {serviceId} of hired??[]){
  const row=Object.hasOwn(raw,serviceId)?raw[serviceId]:null;if(!whole(row?.trust,0,TRUST.most))continue;
  const gone=whole(row.gone,1,settled);
  out[serviceId]={trust:row.trust,...(whole(row.shared,1,settled)?{shared:row.shared}:{}),...(gone?{gone:row.gone,...(row.rival===true?{rival:true}:{})}:{})};
 }
 return out;
}
const rowOf=(record,id)=>record?.loyalty?.[id]??{trust:TRUST.start};
export const trustOf=(record,id)=>rowOf(record,id).trust;
export const hasLeft=(record,id)=>Number.isSafeInteger(record?.loyalty?.[id]?.gone);
export const retainerFactor=(record,id)=>trustOf(record,id)<=TRUST.restless?RAISE:1;
// One settled night. `agents` are the people who went, as they came back.
export function loyaltyAfter(record,{run,hired=[],living=[],went=[],success=false,agents=[],died=0,late=0,rivals=true}){
 const out={},alive=new Set(living);let left=living.filter(id=>!hasLeft(record,id)).length;
 for(const {serviceId:id} of hired){
  const old=rowOf(record,id);if(!alive.has(id)||hasLeft(record,id)){if(record?.loyalty?.[id])out[id]=old;continue;}
  const out_=went.includes(id),hp=agents.find(a=>a?.serviceId===id)?.hp;
  const change=(out_?success?1:-1:0)-(out_&&Number.isFinite(hp)&&hp<HURT_AT?1:0)-(died>0?2:0)-(late>=LATE_AT?1:0),trust=Math.max(0,Math.min(TRUST.most,old.trust+change));
  // Nobody walks out on a crew that could not go to work without them.
  const leaves=trust===0&&left>2;if(leaves)left--;
  if(trust!==TRUST.start||old.shared||leaves)out[id]={...old,trust,...(leaves?{gone:run,...(rivals&&mix(id+'|'+run)%2?{rival:true}:{})}:{})};
 }
 return out;
}
export const shareQuote=(record,id)=>{
 if(!record||record.issued!==record.settled||!(record.recruitment?.hired??[]).some(h=>h.serviceId===id))return {ok:false,reason:'unknown'};
 const row=rowOf(record,id),contact=recruitmentContacts.find(c=>'merc-'+c.id===id);
 if(row.rival)return {ok:false,reason:'rival'};
 const back=hasLeft(record,id),cost=back?contact.fee*2:SHARE.price;
 if(!back&&row.trust>=TRUST.most)return {ok:false,reason:'happy'};
 if(!back&&record.settled>0&&row.shared===record.settled)return {ok:false,reason:'shared'};
 return record.balance<cost?{ok:false,reason:'funds',cost,back}:{ok:true,cost,back};
};
export function giveShare(record,id,expected){
 const quote=shareQuote(record,id);if(!quote.ok||quote.cost!==expected)return {accepted:false,reason:quote.reason??'stale',record};
 const {gone,rival,...row}=rowOf(record,id),next=quote.back?{trust:TRUST.back}:{...row,trust:Math.min(TRUST.most,row.trust+SHARE.trust),...(record.settled>0?{shared:record.settled}:{})};
 return {accepted:true,cost:quote.cost,back:quote.back,record:{...record,balance:record.balance-quote.cost,loyalty:{...record.loyalty,[id]:next}}};
}
export function moodWords(record,id){
 const row=rowOf(record,id);
 return row.rival?'Trabaja para Los Puntuales':hasLeft(record,id)?'Se ha ido':row.trust>=TRUST.loyal?'Iría con vosotros a cualquier parte':row.trust<=TRUST.restless?'Quiere más o se va':row.trust<TRUST.start?'Mira el reloj':'A gusto';
}
// What is said at home about them, if anything.
export function crewNews(record){
 const rows=Object.entries(record?.loyalty??{}),gone=rows.find(([,r])=>r.gone===record.settled);
 if(gone)return aliasOf(gone[0])+' se ha ido. Ha dejado las llaves en la mesa.';
 const restless=rows.find(([id,r])=>!r.gone&&r.trust<=TRUST.restless&&!fallen(record,id));return restless?aliasOf(restless[0])+' quiere hablar de dinero.':null;
}
const fallen=(record,id)=>(record?.companyCheckpoint?.roster?.fallen??[]).some(m=>m.serviceId===id);
export const turncoats=record=>Object.entries(record?.loyalty??{}).filter(([id,r])=>r.rival&&record.mercenary?.faces?.[exFace(id)]?.end!=='dead').map(([id,r])=>({id,name:aliasOf(id),run:r.gone}));
// Somebody who knows how the crew works, on the other side tonight.
export function turncoatTonight(record,run){
 if(record?.mercenary?.closed?.['rook-on-time']?.success)return null;
 const list=turncoats(record).filter(t=>run-t.run>=TURNCOAT.after&&!(run-(record.mercenary?.faces?.[exFace(t.id)]?.run??-9)<TURNCOAT.after)),roll=mix('ex|'+run);
 return list.length&&roll%100<TURNCOAT.chance?exFace(list[(roll>>>8)%list.length].id):null;
}
