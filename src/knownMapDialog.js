import {drawBriefingMap,KNOWN_MAP_COLORS} from './briefingView.js';
import {knownObjectiveLabels} from './sceneryFx.js';
import {knownPlanPoint} from './explorationMemory.js';
// Read-only intelligence plan, separate from the playable camera overview.
export function mountKnownMap({anchor,getSim,getRecord,canOpen,onOpen=()=>{},canFocus=()=>false,onFocus=()=>{},onFocusPoint=()=>{}},doc=document,win=window){
 const button=doc.createElement('button');button.id='mobile-known-map';button.type='button';button.textContent='Plano';button.setAttribute('aria-label','Abrir mapa conocido');button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls','known-map-dialog');anchor.append(button);
 const dialog=doc.createElement('dialog');dialog.id='known-map-dialog';dialog.setAttribute('aria-labelledby','known-map-title');
 const header=doc.createElement('header'),title=doc.createElement('h2');title.id='known-map-title';title.textContent='Mapa conocido';
 const heading=doc.createElement('div'),selection=doc.createElement('small');selection.hidden=true;
 heading.append(title,selection);
 const close=doc.createElement('button');close.type='button';close.textContent='Volver';header.append(heading,close);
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
 const actions=doc.createElement('div');actions.className='known-map-focus';actions.hidden=true;
 const focusButtons=new Map();
 for(const [id,label] of [['objective','Centrar objetivo'],['exit','Centrar extracción']]){
  const control=doc.createElement('button');control.type='button';control.id='known-map-focus-'+id;control.textContent=label;control.hidden=true;
  control.onclick=()=>{
   if(!dialog.open||!canOpen()||!canFocus()||mission!==getSim()||!knownObjectiveLabels(mission).some(p=>p.id===id))return;
   dialog.close();onFocus(id);
  };
  actions.append(control);focusButtons.set(id,control);
 }
 const note=doc.createElement('p');
 dialog.append(header,canvas,legend,actions,note);doc.body.append(dialog);
 let timer=null,mission=null;
 canvas.addEventListener('click',event=>{
  if(!dialog.open||!canOpen()||!canFocus()||mission!==getSim())return;
  const point=knownPlanPoint(mission,canvas.getBoundingClientRect(),event.clientX,event.clientY);
  if(!point)return;
  dialog.close();onFocusPoint(point);
 });
 function render(){
  if(!dialog.open)return;
  if(!canOpen()||mission!==getSim()){dialog.close();return;}
  const message=mission.state.mode==='turns'?'Consultar el plano no gasta AP ni acaba el turno.':mission.state.paused?'La misión sigue en pausa.':'La misión sigue en marcha.';
  const hint=canFocus()?' Pulsa una zona reconocida para centrar la cámara.':'';
  canvas.dataset.navigable=String(canFocus());
  if(note.textContent!==message+hint)note.textContent=message+hint;
  const agent=mission.state.agents[mission.state.selected];
  const selectionText=agent?.hp>0?'En control: '+agent.name:'';
  if(selection.textContent!==selectionText)selection.textContent=selectionText;
  selection.hidden=!selectionText;
  const targets=canFocus()?knownObjectiveLabels(mission):[];
  actions.hidden=!targets.length;
  for(const [id,control] of focusButtons){
   const mark=targets.find(p=>p.id===id);control.hidden=!mark;
   if(id==='objective'&&mark)control.textContent=mission.state.rescueOnly?'Centrar última ubicación':'Centrar objetivo';
  }
  drawBriefingMap(canvas,mission,getRecord(),{live:true});
 }
 function cleanup(){if(timer!==null)win.clearInterval(timer);timer=null;mission=null;win.removeEventListener('resize',render);}
 close.onclick=()=>dialog.close();
 // A queued close event can belong to a previous opening.
 dialog.addEventListener('close',()=>{if(!dialog.open)cleanup();});
 button.onclick=()=>{
  if(dialog.open||!canOpen())return;
  cleanup();
  onOpen();mission=getSim();dialog.showModal();render();
  if(dialog.open){timer=win.setInterval(render,500);win.addEventListener('resize',render);}
 };
 return {button,dialog};
}
