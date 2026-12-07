import './mobilePresentation.css';
import './mobileLoot.css';
import './releaseNotice.css';
import {mountReleaseNotice} from './releaseNotice.js';
import {mountMobilePresentation} from './mobilePresentation.js';
import {configureGameStorage} from './accountStorage.js';
import {createSessionClient,STAGING_HOST,ISSUER} from './stagingSession.js';

function local(){try{return window.localStorage;}catch{return null;}}
let accessBlocked=false,stopReleaseNotice=()=>{};
function blocked(){
 if(accessBlocked)return;
 accessBlocked=true;
 stopReleaseNotice();
 delete document.documentElement.dataset.tacticalReady;
 for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
 // Preserve the old account's namespace until this document is destroyed.
 // No game assets or old progress may remain visible after session loss.
 document.body.inert=true;
 document.body.style.visibility='hidden';
 document.body.style.setProperty('display','none','important');
 const panel=document.createElement('main');
 panel.style.cssText='position:fixed;inset:0;display:grid;place-content:center;gap:1rem;background:#111b20;color:white;z-index:2147483647;padding:2rem;font:18px system-ui;visibility:visible';
 const heading=document.createElement('h1');heading.textContent='Sesión de Tactical no disponible';
 const note=document.createElement('p');note.textContent='Tu progreso local no se ha borrado. Vuelve a verificar tu cuenta.';
 const retry=document.createElement('button');retry.textContent='Volver a comprobar';retry.onclick=()=>location.reload();
 const login=document.createElement('a');login.href=ISSUER+'/login?app=tactical';login.textContent='Entrar con ShadowOps ID';login.style.color='white';
 panel.append(heading,note,retry,login);document.documentElement.append(panel);
}
function ready(managed=false){if(accessBlocked)return;document.body.style.visibility='';document.body.inert=false;document.documentElement.dataset.tacticalReady='true';mountMobilePresentation();stopReleaseNotice=mountReleaseNotice(import.meta.env.VITE_SOURCE_SHA,document,window,{managed});}
async function boot(){
 if(location.hostname!==STAGING_HOST){configureGameStorage(local(),null);await import('./main.js');ready();return;}
 const client=createSessionClient();
 let session=await client.read();
 if(!session||session.expiresAt-Math.floor(Date.now()/1000)<45)session=await client.renew();
 configureGameStorage(local(),session.subject);
 let pending=false,stopped=false,timer,cloud=null,resumeRequested=false;
 const stop=()=>{
  stopped=true;
  cloud?.stop();
  clearInterval(timer);
  window.removeEventListener('focus',check);
  window.removeEventListener('pageshow',onPageShow);
  window.removeEventListener('online',check);
  document.removeEventListener('visibilitychange',check);
  blocked();
 };
 const check=async(event)=>{
  if(stopped||document.hidden)return;
  // Coalesce a resume/focus arriving during an in-flight heartbeat, rather
  // than losing it to the periodic receipt throttle.
  if(event)resumeRequested=true;
  if(pending)return;
  pending=true;
  try{
   // A live read on focus catches revocation and account switches; refresh
   // before the two-minute application cookie expires.
   let next=await client.read();
   if(!next||next.expiresAt-Math.floor(Date.now()/1000)<60)next=await client.renew();
   if(next.subject!==session.subject){stop();return;}
   if(!next.cloudSave&&cloud){cloud.stop();cloud=null;}
   session=next;
   // A protected release receipt must be requested after renewal, never
   // concurrently with an expired application cookie on focus/resume.
   const periodic=!resumeRequested;resumeRequested=false;
   void stopReleaseNotice.check?.({periodic});
  }catch{stop();}
  finally{pending=false;}
 };
 const onPageShow=event=>{if(event.persisted)void check(event);};
 window.addEventListener('focus',check);
 window.addEventListener('pageshow',onPageShow);
 window.addEventListener('online',check);
 document.addEventListener('visibilitychange',check);
 timer=setInterval(check,30000);
 try{
  if(session.cloudSave){
   const {createCloudSaveBoot}=await import('./cloudSaveBoot.js');
   if(stopped)return;
   if(session.cloudSave){cloud=createCloudSaveBoot(session.subject);await cloud.start();}
  }
  if(stopped)return;
  await import('./main.js');
  if(!stopped){ready(true);cloud?.play();}
 }catch{stop();}
}
boot().catch(blocked);
