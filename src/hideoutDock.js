// The hideout dock and the room are two ways to the same place: pointing at a
// dock entry lights its object in the scene, so players learn where it lives.
const DOCK_TO_SCENE=Object.freeze({'hub-open-operations':'story-dossier','hub-open-comms':'open-contract-board'});
export function dockSceneTarget(id){return id?DOCK_TO_SCENE[id]??id:null;}
export function mountHideoutDock(dock,scene){
 if(!dock||!scene)return;
 const spot=button=>scene.querySelector('.hideout-hotspot[data-hideout-target="'+dockSceneTarget(button?.id)+'"]');
 const light=(button,on)=>{const target=spot(button);if(!target)return;if(on)target.dataset.dockHover='';else delete target.dataset.dockHover;};
 for(const button of dock.querySelectorAll('button')){
  let hovered=false,focused=false;
  const sync=()=>light(button,hovered||focused);
  button.addEventListener('pointerenter',()=>{hovered=true;sync();});
  button.addEventListener('pointerleave',()=>{hovered=false;sync();});
  button.addEventListener('focus',()=>{focused=true;sync();});
  button.addEventListener('blur',()=>{focused=false;sync();});
 }
}
// Copy a founder's portrait into its dock avatar.
export function paintDockAvatar(button,portrait){
 const canvas=button?.querySelector('.dock-avatar canvas'),ctx=canvas?.getContext?.('2d');
 if(!ctx||!portrait)return false;
 ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(portrait,0,0,canvas.width,canvas.height);
 canvas.parentElement.dataset.art='ready';return true;
}
