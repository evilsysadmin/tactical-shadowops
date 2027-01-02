import {slotCondition} from './weaponConditionEffects.js';
import {operativeCallsign} from './campaignIdentity.js';
import {weaponDefinition} from './loadout.js';
import {rackVisualIdentity,mountRackDisplayArt} from './rackWeaponArt.js';
// The two who are going, clipped under the job sheet with what they carry.
// Touching one opens the bench; whoever is ready just leaves.
const make=(doc,tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
// `loaded` is what the warehouse can really give the gun; without it, a full belt.
export function crewLine(agent,loaded=null){
 const slot=agent.loadout?.slots?.primary,gun=weaponDefinition(slot?.weapon);
 return gun?{gun:gun.name,rounds:loaded??(slot.magazine??0)+(slot.reserve??0),hurt:agent.hp<agent.maxHp}:{gun:'Sin arma',rounds:null,hurt:agent.hp<agent.maxHp};
}
export function renderSheetCrew(host,agents,{portrait=()=>null,open,loaded=[]}){
 const lines=agents.map((a,i)=>crewLine(a,loaded[i]??null)),stamp=JSON.stringify([lines,agents.map(a=>[operativeCallsign(a),a.hp,a.loadout?.slots?.primary?.weapon,a.loadout?.slots?.primary?.accessory,!!portrait(a)])]);if(host.dataset.stamp===stamp)return;host.dataset.stamp=stamp;
 const doc=host.ownerDocument;
 host.replaceChildren(...agents.map((a,i)=>{
  const {gun,rounds,hurt}=lines[i],b=make(doc,'button','sheet-operative'),photo=make(doc,'span','sheet-photo'),source=portrait(a),art=make(doc,'span','depot-rack-sprite'),words=make(doc,'span','sheet-words');b.type='button';photo.setAttribute('aria-hidden','true');
  if(source){const c=make(doc,'canvas');c.width=c.height=112;c.getContext('2d')?.drawImage(source,0,0,112,112);photo.append(c);}
  else photo.append(make(doc,'span','sheet-initial',operativeCallsign(a)[0]));
  words.append(make(doc,'strong','',operativeCallsign(a)),make(doc,'span','sheet-gun',gun));
  if(rounds!==null)words.append(make(doc,'span','sheet-rounds'+(rounds?'':' dry'),rounds?rounds+' balas':'Sin balas'));
  if(hurt)words.append(make(doc,'span','sheet-hurt','Con heridas'));
  b.append(photo,words);
  if(rounds!==null){const id=rackVisualIdentity(a.loadout.slots.primary.weapon);art.dataset.family=id.family;art.dataset.artState='family-fallback';art.setAttribute('aria-hidden','true');mountRackDisplayArt(art,id,null,0,slotCondition(a.loadout.slots.primary),a.loadout.slots.primary.serial,a.loadout.slots.primary.accessory);b.append(art);}
  b.onclick=()=>open(i);return b;
 }));
}
