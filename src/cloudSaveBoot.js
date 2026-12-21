import {freshStartPending,FRESH_START_KEY} from './mainMenu.js';
import {gameStorage} from './accountStorage.js';
import {validSaveSnapshot} from './saveSnapshot.js';
import {createCloudSaveClient} from './cloudSaveClient.js';
import {createSaveReconciliation} from './saveReconciliation.js';

const copy={
 choose_upload:'Hay una partida local. ¿Quieres subirla a tu cuenta?',
 restore_remote:'Hay una partida guardada en tu cuenta. ¿Quieres recuperarla?',
 choose_version:'La partida local y la de tu cuenta son distintas. Elige cuál conservar.'
};
const statusText={
 saved:'Última sincronización confirmada',unchanged:'Sin cambios pendientes',ready:'Sincronización disponible',
 conflict:'Conflicto de guardado · progreso local',protected_remote:'Partida remota protegida · progreso local',
 protected_local:'Partida local protegida',local_changed:'Partida local modificada · sincronización detenida',
 local_only:'Solo progreso local',storage_failed:'Error de almacenamiento local',
 invalid_response:'Guardado remoto no confirmado'
};
export function createCloudSaveBoot(subject,{storage=gameStorage(),transport=createCloudSaveClient({subject,validateSnapshot:validSaveSnapshot}),doc=document}={}){
 const sync=createSaveReconciliation({storage,transport});
 let panel=null,indicator=null,resolveChoice=null,stopped=false,timer=null;
 const clearPanel=()=>{panel?.remove();panel=null;};
 const stop=()=>{
  stopped=true;sync.stop();clearInterval(timer);clearPanel();indicator?.remove();indicator=null;
  resolveChoice?.('local_only');resolveChoice=null;
 };
 function ask(status){
  return new Promise(resolve=>{
   resolveChoice=resolve;
   panel=doc.createElement('main');
   panel.style.cssText='position:fixed;inset:0;display:grid;place-content:center;gap:12px;background:#111b20;color:white;z-index:2147483647;padding:24px;font:18px system-ui;visibility:visible';
   const heading=doc.createElement('h1');heading.textContent='Partida de Tactical';
   const message=doc.createElement('p');message.textContent=copy[status];
   panel.append(heading,message);
   const button=(label,choice)=>{
    const b=doc.createElement('button');b.textContent=label;b.onclick=()=>{
     clearPanel();resolveChoice=null;resolve(choice);
    };panel.append(b);
   };
   if(status!=='restore_remote')button(status==='choose_version'?'Conservar local y sustituir remota':'Subir partida local','local');
   if(status!=='choose_upload')button('Recuperar partida de la cuenta','remote');
   button('Jugar solo en local','local_only');
   doc.documentElement.append(panel);
  });
 }
 async function start(){
  const fresh=freshStartPending(storage);
  try{storage.removeItem(FRESH_START_KEY);}catch{}
  const initial=await sync.start();
  if(stopped)return;
  if(fresh&&['choose_upload','choose_version','restore_remote'].includes(initial.status)){await sync.choose('replace');return;}
  if(Object.hasOwn(copy,initial.status)){
   const choice=await ask(initial.status);
   if(stopped)return;
   await sync.choose(choice);
  }
 }
 function show(status){
  if(stopped)return;
  if(!indicator){
   indicator=doc.createElement('div');indicator.setAttribute('role','status');
   indicator.style.cssText='position:fixed;bottom:8px;right:8px;z-index:10000;padding:5px 9px;border-radius:6px;background:#111b20;color:#ddd;font:12px system-ui;pointer-events:none';
   doc.body.append(indicator);
  }
  indicator.textContent=statusText[status]??'Solo progreso local';
 }
 function pause(){clearInterval(timer);timer=null;}
 function play(){
  if(stopped||timer!==null)return;
  show(sync.status());
  if(sync.status()!=='ready')return;
  timer=setInterval(async()=>{
   if(stopped||doc.hidden)return;
   const result=await sync.flush();
   if(stopped||result.status==='busy')return;
   show(result.status);
   if(sync.status()!=='ready')pause();
  },15000);
 }
 return {start,play,pause,stop};
}
