import {drawBriefingMap} from './briefingView.js';
import {defaultInfiltrationPlan,entryPositions,routeForInfiltration,validInfiltrationPlan} from './infiltrationPlan.js';
const colors=['#8de1ba','#a6bfe9'];
const node=(doc,tag,text)=>{const n=doc.createElement(tag);if(text)n.textContent=text;return n;};
export function openInfiltrationPlanner(sim,record,initial,onSave,doc=document){
 if(doc.getElementById('infiltration-planner'))return;
 let plan=structuredClone(initial??defaultInfiltrationPlan(sim)),selected=0;
 const dialog=node(doc,'dialog');dialog.id='infiltration-planner';dialog.setAttribute('aria-label','Plan de infiltración');
 const heading=node(doc,'h2','Plan de infiltración'),description=node(doc,'p','Escoge el punto de entrada y la postura de cada operativo. Marca su primera posición en el plano. La ruta es orientativa; en combate se ejecuta con los AP disponibles.');
 const canvas=node(doc,'canvas');canvas.setAttribute('aria-label','Plano de infiltración');canvas.style.aspectRatio=String(sim.w/sim.h);
 const controls=node(doc,'div');controls.className='infiltration-controls';
 const tabs=node(doc,'div');tabs.className='infiltration-tabs';
 const position=node(doc,'select');position.setAttribute('aria-label','Punto de entrada');
 const stance=node(doc,'select');stance.setAttribute('aria-label','Postura inicial');
 for(const [value,label] of [['stand','De pie'],['crouch','Agachado']]){const o=node(doc,'option',label);o.value=value;stance.append(o);}
 const target=node(doc,'p');target.className='infiltration-target';target.setAttribute('role','status');
 const xInput=node(doc,'input'),yInput=node(doc,'input');
 for(const [input,max,label] of [[xInput,sim.w,'Columna del primer destino'],[yInput,sim.h,'Fila del primer destino']]){input.type='number';input.min='1';input.max=String(max);input.step='1';input.setAttribute('aria-label',label);}
 const targetButton=node(doc,'button','Marcar destino');targetButton.type='button';
 const targetInputs=node(doc,'div');targetInputs.className='infiltration-coordinates';targetInputs.append(xInput,yInput,targetButton);
 const clear=node(doc,'button','Quitar destino');clear.type='button';
 const reset=node(doc,'button','Restablecer');reset.type='button';
 const save=node(doc,'button','Guardar plan');save.type='button';
 const close=node(doc,'button','Cancelar');close.type='button';
 const footer=node(doc,'footer');footer.append(reset,close,save);
 const field=(title,control)=>{const label=node(doc,'label',title);label.append(control);return label;};
 controls.append(tabs,field('Entrada',position),field('Postura',stance),target,targetInputs,clear);
 const layout=node(doc,'div');layout.className='infiltration-layout';layout.append(canvas,controls);
 dialog.append(heading,description,layout,footer);doc.body.append(dialog);
 const buttons=sim.state.agents.map((a,i)=>{const b=node(doc,'button',a.name);b.type='button';b.onclick=()=>{selected=i;refresh();};tabs.append(b);return b;});
 function redraw(){
  drawBriefingMap(canvas,sim,record);
  const [offsetX,offsetY]=canvas.dataset.planBounds.split(',').map(Number),cell=Number(canvas.dataset.planCell),ctx=canvas.getContext('2d');
  const drawPoint=(p,r)=>{ctx.beginPath();ctx.arc(offsetX+p.x*cell,offsetY+p.y*cell,r,0,Math.PI*2);ctx.stroke();};
  ctx.save();
  for(const p of entryPositions(sim,selected)){ctx.strokeStyle='#e3c88e';ctx.lineWidth=1;drawPoint(p,cell*.33);}
  for(const [i,order] of plan.entries()){
   ctx.strokeStyle=colors[i];ctx.lineWidth=3;drawPoint(order.entry,Math.max(4,cell*.26));
   const route=order.waypoint&&routeForInfiltration(sim,order.entry,order.waypoint);
   if(route){ctx.setLineDash([6,4]);ctx.beginPath();ctx.moveTo(offsetX+order.entry.x*cell,offsetY+order.entry.y*cell);for(const p of route)ctx.lineTo(offsetX+p.x*cell,offsetY+p.y*cell);ctx.stroke();ctx.setLineDash([]);drawPoint(order.waypoint,Math.max(5,cell*.36));}
  }
  ctx.restore();
 }
 function refresh(){
  const order=plan[selected];buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
  const positions=entryPositions(sim,selected);position.replaceChildren(...positions.map((p,i)=>{const o=node(doc,'option',(i===0?'Original · ':'')+'Casilla '+(Math.floor(p.x)+1)+', '+(Math.floor(p.y)+1));o.value=String(i);o.selected=p.x===order.entry.x&&p.y===order.entry.y;return o;}));
  stance.value=order.crouch?'crouch':'stand';
  if(order.waypoint){xInput.value=String(Math.floor(order.waypoint.x)+1);yInput.value=String(Math.floor(order.waypoint.y)+1);const route=routeForInfiltration(sim,order.entry,order.waypoint);target.textContent='Primer destino · '+(route?Math.max(0,route.length-1)+' casillas orientativas':'ruta sin paso');}else{xInput.value=yInput.value='';target.textContent='Sin primer destino';}
  save.disabled=!validInfiltrationPlan(sim,plan);if(save.disabled)target.textContent='Las posiciones deben ser distintas y las rutas transitables.';
  redraw();
 }
 function mark(p){if(!routeForInfiltration(sim,plan[selected].entry,p)){target.textContent='No hay ruta transitable hacia esa casilla.';return;}plan[selected].waypoint=p;refresh();}
 position.onchange=()=>{plan[selected].entry=entryPositions(sim,selected)[Number(position.value)];refresh();};
 stance.onchange=()=>{plan[selected].crouch=stance.value==='crouch';refresh();};
 targetButton.onclick=()=>mark({x:Number(xInput.value)-.5,y:Number(yInput.value)-.5});
 canvas.onclick=event=>{const rect=canvas.getBoundingClientRect(),[x,y]=canvas.dataset.planBounds.split(',').map(Number),cell=Number(canvas.dataset.planCell);mark({x:Math.floor((event.clientX-rect.left-x)/cell)+.5,y:Math.floor((event.clientY-rect.top-y)/cell)+.5});};
 clear.onclick=()=>{plan[selected].waypoint=null;refresh();};reset.onclick=()=>{plan=defaultInfiltrationPlan(sim);refresh();};
 close.onclick=()=>dialog.close();save.onclick=()=>{if(validInfiltrationPlan(sim,plan)){onSave(plan);dialog.close();}};
 const observer=new ResizeObserver(()=>{if(dialog.open)redraw();});observer.observe(canvas);
 dialog.addEventListener('close',()=>{observer.disconnect();dialog.remove();});dialog.showModal();refresh();
}
