import {crewArtKeys,crewLook,crewIdleTargets,directionalIdleTargets,guardIdleKey} from './directionalIdle.js';
import {rivalLabel} from './enemyRanks.js';
import {operativeSpeed,guardSpeed} from './initiative.js';
const urlOf=(targets,key)=>targets.find(t=>t.key===key)?.url??null;
// Who is shown, left to right. Rivals the squad cannot see are left out: the
// order must not reveal how many are around.
export function stripEntries(line,state,visible,base){
 return line.filter(e=>e.side==='squad'?state.agents[e.index]?.hp>0:state.guards[e.index]?.hp>0&&visible.has(state.guards[e.index])).map(e=>{
  const unit=e.side==='squad'?state.agents[e.index]:state.guards[e.index];
  const keys=e.side==='squad'?[]:crewArtKeys(unit.profile?.id);
  return {...e,name:e.side==='squad'?unit.name:rivalLabel(unit)||'Rival',speed:Math.round(e.side==='squad'?operativeSpeed(unit):guardSpeed(unit)),art:e.side==='squad'?null:keys.length?urlOf(crewIdleTargets(),keys[crewLook(state.guards,unit)%keys.length]):urlOf(directionalIdleTargets(base),guardIdleKey(unit.profile?.id))};
 });
}
const STATE={done:'ya ha actuado',now:'actúa ahora',next:'por actuar'};
export function createInitiativeStrip(host,portrait=()=>null,doc=host?.ownerDocument){
 if(!host||!doc)return {update(){}};
 const root=doc.createElement('ol');root.className='initiative-strip';root.hidden=true;root.setAttribute('aria-label','Orden de combate por velocidad');host.append(root);let stamp='';
 return {element:root,update(entries){
  root.hidden=!entries.length;const next=JSON.stringify(entries);if(next===stamp)return;stamp=next;
  root.replaceChildren(...entries.map(e=>{
   const item=doc.createElement('li'),face=doc.createElement('span'),name=doc.createElement('small');
   item.dataset.side=e.side;item.dataset.state=e.state;item.title=e.name+' · Velocidad '+e.speed+' · '+STATE[e.state];item.setAttribute('aria-label',item.title);if(e.state==='now')item.setAttribute('aria-current','step');
   face.className='initiative-face';face.setAttribute('aria-hidden','true');
   const picture=e.side==='squad'?portrait(e.index):null;
   if(picture){const copy=doc.createElement('canvas');copy.width=copy.height=56;copy.getContext('2d')?.drawImage(picture,0,0,56,56);face.append(copy);}
   else if(e.art)face.style.backgroundImage='url("'+e.art+'")';
   else face.textContent=e.name[0];
   if(e.art)face.dataset.art='true';
   name.textContent=e.name.split(' · ')[0];item.append(face,name);return item;
  }));
 }};
}
