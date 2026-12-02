import {validSubject} from './accountStorage.js';
const PATH='/api/tactical/save';
const LIMIT=512*1024;
const revision=v=>Number.isSafeInteger(v)&&v>=0;
const result=(status,extra={})=>({status,...extra});
// Pure transport: caller must supply the snapshot validator and a verified
// account. The edge must enforce the expected account as a consistency fence,
// not as identity evidence. No automatic retries or implicit conflict writes.
export function createCloudSaveClient({subject,validateSnapshot,request=(...args)=>fetch(...args)}={}){
 if(!validSubject(subject)||typeof validateSnapshot!=='function')throw Error('Verified save context required');
 async function send(method,body){
  try{
   const response=await request(PATH,{method,credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8000),headers:{'Accept':'application/json','X-Tactical-Expected-Subject':subject,...(body===undefined?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body})});
   if(response.status===401||response.status===403)return result('session_unavailable');
   if(response.status===409)return result('conflict');
   if(response.status===422)return result('protected_save');
   if(response.status===413)return result('too_large');
   if(response.status===404||response.status===501)return result('not_enabled');
   if(!response.ok)return result('unavailable');
   // A successful HTTP status is insufficient. Require an authenticated
   // account receipt and a bounded JSON envelope from the edge.
   if(response.headers.get('X-Tactical-Save-Subject')!==subject)return result('invalid_response');
   if(response.headers.get('content-type')?.split(';')[0]!=='application/json')return result('invalid_response');
   const reader=response.body?.getReader();
   if(!reader)return result('invalid_response');
   const decoder=new TextDecoder('utf-8',{fatal:true});let text='',bytes=0;
   try{for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>LIMIT){await reader.cancel();return result('invalid_response');}text+=decoder.decode(value,{stream:true});}text+=decoder.decode();}
   finally{reader.releaseLock();}
   try{return result('response',{value:JSON.parse(text)});}catch{return result('invalid_response');}
  }catch{return result('unavailable');}
 }
 async function load(){
  const response=await send('GET');
  if(response.status!=='response')return response;
  const v=response.value;
  if(v?.status==='empty'&&v.revision===0&&Object.keys(v).sort().join(',')==='revision,status')return result('empty',{revision:0});
  if(v?.status==='available'&&revision(v.revision)&&v.revision>0&&Object.keys(v).sort().join(',')==='revision,snapshot,status'&&validateSnapshot(v.snapshot))return result('available',{revision:v.revision,snapshot:v.snapshot});
  return result('invalid_response');
 }
 async function save(expectedRevision,snapshot){
  if(!revision(expectedRevision)||expectedRevision===Number.MAX_SAFE_INTEGER||!validateSnapshot(snapshot))return result('invalid_snapshot');
  let body;try{body=JSON.stringify({revision:expectedRevision,snapshot});}catch{return result('invalid_snapshot');}
  if(new TextEncoder().encode(body).length>LIMIT)return result('too_large');
  const response=await send('PUT',body);
  if(response.status!=='response')return response;
  const v=response.value;
  if(v?.status==='saved'&&v.revision===expectedRevision+1&&Object.keys(v).sort().join(',')==='revision,status')return result('saved',{revision:v.revision});
  return result('invalid_response');
 }
 return Object.freeze({load,save});
}
