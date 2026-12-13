import {drawBriefingMap,KNOWN_MAP_COLORS} from './briefingView.js';
// Read-only intelligence plan, separate from the playable camera overview.
export function mountKnownMap({anchor,getSim,getRecord,canOpen,onOpen=()=>{}},doc=document,win=window){
 const button=doc.createElement('button');button.id='mobile-known-map';button.type='button';button.textContent='Plano';button.setAttribute('aria-label','Abrir mapa conocido');button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls','known-map-dialog');anchor.append(button);
 const dialog=doc.createElement('dialog');dialog.id='known-map-dialog';dialog.setAttribute('aria-labelledby','known-map-title');
 const header=doc.createElement('header'),title=doc.createElement('h2');title.id='known-map-title';title.textContent='Mapa conocido';
 const close=doc.createElement('button');close.type='button';close.textContent='Volver';header.append(title,close);
 const canvas=doc.createElement('canvas');canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Plano del briefing con posiciones de la escuadra y contactos observados');
 const legend=doc.createElement('ul');legend.className='known-map-legend';legend.setAttribute('aria-label','Leyenda del mapa');
 for(const [key,label,dot] of [
  ['visible','A la vista'],['explored','Explorado'],['uncharted','Sin reconocer'],
  ['objective','Objetivo',true],['exit','Extracción',true],
  ['ally','Escuadra',true],['hostile','Contacto visible',true],['rescue','Rescate',true],['body','Cuerpo visible',true],
 ]){
  const item=doc.createElement('li'),swatch=doc.createElement('span');
  swatch.setAttribute('aria-hidden','true');swatch.style.setProperty('--swatch',KNOWN_MAP_COLORS[key]);
  if(dot)swatch.className='map-contact';
  item.append(swatch,label);legend.append(item);
 }
 const note=doc.createElement('p');
 dialog.append(header,canvas,legend,note);doc.body.append(dialog);
 let timer=null,mission=null;
 function render(){
  if(!dialog.open)return;
  if(!canOpen()||mission!==getSim()){dialog.close();return;}
  const message=mission.state.mode==='turns'?'Consultar el plano no gasta AP ni acaba el turno.':mission.state.paused?'La misión sigue en pausa.':'La misión sigue en marcha.';
  if(note.textContent!==message)note.textContent=message;
  drawBriefingMap(canvas,mission,getRecord(),{live:true});
 }
 function cleanup(){if(timer!==null)win.clearInterval(timer);timer=null;mission=null;win.removeEventListener('resize',render);}
 close.onclick=()=>dialog.close();
 dialog.addEventListener('close',cleanup);
 button.onclick=()=>{
  if(dialog.open||!canOpen())return;
  onOpen();mission=getSim();dialog.showModal();render();
  if(dialog.open){timer=win.setInterval(render,500);win.addEventListener('resize',render);}
 };
 return {button,dialog};
}
