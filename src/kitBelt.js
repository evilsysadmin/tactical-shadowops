import {gunLook} from './weaponWear.js';
import {assetUrl} from './assetUrl.js';
import {weaponDefinition} from './loadout.js';
import {isWeaponIdentified} from './weaponInstances.js';
import {visibleWeaponMarking} from './equipmentMarkings.js';
import {ownedAppearanceSeed} from './lootAppearance.js';
import {rackVisualIdentity,mountRackDisplayArt} from './rackWeaponArt.js';
import {normalizeArmor,armorGear} from './squadArmor.js';
import {bladeDefinition,bladeStats,normalizeBlades} from './blades.js';
import {armorPicture} from './armorPicker.js';
import {createWeaponGlance} from './weaponGlance.js';
// What each operative takes along, pocket by pocket. A weapon or vest pocket
// opens a tray with everything the warehouse can put in it.
const weaponName=unit=>isWeaponIdentified(unit)?weaponDefinition(unit.model)?.name??'Arma':visibleWeaponMarking(unit.model,unit.markingVisibility)??'Arma sin identificar';
const weaponState=unit=>isWeaponIdentified(unit)?unit.condition+' %':'Sin analizar';
export function kitBelts(agents,wallet,assignments,names){
 const units=new Map((wallet?.weaponInstances?.items??[]).map(u=>[u.serial,u])),vests=normalizeArmor(wallet?.armor).items,blades=normalizeBlades(wallet?.blades).items;
 const holder=serial=>agents.findIndex(a=>['primary','secondary'].some(key=>assignments?.[a.name]?.[key]===serial));
 const wornBy=serial=>{for(const a of agents)for(const key of ['primary','secondary'])if(assignments?.[a.name]?.[key]===serial)return a.loadout.slots?.[key]?.accessory??null;return null;};
 const weapons=[...units.values()].map(unit=>({serial:unit.serial,unit,name:weaponName(unit),state:weaponState(unit),seat:holder(unit.serial),fitted:wornBy(unit.serial)}));
 return {weapons,blades:blades.map(b=>({id:b.id,kind:b.kind,name:bladeDefinition(b.kind).name,state:bladeStats(b.kind),seat:b.seat??-1})),vests:vests.map(v=>({id:v.id,kind:v.kind,name:armorGear(v.kind).name,state:v.condition+' %',seat:v.seat??-1})),
  belts:agents.map((a,seat)=>({seat,name:names[seat],
   primary:weapons.find(w=>w.serial===assignments?.[a.name]?.primary)??null,secondary:weapons.find(w=>w.serial===assignments?.[a.name]?.secondary)??null,
   vest:vests.find(v=>v.seat===seat)?.id??null,blade:blades.find(b=>b.seat===seat)?.id??null,supplies:[['medkit','Botiquín',a.loadout.medkits??0],['smoke','Humo',a.smokes??0],['lure','Señuelo',a.lures??0]]}))};
}
const node=(tag,cls='',text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=='')n.textContent=text;return n;};
export function weaponPicture(weapon){
 const {unit}=weapon,sprite=node('span','kit-weapon depot-rack-sprite');sprite.setAttribute('aria-hidden','true');
 mountRackDisplayArt(sprite,rackVisualIdentity(unit.model),ownedAppearanceSeed(unit),unit.serviceRecord?.uses??0,gunLook(unit),undefined,weapon.fitted??null);return sprite;
}
const picture=src=>{const image=node('img');image.alt='';image.src=src;image.decoding='async';image.onerror=()=>image.remove();return image;};
const supplyPicture=id=>assetUrl((import.meta.env?.BASE_URL||'/')+'art/gear/'+id+'.webp');
export function renderKitBelts(host,{wallet=null,belts,weapons,vests,blades=[],names,open,give,wear,draw}){
 const stamp=JSON.stringify([belts,weapons.map(w=>[w.serial,w.state,w.seat,w.fitted]),vests,blades,names,open]);if(host.dataset.stamp===stamp)return;host.dataset.stamp=stamp;
 const focused=host.contains(document.activeElement)?document.activeElement.closest('[data-pocket]')?.dataset.pocket:null;
 const tray=node('div','kit-tray'),status=node('p','kit-status');tray.setAttribute('popover','auto');tray.setAttribute('role','dialog');status.setAttribute('role','status');
 // Guns are chosen with their figures in sight, against the one in hand.
 const compare=(cards,held)=>{
  const side=node('div','kit-tray-facts'),glance=createWeaponGlance(side,document);
  const look=c=>{const w=weapons.find(w=>String(w.serial)===c.dataset.giveSerial);if(w)glance.show(c,w.name,w.unit,held?.unit??null,wallet);};
  for(const c of cards)for(const e of ['mouseenter','focus'])c.addEventListener(e,()=>look(c));
  return {side,start:()=>{if(cards[0])look(cards[0]);}};
 };
 const showTray=(pocket,title,cards,held)=>{
  const row=node('div','kit-tray-row'),facts=held===undefined?null:compare(cards,held);row.append(...cards);tray.setAttribute('aria-label',title);tray.dataset.facts=String(!!facts);tray.replaceChildren(node('strong','',title),row,...(facts?[facts.side]:[]));tray.showPopover?.();facts?.start();
  const at=pocket.getBoundingClientRect(),size=tray.getBoundingClientRect();
  tray.style.left=Math.max(8,Math.min(innerWidth-size.width-8,at.left))+'px';tray.style.top=(at.bottom+8+size.height>innerHeight?Math.max(8,at.top-size.height-8):at.bottom+8)+'px';
  (row.querySelector('[aria-pressed=true]')??row.querySelector('button'))?.focus({preventScroll:true});
 };
 const card=(art,item,seat,run)=>{
  const button=node('button','kit-choice');button.type='button';button.setAttribute('aria-pressed',String(item.seat===seat));
  button.append(art,node('span','kit-choice-name',item.name),node('small','',item.state+(item.seat<0||item.seat===undefined?'':' · '+(item.seat===seat?'La lleva':names[item.seat]))));
  button.onclick=()=>{tray.hidePopover?.();const reply=run();if(reply)status.textContent=reply;};return button;
 };
 const weaponCards=seat=>[...weapons].sort((a,b)=>(b.seat===seat)-(a.seat===seat)||(a.seat>=0)-(b.seat>=0)).map(w=>{const c=card(weaponPicture(w),w,seat,()=>w.seat===seat?'':give(w.serial,seat));c.dataset.giveSerial=String(w.serial);return c;});
 const vestCards=seat=>vests.map(v=>{const c=card(picture(armorPicture(v.kind)),{...v,state:v.state},seat,()=>wear(v.seat===seat?null:v.id,seat));c.dataset.wearVest=String(v.id);return c;});
 const bladeCards=seat=>blades.map(b=>{const c=card(picture(armorPicture(b.kind)),b,seat,()=>draw(b.seat===seat?null:b.id,seat));c.dataset.drawBlade=String(b.id);return c;});
 const pocket=(belt,id,label,art,detail,choose)=>{
  const cell=node(choose?'button':'span','kit-pocket');cell.dataset.pocket=belt.seat+':'+id;cell.dataset.kind=id;cell.dataset.empty=String(!art);
  cell.append(art??node('i','kit-empty',choose?'+':''),node('span','kit-pocket-label',label));if(detail)cell.append(node('b','',detail));
  cell.setAttribute('aria-label',belt.name+' · '+label+(detail?' · '+detail:art?'':' · vacío'));
  if(choose){cell.type='button';cell.disabled=!open;cell.setAttribute('aria-haspopup','dialog');cell.onclick=()=>showTray(cell,({vest:'Chaleco',blade:'Arma blanca'}[id]??'Arma')+' para '+belt.name,choose(belt.seat),choose===weaponCards?belt[id]:undefined);}else cell.setAttribute('role','img');
  return cell;
 };
 host.replaceChildren(...belts.map(belt=>{
  const row=node('div','kit-belt');row.setAttribute('role','group');row.setAttribute('aria-label','Equipo de '+belt.name);
  const vest=vests.find(v=>v.id===belt.vest),blade=blades.find(b=>b.id===belt.blade);
  row.append(pocket(belt,'primary',belt.primary?belt.primary.name:'Arma',belt.primary&&weaponPicture(belt.primary),belt.primary?.state,weaponCards),
   pocket(belt,'secondary',belt.secondary?belt.secondary.name:'Segunda arma',belt.secondary&&weaponPicture(belt.secondary),belt.secondary?.state,weapons.length>1?weaponCards:null),
   pocket(belt,'blade',blade?blade.name:'Navaja',blade&&picture(armorPicture(blade.kind)),'',blades.length?bladeCards:null),
   pocket(belt,'vest',vest?vest.name:'Chaleco',vest&&picture(armorPicture(vest.kind)),vest?.state,vests.length?vestCards:null),
   ...belt.supplies.map(([id,label,count])=>pocket(belt,id,label,count?picture(supplyPicture(id)):null,count?'×'+count:'',null)));
  return row;
 }),status,tray);
 if(focused)host.querySelector('[data-pocket="'+focused+'"]')?.focus({preventScroll:true});
}
