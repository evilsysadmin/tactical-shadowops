import './infiltrationPlanner.css';
import './nexoShowcase.css';
import './mobilePresentation.css';
import './mobileLoot.css';
import './releaseNotice.css';
import './mainMenu.css';
import './magazineLoader.css';
import './weaponCard.css';
import './weaponSketch.css';
import './ammoTray.css';
import './crateInspection.css';
import './orderCard.css';
import './hubGear.css';
import {mountHubGear} from './hubGear.js';
import {mountReleaseNotice} from './releaseNotice.js';
import {forgetPlaying} from './mainMenu.js';
import {mountMobilePresentation} from './mobilePresentation.js';
import {configureGameStorage} from './accountStorage.js';
import {createSessionClient,sessionErrorCode,sessionRetryDelay,transientSessionError,retryInitialSession,retryUnauthorizedRenewal,STAGING_HOST,ISSUER} from './stagingSession.js';
import {mayResumeSession,suspendedRetryDelay,configureSessionNavigation} from './sessionSuspension.js';

// Keep browser context menus out of the game while allowing game handlers to receive the event.
document.addEventListener('contextmenu',event=>event.preventDefault(),{capture:true});

const sessionEvent=()=>document.dispatchEvent(new Event('tactical-session-state'));
function local(){try{return window.localStorage;}catch{return null;}}
let accessBlocked=false,stopReleaseNotice=()=>{};
function recordDiagnostic(reason){
 const state=document.documentElement.dataset;
 state.sessionDiagnostic=reason;
 state.sessionLastFailure=reason;
 state.sessionLastFailureAt=new Date().toISOString();
 const detail=document.getElementById('tactical-reconnect-diagnostic');
 if(detail)detail.textContent='Diagnóstico: '+reason;
}
function blocked(reason='session-unclassified'){
 // An ended session is a fresh arrival next time.
 forgetPlaying(sessionStorage);
 if(accessBlocked)return;
 accessBlocked=true;
 document.documentElement.dataset.sessionCheck='blocked';
 recordDiagnostic(reason);
 sessionEvent();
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
 const diagnostic=document.createElement('small');diagnostic.textContent='Diagnóstico: '+reason;
 panel.append(heading,note,diagnostic,retry,login);document.documentElement.append(panel);
}
function ready(managed=false){if(accessBlocked)return;document.body.style.visibility='';document.body.inert=false;document.documentElement.dataset.tacticalReady='true';mountMobilePresentation();mountHubGear();stopReleaseNotice=mountReleaseNotice(import.meta.env.VITE_SOURCE_SHA,document,window,{managed});}
async function boot(){
 // `make db` lends the development server an account of its own.
 if(location.hostname!==STAGING_HOST&&!(import.meta.env.DEV&&import.meta.env.VITE_LOCAL_ACCOUNT==='1')){configureGameStorage(local(),null);await import('./main.js');ready();return;}
 const client=createSessionClient({onExpiredRead:error=>recordDiagnostic(sessionErrorCode(error))});
 const now=()=>Math.floor(Date.now()/1000);
 let session=await retryInitialSession(async()=>{
  const existing=await client.read();
  return !existing||existing.expiresAt-now()<45?retryUnauthorizedRenewal(client.renew,{onUnauthorized:error=>{recordDiagnostic(sessionErrorCode(error));}}):existing;
 });
 configureGameStorage(local(),session.subject);
 let inFlight=null,stopped=false,timer,cloud=null,resumeRequested=false;
 let retryTimer,expiryTimer,failures=0,gameReady=false,panel=null,suspended=false,renewalRequired=false;
 const root=document.documentElement;
 const clearRecovery=()=>{clearTimeout(retryTimer);retryTimer=undefined;failures=0;};
 const stop=(reason='session-unclassified')=>{
  if(stopped)return;
  stopped=true;
  clearRecovery();clearTimeout(expiryTimer);
  panel?.remove();panel=null;
  cloud?.stop();
  clearInterval(timer);
  window.removeEventListener('focus',check);
  window.removeEventListener('pageshow',onPageShow);
  window.removeEventListener('online',check);
  document.removeEventListener('visibilitychange',check);
  blocked(reason);
 };
 const suspend=()=>{
  if(stopped)return false;
  if(!gameReady){stop('boot-lease-expired');return false;}
  if(suspended)return true;
  // Preserve the lease boundary immediately, without announcing a retry that
  // may succeed by itself. A failed check can then expose a manual action.
  suspended=true;
  root.dataset.sessionCheck='suspended';
  document.body.inert=true;
  for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
  document.body.style.visibility='hidden';
  cloud?.pause();
  sessionEvent();
  return true;
 };
 const showSuspension=()=>{
  if(stopped||!suspended||panel)return;
  panel=document.createElement('main');
  panel.setAttribute('role','status');
  panel.style.cssText='position:fixed;inset:0;display:grid;place-content:center;gap:1rem;background:#111b20;color:white;z-index:2147483647;padding:2rem;font:18px system-ui;visibility:visible';
  const heading=document.createElement('h1');heading.textContent='No se ha podido verificar la sesión';
  const note=document.createElement('p');note.textContent='Partida en pausa. Puedes comprobarlo ahora o esperar al siguiente intento.';
  const retry=document.createElement('button');retry.type='button';retry.textContent='Comprobar ahora';retry.onclick=()=>void check();
  const diagnostic=document.createElement('small');diagnostic.id='tactical-reconnect-diagnostic';diagnostic.textContent=root.dataset.sessionDiagnostic?'Diagnóstico: '+root.dataset.sessionDiagnostic:'';
  panel.append(heading,note,diagnostic,retry);root.append(panel);
 };
 const scheduleExpiry=()=>{
  clearTimeout(expiryTimer);
  root.dataset.sessionExpiresAt=String(session.expiresAt);
  expiryTimer=setTimeout(()=>{
   if(suspend())void check();
  },Math.max(0,session.expiresAt*1000-Date.now()));
 };
 const verified=next=>{
  if(!mayResumeSession(session,next,now())){stop(next?.subject!==session.subject?'session-subject-changed':'session-lease-expired');return false;}
  if(!next.cloudSave&&cloud){cloud.stop();cloud=null;}
  session=next;scheduleExpiry();
  return true;
 };
 const runCheck=async()=>{
  if(stopped)return;
  // Lock synchronously on foreground resume even if background timers were throttled.
  if(session.expiresAt<=now()&&!suspend())return;
  if(document.hidden)return;
  clearTimeout(retryTimer);retryTimer=undefined;
  try{
   let next=await client.read();
   if(stopped)return;
   if(next&&!verified(next))return;
   if(!next){
    renewalRequired=true;
    if(!suspend())return;
   }
   if(renewalRequired||!next||next.expiresAt-now()<60){
    next=await retryUnauthorizedRenewal(client.renew,{onUnauthorized:error=>{
     recordDiagnostic(sessionErrorCode(error));
     renewalRequired=true;
     return suspend();
    }});
   }
   if(stopped||!verified(next))return;
   renewalRequired=false;
   clearRecovery();
   root.dataset.sessionCheck='verified';
   delete root.dataset.sessionDiagnostic;
   if(suspended){
    suspended=false;panel?.remove();panel=null;
    document.body.style.visibility='';document.body.inert=false;
    sessionEvent();cloud?.play();
   }
   const periodic=!resumeRequested;resumeRequested=false;
   void stopReleaseNotice.check?.({periodic});
   return true;
  }catch(error){
   if(stopped)return;
   if(!transientSessionError(error)){stop(sessionErrorCode(error));return;}
   recordDiagnostic(sessionErrorCode(error));
   failures++;
   const delay=sessionRetryDelay(error,{confirmed:!suspended,expiresAt:session.expiresAt,now:now(),failures});
   if(delay===null){
    if(!suspend())return;
    showSuspension();
    retryTimer=setTimeout(check,suspendedRetryDelay(failures));
   }else{
    root.dataset.sessionCheck='retrying';
    retryTimer=setTimeout(check,delay);
   }
  }
 };
 // Foreground, timer and map navigation checks must share the same renewal.
 const check=event=>{
  if(event)resumeRequested=true;
  if(inFlight)return inFlight;
  inFlight=runCheck().finally(()=>{inFlight=null;});
  return inFlight;
 };
 configureSessionNavigation(()=>check());
 const onPageShow=event=>{if(event.persisted)void check(event);};
 window.addEventListener('focus',check);
 window.addEventListener('pageshow',onPageShow);
 window.addEventListener('online',check);
 document.addEventListener('visibilitychange',check);
 root.dataset.sessionCheck='verified';scheduleExpiry();
 timer=setInterval(check,30000);
 try{
  if(session.cloudSave){
   const {createCloudSaveBoot}=await import('./cloudSaveBoot.js');
   if(stopped)return;
   if(session.cloudSave){cloud=createCloudSaveBoot(session.subject);await cloud.start();}
  }
  if(stopped)return;
  await import('./main.js');
  if(!stopped&&session.expiresAt>now()){gameReady=true;ready(true);cloud?.play();}
  else if(!stopped)stop('boot-lease-expired');
 }catch{stop('boot-game-initialization');}
}
boot().catch(error=>blocked(sessionErrorCode(error)));
