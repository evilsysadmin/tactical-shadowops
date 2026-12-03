// Mobile presentation only. Never reload the mission or force orientation.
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

export function mountMobilePresentation(doc=document,win=window){
 const brand=doc.querySelector('.mission-brand');
 if(!brand)return;
 const phone=win.matchMedia(PHONE_QUERY),portrait=win.matchMedia(PORTRAIT_QUERY);
 const panel=doc.createElement('div');panel.id='mobile-presentation';panel.hidden=true;
 const rotate=doc.createElement('small');rotate.id='mobile-rotate-hint';rotate.textContent='Gira el móvil para jugar en apaisado.';
 const button=doc.createElement('button');button.id='mobile-fullscreen';button.type='button';
 const status=doc.createElement('small');status.id='mobile-fullscreen-status';status.setAttribute('role','status');status.hidden=true;
 panel.append(button,rotate,status);brand.append(panel);
 let pending=false;
 function refresh(){
  panel.hidden=!phone.matches||doc.body.dataset.deployment!=='deployed';
  rotate.hidden=!portrait.matches;
  button.hidden=!fullscreenAvailable(doc);
  button.disabled=pending;
  const full=!!doc.fullscreenElement;
  button.textContent=full?'Salir de pantalla completa':'Pantalla completa';
  button.setAttribute('aria-pressed',String(full));
  if(!portrait.matches)status.hidden=true;
 }
 button.addEventListener('click',async()=>{
  if(pending||panel.hidden)return;
  pending=true;status.hidden=true;refresh();
  const result=await toggleFullscreen(doc);
  pending=false;refresh();
  if(result==='denied'||result==='unsupported'){
   status.textContent=portrait.matches?'Pantalla completa no disponible. Puedes girar el móvil.':'Pantalla completa no disponible en este navegador.';
   status.hidden=false;
  }
 });
 phone.addEventListener('change',refresh);portrait.addEventListener('change',refresh);
 doc.addEventListener('fullscreenchange',refresh);
 const observer=new win.MutationObserver(refresh);
 observer.observe(doc.body,{attributes:true,attributeFilter:['data-deployment']});
 refresh();
}
