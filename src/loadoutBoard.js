import {GLOVES_PICTURE} from './gloves.js';
import {MASK_PICTURE} from './balaclava.js';
import {assetUrl} from './assetUrl.js';
import {weaponDefinition} from './loadout.js';
import {isWeaponIdentified} from './weaponInstances.js';
import {ACCESSORIES,accessoryPlace,partAt} from './accessoryCatalog.js';
import {normalizeEquipmentUnits,equipmentAvailability} from './equipmentUnits.js';
import {damageFigure} from './weaponConditionEffects.js';
import {armorPicture} from './armorPicker.js';
import {kitBelts,weaponPicture} from './kitBelt.js';
import {BELT_LOOPS,magazineKind,planMagazines} from './magazines.js';
import {createWeaponGlance} from './weaponGlance.js';
import {placesOf} from './weaponFittings.js';
import {partPicture} from './fittedArt.js';
import {pageCounter} from './counterPages.js';
// Dressing an operative by hand: pick something up from the warehouse shelf,
// then point at where it goes. What does not fit there never lights up.
const pistol=model=>weaponDefinition(model)?.category==='pistols';
// The pockets that would take what is in hand. `carried` is what this person
// has on: {primary,secondary} models and whether each could take the part.
export function pocketsFor(item,carried){
 if(!item)return [];
 if(item.type==='vest')return ['vest'];
 if(item.type==='blade')return ['blade'];
 if(item.type==='supply')return ['supply-'+item.id];
 if(item.type==='magazine')return ['primary','secondary'].filter(key=>carried[key]===item.id);
 if(item.type==='accessory')return ['primary','secondary'].filter(key=>carried[key]&&carried.takes?.(key,item.id)).map(key=>key+'-'+accessoryPlace(item.id));
 // One handgun each: at the hip beside a long gun, or in front on its own.
 return pistol(item.model)&&carried.primary&&!pistol(carried.primary)?['primary','secondary']:['primary'];
}
const gearPicture=id=>id==='mask'?MASK_PICTURE:id==='gloves'?GLOVES_PICTURE:assetUrl((import.meta.env?.BASE_URL||'/')+'art/gear/'+(id==='jammer'?'phone':id)+'.webp');
export const magazinePicture=id=>assetUrl((import.meta.env?.BASE_URL||'/')+'art/gear/mag-'+magazineKind(id)+'.webp');
const TABS=[['all','Todo'],['weapon','Armas'],['vest','Protección'],['magazine','Cargadores'],['accessory','Accesorios'],['kit','Material']];
export function createLoadoutBoard({host,getSim,getIndex,getNames,getWallet,getChoices,getAssignments,figure,turnTo,give,stow,wear,partPlan,mount,spare,draw,supply,cupboard,doc=globalThis.document}){
 const node=(tag,cls='',text='')=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!=='')n.textContent=text;return n;};
 const root=node('div','pack-board'),shelf=node('section','pack-shelf'),person=node('section','pack-person'),tabs=node('div','pack-tabs'),nav=node('nav','broker-pages pack-pages'),goods=node('div','pack-goods'),back=node('button','pack-back','Dejar en el almacén'),status=node('p','pack-status');
 root.id='loadout-board';shelf.setAttribute('aria-label','Almacén');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Qué se ve');nav.setAttribute('aria-label','Páginas del almacén');status.setAttribute('role','status');back.type='button';back.hidden=true;
 shelf.append(tabs,nav,goods,back);root.append(shelf,person,status);host.prepend(root);
 let tab='all',held=null,stamp='',carried={},pages={};
 const glance=createWeaponGlance(root,doc);
 const say=text=>{status.textContent=text??'';};
 const keyOf=item=>item?item.type+':'+item.id:'';
 function mark(){
  const fits=pocketsFor(held,carried);root.dataset.holding=String(!!held);
  for(const n of root.querySelectorAll('[data-item]'))n.setAttribute('aria-pressed',String(n.dataset.item===keyOf(held)));
  for(const n of person.querySelectorAll('[data-slot]')){n.dataset.fits=String(fits.includes(n.dataset.slot));n.setAttribute('aria-disabled',String(!!held&&!fits.includes(n.dataset.slot)));}
  back.hidden=!held?.from;
 }
 function hold(item){held=held&&item&&keyOf(held)===keyOf(item)?null:item;say('');mark();}
 function finish(reply){held=null;stamp='';refresh();say(reply);}
 function drop(slot){
  if(!held)return false;const item=held,seat=getIndex();
  if(!pocketsFor(item,carried).includes(slot)){say('Eso no va ahí.');return false;}
  if(item.from===slot){hold(null);held=null;mark();return true;}
  finish(item.type==='weapon'?give(item.id,seat,slot):item.type==='vest'?wear(item.id,seat):item.type==='blade'?draw(item.id,seat):item.type==='supply'?supply(seat,item.id,1):item.type==='magazine'?spare(seat,slot,1):mount(carried.serials[slot.split('-')[0]],item.id));return true;
 }
 function putBack(){
  if(!held?.from)return;const item=held,seat=getIndex();
  finish(item.type==='weapon'?stow(seat,item.from):item.type==='vest'?wear(null,seat):item.type==='blade'?draw(null,seat):item.type==='supply'?supply(seat,item.id,-1):mount(carried.serials[item.from.split('-')[0]],item.id,true));
 }
 // Dragging says the same as two clicks. Nothing is redrawn meanwhile: the
 // browser drops a drag whose element disappears.
 const draggable=(n,item)=>{n.draggable=true;n.ondragstart=e=>{held=item;say('');e.dataTransfer?.setData('text/plain',keyOf(item));mark();};n.ondragend=()=>{if(held===item){held=null;mark();}};};
 const target=(n,accepts,run)=>{n.ondragover=e=>{if(accepts())e.preventDefault();};n.ondrop=e=>{e.preventDefault();if(accepts())run();};};
 back.onclick=putBack;target(shelf,()=>!!held?.from,putBack);
 root.addEventListener('keydown',e=>{if(e.key==='Escape'&&held){e.preventDefault();e.stopPropagation();held=null;mark();}});
 const image=(src,cls='')=>{const n=node('img',cls);n.alt='';n.decoding='async';n.src=src;n.onerror=()=>n.remove();return n;};
 const partArt=id=>image(partPicture(id==='extended-mag'?'magazine':id));
 function facts(weapon){
  const line=node('span','pack-facts'),model=weaponDefinition(weapon.unit.model);
  if(!isWeaponIdentified(weapon.unit)){line.textContent='Sin analizar';return line;}
  const hurt=node('b');hurt.append(damageFigure(model.damage,weapon.unit.condition,doc,weapon.unit.model));line.append('Daño ',hurt,' · '+weapon.state);return line;
 }
 function good(item,art,name,detail,owner){
  const n=node('button','pack-good');n.type='button';n.dataset.item=keyOf(item);n.dataset.kind=item.type;if(item.model)n.dataset.itemModel=item.model;n.dataset.taken=String(!!owner);
  n.append(art,node('strong','',name),detail);if(owner)n.append(node('em','pack-owner',owner));
  n.onclick=()=>hold(item);n.ondblclick=()=>{held=item;const fits=pocketsFor(item,carried);if(fits.length)drop(item.type==='weapon'&&fits.includes('secondary')&&item.from!=='secondary'?'secondary':fits[0]);};draggable(n,item);return n;
 }
 function slot(id,label,art,name,detail,item){
  const n=node('button','pack-slot');n.type='button';n.dataset.slot=id;n.dataset.empty=String(!item);n.append(node('small','pack-slot-label',label));
  if(item){n.append(art,node('strong','',name));if(detail)n.append(detail);draggable(n,item);n.dataset.item=keyOf(item);if(item.model)n.dataset.itemModel=item.model;}
  n.setAttribute('aria-label',label+' · '+(item?name:'vacío'));
  n.onclick=()=>{if(held)drop(id);else if(item)hold(item);else if(/muzzle|sight|magazine|blade|supply/.test(id)){tab=/blade|supply/.test(id)?'kit':'accessory';pages={};stamp='';refresh();}};target(n,()=>pocketsFor(held,carried).includes(id),()=>drop(id));return n;
 }
 function refresh(){
  const sim=getSim(),seat=getIndex(),agent=sim.state.agents[seat],wallet=getWallet(),assignments=getAssignments(wallet);if(!agent||!assignments)return;
  const names=getNames(),choices=getChoices(),{belts,weapons,vests,blades}=kitBelts(sim.state.agents,wallet,assignments,names),belt=belts[seat],units=normalizeEquipmentUnits(wallet,choices),open=sim.canConfigureArmory();
  const parts=ACCESSORIES.filter(a=>units.accessories[a.id]>0).map(a=>({...a,free:equipmentAvailability(units,choices,'accessories',a.id).available}));
  const mags=planMagazines(sim.state.agents,wallet,assignments),loaded=mags.plan[agent.name]??{},loose=Object.entries(mags.free);
  const stores=cupboard(seat);
  const fitted=key=>belt[key]?agent.loadout.slots[key].accessory??null:null;
  const next=JSON.stringify([seat,names,belt,weapons.map(w=>[w.serial,w.state,w.seat,w.fitted]),vests,parts.map(p=>[p.id,p.free]),fitted('primary'),fitted('secondary'),mags,tab,open,blades,stores]);
  if(next===stamp)return;stamp=next;glance.hide();const focus=root.contains(doc.activeElement)?doc.activeElement.dataset.slot??doc.activeElement.dataset.item??null:null;
  carried={primary:belt.primary?.unit.model??null,secondary:belt.secondary?.unit.model??null,serials:{primary:belt.primary?.serial,secondary:belt.secondary?.serial},takes:(key,id)=>partPlan(carried.serials[key],id).ok};
  if(held&&!weapons.some(w=>keyOf({type:'weapon',id:w.serial})===keyOf(held))&&!vests.some(v=>keyOf({type:'vest',id:v.id})===keyOf(held))&&!parts.some(p=>keyOf({type:'accessory',id:p.id})===keyOf(held))&&!loose.some(([id])=>keyOf({type:'magazine',id})===keyOf(held))&&!blades.some(b=>keyOf({type:'blade',id:b.id})===keyOf(held))&&!stores.some(s=>keyOf({type:'supply',id:s.id})===keyOf(held)))held=null;
  // The shelf holds what this person could take; what they wear is on them.
  const cards=[];
  if(tab==='all'||tab==='weapon')for(const w of [...weapons].filter(w=>w.seat!==seat).sort((a,b)=>(a.seat>=0)-(b.seat>=0)||(b.unit.condition??0)-(a.unit.condition??0))){const n=good({type:'weapon',id:w.serial,model:w.unit.model},weaponPicture(w),w.name,facts(w),w.seat>=0?names[w.seat]:'');glance.watch(n,w.name,w.unit,()=>belt.primary?.unit,wallet);cards.push(n);}
  if(tab==='all'||tab==='vest')for(const v of vests.filter(v=>v.seat!==seat))cards.push(good({type:'vest',id:v.id},image(armorPicture(v.kind)),v.name,node('span','pack-facts',v.state),v.seat>=0?names[v.seat]:''));
  // Spares for the guns in hand come first.
  if(tab==='all'||tab==='magazine')for(const [id,n] of loose.sort(([a],[b])=>Object.values(carried).includes(b)-Object.values(carried).includes(a))){const w=weaponDefinition(id);cards.push(good({type:'magazine',id},image(magazinePicture(id)),w.name,node('span','pack-facts',w.caliber+' · ×'+n),''));}
  if(tab==='all'||tab==='accessory')for(const p of parts.filter(p=>p.free>0))cards.push(good({type:'accessory',id:p.id},partArt(p.id),p.name,node('span','pack-facts','×'+p.free),''));
  if(tab==='all'||tab==='kit'){
   for(const b of blades.filter(b=>b.seat!==seat))cards.push(good({type:'blade',id:b.id},image(armorPicture(b.kind)),b.name,node('span','pack-facts',b.state.split(' · ')[0]),b.seat>=0?names[b.seat]:''));
   for(const s of stores.filter(s=>s.left>0))cards.push(good({type:'supply',id:s.id},image(gearPicture(s.id)),s.name,node('span','pack-facts','×'+s.left),''));
  }
  goods.replaceChildren(...(cards.length?cards:[node('p','pack-none','Nada más en el almacén.')]));
  tabs.replaceChildren(...TABS.map(([id,label])=>{const b=node('button','',label);b.type='button';b.dataset.packTab=id;b.setAttribute('aria-pressed',String(id===tab));b.onclick=()=>{tab=id;pages={};stamp='';refresh();tabs.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});};return b;}));
  const who=node('div','pack-who');who.setAttribute('role','group');who.setAttribute('aria-label','A quién equipas');
  who.append(...names.map((name,i)=>{const b=node('button','',name);b.type='button';b.dataset.packSeat=String(i);b.setAttribute('aria-pressed',String(i===seat));b.onclick=()=>{if(i===getIndex())return;turnTo(i);stamp='';refresh();person.querySelector('[data-pack-seat="'+i+'"]')?.focus({preventScroll:true});};return b;}));
  const body=node('div','pack-figure');body.setAttribute('aria-hidden','true');body.style.backgroundImage='url("'+figure(agent)+'")';
  const gun=(key,label)=>{const w=belt[key],n=slot(key,label,w&&weaponPicture(w),w?.name,w&&facts(w),w&&{type:'weapon',id:w.serial,model:w.unit.model,from:key});if(w)glance.watch(n,w.name,w.unit,()=>null,wallet);return n;};
  // Muzzle, sight and magazine under each gun, empty ones as a faint outline.
  const NAMES={muzzle:'Cañón',sight:'Mira',magazine:'Cargador'},GHOST={muzzle:'suppressor',sight:'optic',magazine:'extended-mag'};
  const parts3=key=>{const row=node('div','pack-parts');row.dataset.parts=key;row.hidden=!belt[key];if(!belt[key])return row;
   row.append(...placesOf(belt[key].unit.model,fitted(key)).map(place=>{const a=ACCESSORIES.find(x=>x.id===partAt(fitted(key),place)),id=key+'-'+place,n=slot(id,NAMES[place],a&&partArt(a.id),a?.name,null,a&&{type:'accessory',id:a.id,from:id});n.classList.add('pack-part');n.title=a?.name??NAMES[place];if(!a)n.append(partArt(GHOST[place]));return n;}));return row;};
  // Loops on the belt: a full one gives its magazine back, an empty one takes the next.
  const loops=key=>{
   const entry=loaded[key];if(!belt[key]||!entry)return null;
   const strip=node('div','pack-loops'),spareLeft=mags.free[entry.model]>0;strip.dataset.loops=key;strip.setAttribute('role','group');strip.setAttribute('aria-label','Cargadores de repuesto · '+entry.carried);
   for(let n=0;n<BELT_LOOPS;n++){
    const full=n<entry.carried,b=node('button','pack-loop');b.type='button';b.dataset.full=String(full);b.dataset.loop=key+':'+n;b.disabled=!open||!full&&!spareLeft;
    b.title=full?'Dejar este cargador en el almacén':spareLeft?'Llevar otro cargador':'No quedan cargadores de este modelo';b.setAttribute('aria-label',b.title);if(full)b.append(image(magazinePicture(entry.model)));
    b.onclick=()=>{finish(spare(seat,key,full?-1:1));person.querySelector('[data-loop="'+key+':'+n+'"]')?.focus({preventScroll:true});};strip.append(b);
   }
   target(strip,()=>pocketsFor(held,carried).includes(key),()=>drop(key));return strip;
  };
  const vest=vests.find(v=>v.id===belt.vest),supplies=node('div','pack-supplies');
  const blade=blades.find(b=>b.id===belt.blade);
  // Small things along the belt. Each one is picked up, dropped and put back like a gun.
  supplies.append(slot('blade','Cuchillo',blade&&image(armorPicture(blade.kind)),blade?.name,null,blade&&{type:'blade',id:blade.id,from:'blade'}),
   ...stores.map(s=>{const n=slot('supply-'+s.id,s.name,s.held?image(gearPicture(s.id)):null,s.held?s.name:undefined,s.held?node('b','pack-count','×'+s.held):null,s.held?{type:'supply',id:s.id,from:'supply-'+s.id}:undefined);n.title=s.note??s.name+' ×'+s.held;return n;}));
  const strips=['primary','secondary'].map(loops).filter(Boolean);
  person.replaceChildren(who,body,...strips,gun('primary','Arma principal'),parts3('primary'),gun('secondary','Al cinto'),parts3('secondary'),slot('vest','Protección',vest&&image(armorPicture(vest.kind)),vest?.name,vest&&node('span','pack-facts',vest.state),vest&&{type:'vest',id:vest.id,from:'vest'}),supplies);
  person.setAttribute('aria-label','Lo que lleva '+names[seat]);
  for(const b of root.querySelectorAll('.pack-good,.pack-slot'))b.disabled=!open;
  mark();fit();if(focus)[...root.querySelectorAll('[data-slot],[data-item]')].find(n=>n.dataset.slot===focus||n.dataset.item===focus)?.focus({preventScroll:true});
 }
 const fit=()=>{if(root.checkVisibility?.())pageCounter(goods,nav,pages,doc);};
 if(typeof ResizeObserver==='function')new ResizeObserver(fit).observe(goods);
 return {refresh,clear(){held=null;stamp='';say('');}};
}
