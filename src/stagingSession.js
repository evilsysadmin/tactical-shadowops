import {validSubject} from './accountStorage.js';
export const STAGING_HOST='staging.tactical.shadowops.dpdns.org';
export const ISSUER='https://id-staging.shadowops.dpdns.org';
const SESSION='/api/tactical/session';
class SessionUnavailable extends Error{}
const diagnosticCodes=new WeakMap();
function diagnosed(error,code){diagnosticCodes.set(error,code);return error;}
export function sessionErrorCode(error){return diagnosticCodes.get(error)??'session-unclassified';}
export function transientSessionError(error){return error instanceof SessionUnavailable;}
export function sessionRetryDelay(error,{confirmed,expiresAt,now,failures}){
 if(!transientSessionError(error)||!confirmed||expiresAt<=now)return null;
 return Math.min(1000*2**Math.min(Math.max(0,failures-1),3),(expiresAt-now)*1000);
}
function rejectResponse(response,message,stage){
 const status=Number.isInteger(response.status)&&response.status>=100&&response.status<=599?response.status:'unknown';
 const error=response.status===408||response.status===429||response.status>=500&&response.status<=599?new SessionUnavailable(message):Error(message);
 throw diagnosed(error,stage+'-http-'+status);
}
// A 401 on renewal is not proof of a transport outage. Permit exactly one
// fresh token + exchange attempt, never reuse the rejected token or lease.
// The caller must lock an already running game before allowing this retry.
export async function retryUnauthorizedRenewal(renew,{onUnauthorized=()=>true,sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))}={}){
 try{return await renew();}
 catch(error){
  if(!['central-http-401','exchange-http-401'].includes(sessionErrorCode(error)))throw error;
  if(onUnauthorized(error)===false)throw error;
  await sleep(1000);
  return renew();
 }
}
export async function retryInitialSession(operation,{sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))}={}){
 for(let attempt=0;;attempt++){
  try{return await operation();}
  catch(error){
   if(!transientSessionError(error)||attempt>=2)throw error;
   await sleep(1000*2**attempt);
  }
 }
}
function validate(value,now,stage){
 const invalid=(readCode='read-invalid-receipt')=>diagnosed(Error('Invalid Tactical session'),stage==='read'?readCode:stage+'-invalid-receipt');
 if(value?.identity!=='tactical'||!validSubject(value.subject)||!Number.isSafeInteger(value.expires_at))throw invalid();
 if(value.expires_at<=now())throw invalid('read-receipt-expired');
 if(value.expires_at>now()+125)throw invalid('read-receipt-lifetime');
 return {subject:value.subject,expiresAt:value.expires_at,...(value.cloud_save===true?{cloudSave:true}:{})};
}
async function receipt(response,stage){try{return await response.json();}catch{throw diagnosed(Error('Invalid session response'),stage==='read'?'read-receipt-not-json':stage+'-invalid-receipt');}}
export function createSessionClient({request=(...args)=>fetch(...args),now=()=>Math.floor(Date.now()/1000),onExpiredRead=()=>{}}={}){
 const call=async(stage,url,init={})=>{
  try{return await request(url,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8000),...init});}
  catch(error){
   if(error instanceof TypeError||error?.name==='TimeoutError'||error?.name==='AbortError')throw diagnosed(new SessionUnavailable('Session transport unavailable',{cause:error}),stage+'-transport');
   throw error;
  }
 };
 async function read(){
  const response=await call('read',SESSION,{credentials:'same-origin'});
  if(response.status===401)return null;
  if(!response.ok)rejectResponse(response,'Session unavailable','read');
  const data=await receipt(response,'read');
  try{return validate(data,now,'read');}
  catch(error){
   // A valid-shaped but already expired read receipt cannot authorize play.
   // Treat it like a missing lease and obtain a fresh central token instead.
   if(sessionErrorCode(error)!=='read-receipt-expired')throw error;
   onExpiredRead(error);
   return null;
  }
 }
 async function renew(){
  const token=await call('central',ISSUER+'/api/identity/token',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:'{}'});
  if(!token.ok)rejectResponse(token,'Central session unavailable','central');
  const data=await receipt(token,'central');
  if(typeof data.token!=='string'||data.token.length>8192)throw diagnosed(Error('Invalid central response'),'central-invalid-receipt');
  const response=await call('exchange',SESSION,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:data.token})});
  if(!response.ok)rejectResponse(response,'Session exchange denied','exchange');
  return validate(await receipt(response,'exchange'),now,'exchange');
 }
 return {read,renew};
}
