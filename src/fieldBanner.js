// Presentation only: brief cinematic captions over the tactical field when a
// mission is deployed and when the turn changes hands. Never blocks input.

// Field state that matters to captions, taken from the live mission.
export function bannerState({briefing,phase,mode,round,stage,who=null}){
 return {deployed:!briefing&&phase==='active',mode,round,stage,who};
}
// Which caption, if any, a change from `prev` to `next` deserves.
export function bannerEvent(prev,next,{title='',objective=''}={}){
 if(!next?.deployed)return null;
 if(!prev?.deployed)return {kind:'intro',tone:'squad',kicker:'Operación',title,detail:objective};
 if(next.mode!=='turns'||prev.mode!=='turns')return null;
 if(next.stage===prev.stage&&next.round===prev.round)return null;
 if(next.stage==='enemy')return {kind:'turn',tone:'hostile',kicker:'Turno '+next.round,title:'Enemigo',detail:'Ellos mueven'};
 // Only coming back from the enemy is a hand-over; the squad's own
 // resolution (player → action → player) is not.
 if(next.stage==='player'&&prev.stage==='enemy')return {kind:'turn',tone:'squad',kicker:'Turno '+next.round,title:next.who??'Escuadra',detail:'Tu movimiento'};
 return null;
}
export const BANNER_DURATION=Object.freeze({intro:3200,turn:1500});
// The caption hides when its own animation ends, so a busy frame (the map bake
// on deployment) cannot cut it short. This timer is only a safety net.
export const BANNER_FALLBACK=8000;
export function createFieldBanner(host,doc=host?.ownerDocument){
 if(!host||!doc)return {show(){},element:null};
 const root=doc.createElement('div');root.className='field-banner';root.hidden=true;
 root.setAttribute('role','status');root.setAttribute('aria-live','polite');
 const kicker=doc.createElement('small'),title=doc.createElement('strong'),detail=doc.createElement('span');
 root.append(kicker,title,detail);host.append(root);
 let timer=null;
 const hide=()=>{clearTimeout(timer);root.hidden=true;root.classList.remove('playing');};
 root.addEventListener('animationend',e=>{if(e.target===root)hide();});
 return {element:root,show(event){
  if(!event)return;
  clearTimeout(timer);
  kicker.textContent=event.kicker??'';title.textContent=event.title??'';detail.textContent=event.detail??'';detail.hidden=!event.detail;
  root.dataset.kind=event.kind;root.dataset.tone=event.tone;
  // Restart the animation even when the same caption repeats.
  root.hidden=false;root.classList.remove('playing');void root.offsetWidth;root.classList.add('playing');
  timer=setTimeout(hide,(BANNER_DURATION[event.kind]??1500)+BANNER_FALLBACK);
 }};
}
