// How well each contact knows the crew. Trust grows by trading and by keeping
// your word on an order; promising a piece and not bringing it cools things.
export const MAX_TRUST=10;
export const TRUST_LEVELS=Object.freeze([
 {from:0,name:'Os conoce de vista',factor:1},{from:3,name:'De confianza',factor:.95},{from:7,name:'De la casa',factor:.9}
].map(Object.freeze));
export const ORDER_RUNS=4;
const integer=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const MODEL=/^[a-z0-9-]{1,32}$/,SITE=/^[a-z0-9-]{1,40}$/;
export function normalizeTies(raw,ids){
 const ties={};
 for(const id of ids){
  const t=raw&&typeof raw==='object'&&Object.hasOwn(raw,id)?raw[id]:null;if(!t||typeof t!=='object')continue;
  const o=t.order,order=o&&typeof o.model==='string'&&MODEL.test(o.model)&&integer(o.min,1,100)&&integer(o.due,0,1e9)?{model:o.model,min:o.min,due:o.due,...(typeof o.site==='string'&&SITE.test(o.site)?{site:o.site}:{})}:null;
  const tie={trust:integer(t.trust,0,MAX_TRUST)?t.trust:0,...(integer(t.last,0,1e9)?{last:t.last}:{}),...(integer(t.round,0,1e9)?{round:t.round}:{}),...(order?{order}:{}),...(t.missed===true?{missed:true}:{})};
  if(tie.trust||order||tie.missed||tie.last!==undefined||tie.round!==undefined)ties[id]=tie;
 }
 return ties;
}
export const tieOf=(wallet,id)=>{const t=wallet?.brokerTies;return t&&Object.hasOwn(t,id)?t[id]:{trust:0};};
export const trustLevel=trust=>TRUST_LEVELS.findLastIndex(l=>trust>=l.from);
const put=(wallet,id,tie)=>({...wallet.brokerTies,[id]:tie});
// One point for the first deal after each operation: twenty boxes in one visit
// are still one visit.
export function tiesAfterTrade(wallet,id,settled,{delivered=false}={}){
 const {order,missed,...tie}=tieOf(wallet,id),gain=(tie.last===settled?0:1)+(delivered?2:0);
 return put(wallet,id,{...tie,trust:Math.min(MAX_TRUST,tie.trust+gain),last:settled,...(order&&!delivered?{order}:{})});
}
export function tiesAfterPromise(wallet,id,round,order){
 const tie=tieOf(wallet,id);return put(wallet,id,{...tie,round,order});
}
// Orders run out as operations are settled.
export function settleTies(ties,settled){
 const next={};
 for(const [id,{order,...tie}] of Object.entries(ties??{}))next[id]=order&&settled>=order.due?{...tie,trust:Math.max(0,tie.trust-2),missed:true}:{...tie,...(order?{order}:{})};
 return next;
}
