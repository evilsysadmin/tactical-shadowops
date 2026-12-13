// Mobile presentation only. Never reload the mission; orientation changes are opt-in.
export const PHONE_QUERY='(pointer:coarse) and (max-width:1100px)';
export const PORTRAIT_QUERY='(orientation:portrait)';

export function fullscreenAvailable(doc){
 return doc.fullscreenEnabled!==false && typeof doc.documentElement.requestFullscreen==='function' && typeof doc.exitFullscreen==='function';
}
export async function toggleFullscreen(doc){
 if(!fullscreenAvailable(doc))return 'unsupported';
 try{
  if(doc.fullscreenElement){await doc.exitFullscreen();return 'exited';}
  await doc.documentElement.requestFullscreen();return 'entered';
 }catch{return 'denied';}
}

// Screen Orientation lock is usually restricted to fullscreen on Android.
// Unsupported browsers must retain ordinary manual rotation.
export async function requestLandscape(doc,orientation){
 if(typeof orientation?.lock!=='function')return 'manual';
 let enteredFullscreen=false;
 try{
  if(!doc.fullscreenElement){
   if(!fullscreenAvailable(doc))return 'manual';
   await doc.documentElement.requestFullscreen();
   enteredFullscreen=true;
  }
  await orientation.lock('landscape');return 'locked';
 }catch{
  // A refused rotation should not change the player's fullscreen preference.
  if(enteredFullscreen&&doc.fullscreenElement===doc.documentElement){
   try{await doc.exitFullscreen();}catch{}
  }
  return 'manual';
 }
}
export function releaseLandscape(orientation){
 try{orientation?.unlock?.();}catch{}
}

export function mountMobilePresentation(doc=document,win=window){
 const brand=doc.querySelector('.mission-brand');
 if(!brand)return;
 const phone=win.matchMedia(PHONE_QUERY),portrait=win.matchMedia(PORTRAIT_QUERY);
 const panel=doc.createElement('div');panel.id='mobile-presentation';panel.hidden=true;
 const button=doc.createElement('button');button.id='mobile-fullscreen';button.type='button';
 const landscape=doc.createElement('button');landscape.id='mobile-landscape';landscape.type='button';landscape.textContent='Apaisado';landscape.setAttribute('aria-pressed','false');
 const status=doc.createElement('small');status.id='mobile-fullscreen-status';status.setAttribute('role','status');status.hidden=true;
 panel.append(landscape,button,status);brand.append(panel);
 let pending=false,locked=false;
 function refresh(){
  panel.hidden=!phone.matches||doc.body.dataset.deployment!=='deployed';
  button.hidden=!fullscreenAvailable(doc);
  button.disabled=pending;
  landscape.disabled=pending;
  landscape.textContent=locked?'↻':'↔';
  landscape.setAttribute('aria-label',locked?'Liberar giro':'Girar a apaisado');landscape.title=locked?'Liberar giro':'Girar a apaisado';
  landscape.setAttribute('aria-pressed',String(locked));
  landscape.hidden=!portrait.matches&&!locked;
  const full=!!doc.fullscreenElement;
  button.textContent=full?'↙':'⛶';
  button.setAttribute('aria-label',full?'Salir de pantalla completa':'Pantalla completa');button.title=full?'Salir de pantalla completa':'Pantalla completa';
  button.setAttribute('aria-pressed',String(full));
  if(!portrait.matches)status.hidden=true;
 }
 landscape.addEventListener('click',async()=>{
  if(pending||panel.hidden)return;
  status.hidden=true;
  if(locked){releaseLandscape(win.screen?.orientation);locked=false;refresh();return;}
  pending=true;refresh();
  const result=await requestLandscape(doc,win.screen?.orientation);
  locked=result==='locked';pending=false;refresh();
  if(!locked){status.textContent='Activa la rotación automática del móvil y gíralo para jugar en apaisado.';status.hidden=false;}
 });
 button.addEventListener('click',async()=>{
  if(pending||panel.hidden)return;
  pending=true;status.hidden=true;refresh();
  if(doc.fullscreenElement&&locked){releaseLandscape(win.screen?.orientation);locked=false;}
  const result=await toggleFullscreen(doc);
  pending=false;refresh();
  if(result==='denied'||result==='unsupported'){
   status.textContent=portrait.matches?'Pantalla completa no disponible. Puedes girar el móvil.':'Pantalla completa no disponible en este navegador.';
   status.hidden=false;
  }
 });
 function reconcile(){
  if(locked&&(!phone.matches||doc.body.dataset.deployment!=='deployed'||!doc.fullscreenElement)){releaseLandscape(win.screen?.orientation);locked=false;}
  refresh();
 }
 phone.addEventListener('change',reconcile);portrait.addEventListener('change',refresh);
 doc.addEventListener('fullscreenchange',reconcile);
 const observer=new win.MutationObserver(reconcile);
 observer.observe(doc.body,{attributes:true,attributeFilter:['data-deployment']});
 refresh();
}
