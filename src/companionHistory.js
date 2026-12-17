import {serviceIdentity} from './operativeIdentity.js';

// Bounded per-person evidence. Older saves have no pair history; never infer
// shared operations from matching journal dates or lifetime rescue totals.
const LIMIT=64;
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const add=(a,b)=>Math.min(Number.MAX_SAFE_INTEGER,a+b);
export function normalizeCompanions(value){
 if(!Array.isArray(value))return [];
 const seen=new Set(),rows=[];
 for(const raw of value){
  if(rows.length>=LIMIT)break;
  const id=serviceIdentity(raw?.serviceId);
  if(!id||seen.has(id)||!count(raw?.operations))continue;
  const operations=count(raw.operations);
  seen.add(id);rows.push({serviceId:id,operations,successes:Math.min(operations,count(raw.successes)),revived:count(raw.revived),revivedBy:count(raw.revivedBy),carriedOut:Math.min(operations,count(raw.carriedOut)),carriedBy:Math.min(operations,count(raw.carriedBy))});
 }
 return rows;
}
function extractedBy(agents,index){
 const a=agents[index],other=agents[1-index];
 return a.hp>0&&a.carrying===1-index&&other.hp>0&&other.downed===true&&other.carriedBy===index;
}
export function recordSharedOperation(previous,state,report,index){
 const agents=state?.agents;
 const rows=normalizeCompanions(previous).filter(row=>row.serviceId!==serviceIdentity(agents?.[index]));
 // Aggregate revive counts prove the recipient only in a two-person squad.
 // Larger squads will require explicit actor/recipient events.
 if(!Array.isArray(agents)||agents.length!==2||![0,1].includes(index)||typeof report?.success!=='boolean')return rows;
 const own=serviceIdentity(agents[index]),other=serviceIdentity(agents[1-index]);
 if(!own||!other||own===other)return rows;
 const row=rows.find(r=>r.serviceId===other)??{serviceId:other,operations:0,successes:0,revived:0,revivedBy:0,carriedOut:0,carriedBy:0};
 const next={...row,operations:add(row.operations,1),successes:add(row.successes,report.success?1:0),
  revived:add(row.revived,count(agents[index].record?.revives)),revivedBy:add(row.revivedBy,count(agents[1-index].record?.revives)),
  carriedOut:add(row.carriedOut,report.success&&extractedBy(agents,index)?1:0),carriedBy:add(row.carriedBy,report.success&&extractedBy(agents,1-index)?1:0)};
 return [next,...rows.filter(r=>r.serviceId!==other)].slice(0,LIMIT);
}
