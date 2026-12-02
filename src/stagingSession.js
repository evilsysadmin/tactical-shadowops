import {validSubject} from './accountStorage.js';
export const STAGING_HOST='staging.tactical.shadowops.dpdns.org';
export const ISSUER='https://id-staging.shadowops.dpdns.org';
const SESSION='/api/tactical/session';
function validate(value,now){
 if(value?.identity!=='tactical'||!validSubject(value.subject)||!Number.isSafeInteger(value.expires_at)||value.expires_at<=now()||value.expires_at>now()+125)throw Error('Invalid Tactical session');
 return {subject:value.subject,expiresAt:value.expires_at,...(value.cloud_save===true?{cloudSave:true}:{})};
}
export function createSessionClient({request=(...args)=>fetch(...args),now=()=>Math.floor(Date.now()/1000)}={}){
 const call=(url,init={})=>request(url,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8000),...init});
 async function read(){
  const response=await call(SESSION,{credentials:'same-origin'});
  if(response.status===401)return null;
  if(!response.ok)throw Error('Session unavailable');
  return validate(await response.json(),now);
 }
 async function renew(){
  const token=await call(ISSUER+'/api/identity/token',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:'{}'});
  if(!token.ok)throw Error('Central session unavailable');
  const data=await token.json();
  if(typeof data.token!=='string'||data.token.length>8192)throw Error('Invalid central response');
  const response=await call(SESSION,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:data.token})});
  if(!response.ok)throw Error('Session exchange denied');
  return validate(await response.json(),now);
 }
 return {read,renew};
}
