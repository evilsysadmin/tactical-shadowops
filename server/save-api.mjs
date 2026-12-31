import {timingSafeEqual} from 'node:crypto';
import {validateRoster} from '../src/operativeRoster.js';
import {CAMPAIGN_STAGES} from '../src/campaignChapters.js';

// Private origin contract: only the authenticated edge sets these headers.
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export const PROOF=/^tsc1_[A-Za-z0-9_-]{43}$/;
export const LIMIT=512*1024;
const HEADERS={'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:HEADERS});
const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const own=(o,k)=>Object.hasOwn(o,k);
const slots={
 career:v=>object(v.operatives),
 economy:v=>true,
 roster:v=>!!validateRoster(v),
 deployment:v=>object(v.choices),
 campaign:v=>Array.isArray(v.stages)&&v.stages.length===CAMPAIGN_STAGES.length&&v.stages.every(object),
 contracts:v=>object(v.record),
 mission:v=>typeof v.scenario==='string'&&['turns','realtime'].includes(v.mode)&&object(v.sim)
};
function validSnapshot(snapshot){
 if(!object(snapshot)||snapshot.version!==1||!object(snapshot.slots)||Object.keys(snapshot).sort().join(',')!=='slots,version')return false;
 for(const [name,value] of Object.entries(snapshot.slots)){
  if(!own(slots,name)||!object(value)||(name!=='mission'&&value.version!==1)||!slots[name](value))return false;
 }
 return true;
}
export function decodeStoredSnapshot(doc){
 if(!doc||!Number.isSafeInteger(doc.revision)||doc.revision<1||typeof doc.snapshot_json!=='string'||Buffer.byteLength(doc.snapshot_json)>LIMIT)return null;
 try{const value=JSON.parse(doc.snapshot_json);return validSnapshot(value)?value:null;}catch{return null;}
}
function authorized(request,secret){
 const header=request.headers.get('authorization');
 // The edge sends an explicit Bearer credential. Never accept a raw secret
 // as a complete Authorization header.
 if(!header?.startsWith('Bearer '))return false;
 const token=header.slice('Bearer '.length);
 return PROOF.test(secret||'')&&PROOF.test(token||'')&&timingSafeEqual(Buffer.from(secret),Buffer.from(token));
}
export async function handleSaveRequest(request,{collection,serviceCredential}={}){
 const url=new URL(request.url);
 if(url.pathname!=='/api/save'||url.search)return json({error:'not_found'},404);
 if(!['GET','PUT'].includes(request.method))return json({error:'method_not_allowed'},405);
 if(!authorized(request,serviceCredential))return json({error:'unauthorized'},401);
 const sub=request.headers.get('x-tactical-subject');
 if(!sub||!UUID.test(sub))return json({error:'unauthorized'},401);
 try{
  if(request.method==='GET'){
   const doc=await collection.findOne({_id:sub});
   if(!doc)return json({status:'empty',revision:0});
   const snapshot=decodeStoredSnapshot(doc);
   return snapshot?json({status:'available',revision:doc.revision,snapshot}):json({error:'protected_save'},422);
  }
  if(request.headers.get('content-type')!=='application/json')return json({error:'invalid_content_type'},415);
  const body=await request.text();
  if(Buffer.byteLength(body)>LIMIT)return json({error:'too_large'},413);
  let input;
  try{input=JSON.parse(body);}catch{return json({error:'invalid_request'},400);}
  if(!object(input)||Object.keys(input).sort().join(',')!=='revision,snapshot'||!Number.isSafeInteger(input.revision)||input.revision<0||input.revision>=Number.MAX_SAFE_INTEGER)return json({error:'invalid_request'},400);
  if(!validSnapshot(input.snapshot))return json({error:'invalid_snapshot'},422);
  const snapshot_json=JSON.stringify(input.snapshot);
  const updated_at=new Date();
  // Store JSON as a bounded string, not arbitrary client-supplied BSON fields.
  if(input.revision===0){
   try{await collection.insertOne({_id:sub,revision:1,snapshot_json,updated_at});}
   catch(e){if(e?.code===11000)return json({error:'revision_conflict'},409);throw e;}
   return json({status:'saved',revision:1});
  }
  const doc=await collection.findOne({_id:sub});
  if(!doc||doc.revision!==input.revision)return json({error:'revision_conflict'},409);
  if(!decodeStoredSnapshot(doc))return json({error:'protected_save'},409);
  const updated=await collection.updateOne({_id:sub,revision:input.revision},{$set:{snapshot_json,updated_at},$inc:{revision:1}});
  return updated.matchedCount===1?json({status:'saved',revision:input.revision+1}):json({error:'revision_conflict'},409);
 }catch{return json({error:'storage_unavailable'},503);}
}
