// Compare the running bundle to the published release, not to repository main.
export const RELEASE_CHECK_INTERVAL=120000;
export const RELEASE_FOCUS_COOLDOWN=15000;
export function validReleaseSha(value){return typeof value==='string'&&/^[a-f0-9]{40}$/.test(value);}
export async function readPublishedRelease(request=fetch){
 try{
  const response=await request('./release.json',{cache:'no-store',credentials:'same-origin',redirect:'error',signal:AbortSignal.timeout(8000)});
  if(!response.ok)return null;
  const receipt=await response.json();
  return validReleaseSha(receipt?.source_sha)?receipt.source_sha:null;
 }catch{return null;}
}
export function createReleaseMonitor({running,read=readPublishedRelease,onUpdate=()=>{},onStatus=()=>{},visible=()=>true,now=()=>Date.now()}){
 let pending=false,stopped=false,last=-Infinity,lastSuccess=-Infinity,dismissed=null,latest=null;
 async function check({periodic=false}={}){
  if(stopped||pending||!validReleaseSha(running)||!visible()||now()-last<RELEASE_FOCUS_COOLDOWN||periodic&&now()-lastSuccess<RELEASE_CHECK_INTERVAL)return;
  pending=true;last=now();onStatus('checking');
  try{
   const sha=await read();
   if(stopped)return;
   if(!validReleaseSha(sha)){onStatus('unavailable');return;}
   onStatus(sha===running?'current':'newer',sha);
   lastSuccess=now();
   latest=sha===running?null:sha;
   onUpdate(latest&&latest!==dismissed?latest:null);
  }catch{if(!stopped)onStatus('unavailable');}finally{pending=false;}
 }
 return {check,dismiss(){dismissed=latest;onUpdate(null);},stop(){stopped=true;}};
}
// A modal dialog (the title screen, loot, the map…) sits in the top layer and
// makes the rest of the page inert: the notice must live inside the topmost one.
const isModal=d=>{try{return d.matches(':modal');}catch{return d.open;}};
export function noticeHost(doc){const open=[...doc.querySelectorAll('dialog[open]')].filter(isModal);return open.at(-1)??doc.body;}
export function mountReleaseNotice(running,doc=document,win=window,{managed=false}={}){
 if(!validReleaseSha(running)){doc.documentElement.dataset.releaseCheck='unversioned';return Object.assign(()=>{},{check:()=>{}});}
 doc.documentElement.dataset.sourceSha=running;
 const notice=doc.createElement('aside');notice.id='release-notice';notice.hidden=true;notice.setAttribute('aria-label','Actualización de Tactical ShadowOps');
 const message=doc.createElement('div'),heading=doc.createElement('strong'),detail=doc.createElement('small');
 heading.textContent='Nueva versión disponible';detail.setAttribute('role','status');message.append(heading,detail);
 const update=doc.createElement('button');update.type='button';update.textContent='Actualizar';
 const later=doc.createElement('button');later.type='button';later.textContent='Más tarde';
 notice.append(message,update,later);
 const place=()=>{const host=noticeHost(doc);if(notice.parentNode!==host)host.append(notice);};place();
 // Dialogs open and close all the time; follow the topmost modal one.
 const observer=typeof MutationObserver==='function'?new MutationObserver(place):null;
 observer?.observe(doc.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
 const monitor=createReleaseMonitor({running,visible:()=>!doc.hidden,onStatus:(status,sha)=>{
  doc.documentElement.dataset.releaseCheck=status;
  if(sha)doc.documentElement.dataset.publishedSha=sha;
 },onUpdate:sha=>{
  notice.hidden=!sha;
  if(sha)detail.textContent=running.slice(0,7)+' → '+sha.slice(0,7)+' · Recarga cuando te convenga.';
 }});
 update.addEventListener('click',()=>{
  if(notice.hidden)return;
  if(doc.body.dataset.deployment==='deployed'&&!win.confirm('Se recargará la página. Si tu misión no se ha guardado, podrías perder progreso. ¿Actualizar ahora?'))return;
  win.location.reload();
 });
 later.addEventListener('click',()=>monitor.dismiss());
 const check=()=>{void monitor.check();};
 // Authenticated staging drives checks only after the session is verified.
 // The existing interval/focus behavior remains for local development.
 let timer;
 if(!managed){win.addEventListener('focus',check);doc.addEventListener('visibilitychange',check);timer=win.setInterval(check,RELEASE_CHECK_INTERVAL);}
 check();
 const stop=()=>{observer?.disconnect();monitor.stop();delete doc.documentElement.dataset.releaseCheck;delete doc.documentElement.dataset.publishedSha;win.clearInterval(timer);win.removeEventListener('focus',check);doc.removeEventListener('visibilitychange',check);notice.remove();};
 return Object.assign(stop,{check:options=>monitor.check(options)});
}
