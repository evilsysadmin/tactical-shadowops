import {configureGameStorage} from './accountStorage.js';
import {createSessionClient,STAGING_HOST,ISSUER} from './stagingSession.js';

function local(){try{return window.localStorage;}catch{return null;}}
function blocked(){
 // Preserve the old account's namespace until this document is destroyed.
 // No game assets or old progress may remain visible after session loss.
 document.body.inert=true;
 document.body.style.visibility='hidden';
 const panel=document.createElement('main');
 panel.style.cssText='position:fixed;inset:0;display:grid;place-content:center;gap:1rem;background:#111b20;color:white;z-index:2147483647;padding:2rem;font:18px system-ui;visibility:visible';
 const heading=document.createElement('h1');heading.textContent='Sesión de Tactical no disponible';
 const note=document.createElement('p');note.textContent='Tu progreso local no se ha borrado. Vuelve a verificar tu cuenta.';
 const retry=document.createElement('button');retry.textContent='Volver a comprobar';retry.onclick=()=>location.reload();
 const login=document.createElement('a');login.href=ISSUER+'/login?app=tactical';login.textContent='Entrar con ShadowOps ID';login.style.color='white';
 panel.append(heading,note,retry,login);document.documentElement.append(panel);
}
function ready(){document.body.style.visibility='';document.body.inert=false;document.documentElement.dataset.tacticalReady='true';}
async function boot(){
 if(location.hostname!==STAGING_HOST){configureGameStorage(local(),null);await import('./main.js');ready();return;}
 const client=createSessionClient();
 let session=await client.read();
 if(!session||session.expiresAt-Math.floor(Date.now()/1000)<45)session=await client.renew();
 configureGameStorage(local(),session.subject);
 let pending=false,stopped=false;
 const check=async()=>{
  if(pending||stopped||document.hidden)return;
  pending=true;
  try{
   // A live read on focus catches revocation and account switches; refresh
   // before the two-minute application cookie expires.
   let next=await client.read();
   if(!next||next.expiresAt-Math.floor(Date.now()/1000)<60)next=await client.renew();
   if(next.subject!==session.subject){stopped=true;blocked();return;}
   session=next;
  }catch{stopped=true;blocked();}
  finally{pending=false;}
 };
 window.addEventListener('focus',check);
 document.addEventListener('visibilitychange',check);
 setInterval(check,30000);
 await import('./main.js');
 ready();
}
boot().catch(blocked);
