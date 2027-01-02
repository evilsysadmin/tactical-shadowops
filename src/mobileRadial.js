// Mobile two-level radial menu. Reuse the actual action buttons and their
// existing validators/handlers; navigation never commits a simulation action.
const families=[
 ['attack','Ataque','M12 2v4m0 12v4M2 12h4m12 0h4 M12 5a7 7 0 1 0 0 14 7 7 0 1 0 0-14'],
 ['move','Movimiento','M12 3v18M3 12h18M12 3l-3 3m3-3 3 3M21 12l-3-3m3 3-3 3M12 21l-3-3m3 3 3-3M3 12l3-3m-3 3 3 3'],
 ['interact','Interacción','M4 8h16v13H4zM8 8V5h8v3M4 13h16'],
 ['operative','Operativo','M12 4a3 3 0 1 0 0 6 3 3 0 1 0 0-6 M5 21v-3a7 7 0 0 1 14 0v3z']
];
export const ORDER_SHORT=Object.freeze({rummage:'Registrar','rummage-tidy':'Con cuidado','rescue-escort':'Escoltar','rescue-treatment':'Tratar','camera-shot':'Disparar','camera-jam':'Inhibir',smoke:'Humo',lure:'Señuelo',takedown:'Derribo',intimidate:'¡Al suelo!',knockout:'Noquear',hush:'Dormirlo',suppress:'Disparar','cover-me':'Cúbreme',overwatch:'Overwatch',move:'Mover',stance:'Postura',quiet:'Sigilo',stop:'Detener',append:'Ruta',hold:'Esperar',go:'Liberar',vent:'Conducto',carry:'Cargar aliado','set-down':'Soltar aliado',drop:'Soltar cuerpo',drag:'Arrastrar','hide-enter':'Esconderse','hide-exit':'Salir','hide-stash':'Guardar cuerpo',search:'Saquear',finish:'Rematar',disguise:'Uniforme','hack-device':'Usar',door:'Usar',select:'Seleccionar',dossier:'Inventario',reload:'Recargar',revive:'Reanimar'});
function family(button){
 const id=button.dataset.action;
 return button.dataset.mode||['suppress','cover-me','smoke','lure','takedown','overwatch','camera-shot','intimidate','knockout','hush','finish'].includes(id)?'attack':['move','stance','quiet','stop','append','hold','go','vent','carry','set-down','drop','drag','hide-enter','hide-exit'].includes(id)?'move':['select','dossier','reload','revive'].includes(id)?'operative':'interact';
}
export function radialPoint(index,count,radius=.36){
 const angle=-Math.PI/2+index*2*Math.PI/count;
 return {left:50+Math.cos(angle)*radius*100,top:50+Math.sin(angle)*radius*100};
}
export function mountMobileRadial(dialog,options,actions,anchor,caption){
 const doc=dialog.ownerDocument,title=dialog.querySelector('h3'),hint=dialog.querySelector('p'),close=dialog.querySelector('#fire-menu-close');
 const groups=new Map();
 for(const button of [...options.children,...actions.children]){
  const id=family(button);if(!groups.has(id))groups.set(id,[]);
  groups.get(id).push(button);
  const label=doc.createElement('span');label.className='mobile-radial-label';label.textContent=button.dataset.mode?button.dataset.label:ORDER_SHORT[button.dataset.action]||button.dataset.label;
  button.append(label);
 }
 options.replaceChildren();actions.replaceChildren();
 // A pointed-at device has one primary action, even when unavailable.
 // Move the original validated button to the root, never clone its handler.
 const interactions=groups.get('interact')||[];
 const rescueRoot=interactions.filter(b=>['rescue-escort','rescue-treatment'].includes(b.dataset.action));
 const primary=interactions.find(b=>['hack-device','door'].includes(b.dataset.action))||groups.get('move')?.find(b=>b.dataset.action==='vent');
 if(primary){const group=family(primary),remaining=groups.get(group).filter(b=>b!==primary);if(remaining.length)groups.set(group,remaining);else groups.delete(group);
  if(primary.dataset.action==='vent'){const label=primary.children[primary.children.length-1];label.textContent='Usar';}
 }
 const cameraActions=primary?.dataset.action==='hack-device'?[...(groups.get('attack')||[]).filter(b=>b.dataset.action==='camera-shot'),...(groups.get('interact')||[]).filter(b=>b.dataset.action==='camera-jam')]:[];
 const cameraRoot=cameraActions.length===2;
 if(cameraRoot){
  primary.children[primary.children.length-1].textContent='Hackear';
  for(const button of cameraActions){
   const group=family(button),remaining=groups.get(group).filter(b=>b!==button);
   if(remaining.length)groups.set(group,remaining);else groups.delete(group);
  }
 }
 let active=null,page=0,general=false;
 function navButton(label,path,run){
  const button=doc.createElement('button');button.type='button';button.className='context-action mobile-radial-nav';button.setAttribute('aria-label',label);
  const svg=doc.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  const p=doc.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',path);svg.append(p);
  const span=doc.createElement('span');span.className='mobile-radial-label';span.textContent=label;button.append(svg,span);button.onclick=run;return button;
 }
 function render(){
  actions.replaceChildren();
  const cameraHome=cameraRoot&&!general;
  title.textContent=rescueRoot.length?'Rescate':cameraHome?'Cámara':active?families.find(f=>f[0]===active)[1]:'Órdenes';
  hint.textContent=rescueRoot.length?caption:cameraHome?'Hackear, disparar o inhibir':!active&&primary&&!cameraRoot?(primary.dataset.detail||primary.title):active?'Elige una acción':caption;
  close.textContent=active||general?'‹':'×';close.setAttribute('aria-label',active?'Volver a categorías':general?'Volver a cámara':'Cerrar órdenes');
  close.onclick=()=>{if(active){active=null;page=0;render();}else if(general){general=false;render();}else dialog.close();};
  let buttons;
  if(rescueRoot.length){buttons=rescueRoot;}
  else if(cameraHome){
   buttons=[primary,...cameraActions];
   if(groups.size){const b=navButton('Otras órdenes','M4 6h16M4 12h16M4 18h16',()=>{general=true;render();});b.dataset.contextGroup='other';buttons.push(b);}
  }else if(!active){
   buttons=families.filter(f=>groups.has(f[0])).map(([id,label,path])=>{const b=navButton(label,path,()=>{active=id;page=0;render();});b.dataset.contextGroup=id;return b;});
   if(primary&&!cameraRoot)buttons.unshift(primary);
  }else{
   const entries=groups.get(active),paged=entries.length>6,perPage=paged?5:6;
   buttons=entries.slice(page*perPage,page*perPage+perPage);
   if(paged){const pages=Math.ceil(entries.length/perPage),b=navButton('Más '+(page+1)+'/'+pages,'M6 9l6 6 6-6',()=>{page=(page+1)%pages;render();});b.dataset.contextNext='';buttons.push(b);}
  }
  buttons.forEach((b,i)=>{
   const p=radialPoint(i,buttons.length,active ? .36 : .35);b.style.left=p.left+'%';b.style.top=p.top+'%';actions.append(b);
  });
  // Focus the neutral central navigation control, not an actual command.
  close.focus({preventScroll:true});
 }
 dialog.style.removeProperty('left');dialog.style.removeProperty('top');
 dialog.style.setProperty('--radial-x',anchor.x+'px');dialog.style.setProperty('--radial-y',anchor.y+'px');
 dialog.classList.add('mobile-radial');
 render();
 dialog.addEventListener('close',()=>{dialog.style.removeProperty('--radial-x');dialog.style.removeProperty('--radial-y');dialog.classList.remove('mobile-radial');close.textContent='×';close.setAttribute('aria-label','Cerrar órdenes');close.onclick=()=>dialog.close();},{once:true});
}
