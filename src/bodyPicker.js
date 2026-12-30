// Several people down within reach: a card for each one, so the player says
// whose pockets to go through. Presentation only; reach and contents come from
// the simulation, and opening a body is still validated there.
export const BODY_STATES=Object.freeze({fresh:'Sin registrar',partial:'Queda algo',empty:'Ya saqueado'});
export function bodiesInReach(sim,index){
 return sim.state.guards.flatMap((g,i)=>{
  if(g.hp!==0||g.stashed)return [];
  const plan=sim.previewSearch(index,{guard:i});
  if(!plan||plan.guard!==i&&plan.reason!=='looted')return [];
  return [{index:i,guard:g,name:g.profile?.name??'Cuerpo',state:plan.guard!==i?'empty':g.searched?'partial':'fresh',ok:plan.ok||plan.canSelect}];
 });
}
export const needsBodyChoice=bodies=>bodies.length>1&&bodies.some(b=>b.ok);
export function createBodyPicker(doc=document){
 const dialog=doc.createElement('dialog');dialog.id='body-picker';dialog.setAttribute('aria-label','¿A quién registras?');
 const list=doc.createElement('div');list.className='body-cards';dialog.append(list);
 let hover=null;
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 dialog.addEventListener('close',()=>{hover=null;});
 return {dialog,get hover(){return hover;},open(bodies,{art,at,pick}){
  list.replaceChildren(...bodies.map(b=>{
   const card=doc.createElement('button');card.type='button';card.dataset.body=b.index;card.dataset.state=b.state;card.disabled=!b.ok;
   const image=doc.createElement('span'),name=doc.createElement('strong'),mark=doc.createElement('small'),picture=art(b.guard);
   image.className='body-card-art';if(picture)image.style.backgroundImage='url('+picture.url+')';
   name.textContent=b.name;mark.textContent=(b.guard.dead?'Muerto':'Herido')+' · '+BODY_STATES[b.state].toLowerCase();card.append(image,name,mark);
   const point=()=>{hover=b.guard;};card.addEventListener('pointerenter',point);card.addEventListener('focus',point);
   card.addEventListener('click',()=>{dialog.close();pick(b.index);});
   return card;
  }));
  dialog.showModal();
  // Above the bodies when there is room, so the map still shows which is which.
  const r=dialog.getBoundingClientRect(),view=doc.defaultView,edge=8,above=at.top-r.height-14;
  dialog.style.left=Math.max(edge,Math.min(at.x-r.width/2,view.innerWidth-r.width-edge))+'px';
  dialog.style.top=Math.max(edge,Math.min(above>=edge?above:at.bottom+14,view.innerHeight-r.height-edge))+'px';
 }};
}
