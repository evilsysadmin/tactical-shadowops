import {validSubject} from './accountStorage.js';
export const STAGING_HOST='staging.tactical.shadowops.dpdns.org';
export const ISSUER='https://id-staging.shadowops.dpdns.org';
const SESSION='/api/tactical/session';
class SessionUnavailable extends Error{}
export function transientSessionError(error){return error instanceof SessionUnavailable;}
export function sessionRetryDelay(error,{confirmed,expiresAt,now,failures}){
 if(!transientSessionError(error)||!confirmed||expiresAt<=now)return null;
 return Math.min(1000*2**Math.min(Math.max(0,failures-1),3),(expiresAt-now)*1000);
}
function rejectResponse(response,message){
 if(response.status===408||response.status===429||response.status>=500&&response.status<=599)throw new SessionUnavailable(message);
 throw Error(message);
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
function validate(value,now){
 if(value?.identity!=='tactical'||!validSubject(value.subject)||!Number.isSafeInteger(value.expires_at)||value.expires_at<=now()||value.expires_at>now()+125)throw Error('Invalid Tactical session');
 return {subject:value.subject,expiresAt:value.expires_at,...(value.cloud_save===true?{cloudSave:true}:{})};
}
export function createSessionClient({request=(...args)=>fetch(...args),now=()=>Math.floor(Date.now()/1000)}={}){
 const call=async(url,init={})=>{
  try{return await request(url,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8000),...init});}
  catch(error){
   if(error instanceof TypeError||error?.name==='TimeoutError'||error?.name==='AbortError')throw new SessionUnavailable('Session transport unavailable',{cause:error});
   throw error;
  }
 };
 async function read(){
  const response=await call(SESSION,{credentials:'same-origin'});
  if(response.status===401)return null;
  if(!response.ok)rejectResponse(response,'Session unavailable');
  return validate(await response.json(),now);
 }
 async function renew(){
  const token=await call(ISSUER+'/api/identity/token',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:'{}'});
  if(!token.ok)rejectResponse(token,'Central session unavailable');
  const data=await token.json();
  if(typeof data.token!=='string'||data.token.length>8192)throw Error('Invalid central response');
  const response=await call(SESSION,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:data.token})});
  if(!response.ok)rejectResponse(response,'Session exchange denied');
  return validate(await response.json(),now);
 }
 return {read,renew};
}
