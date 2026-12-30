import {ammoQuality} from './ammunitionCatalog.js';
import {weaponDefinition} from './loadout.js';
import {BEST_FIRST} from './ammoJam.js';
import {CARTRIDGE_SIZE,caliberImage} from './caliberGuide.js';
import {rackVisualIdentity,mountRackDisplayArt} from './rackWeaponArt.js';
import {planLoads,freeForLoad,pushRound,popRound,fillMagazine,loadRounds,magazineOf} from './magazinePlan.js';
import {magazineKind,takesMagazines} from './magazines.js';
import {assetUrl} from './assetUrl.js';
const SHORT=Object.fromEntries(BEST_FIRST.map(q=>[q,ammoQuality(q).short]));
const loadKeyOf=need=>need.name+':'+need.key;
// The weapon on its felt, so each tray reads at a glance.
function trayPicture(doc,id){
 const identity=rackVisualIdentity(id),stage=node(doc,'span','magazine-stage'),sprite=node(doc,'span','depot-rack-sprite');
 stage.setAttribute('aria-hidden','true');sprite.dataset.family=identity.family;sprite.dataset.artState='family-fallback';
 mountRackDisplayArt(sprite,identity,null,0);stage.append(sprite);return stage;
}
// The operative's file shows the same cut-out as the rack, beside the kit line.
const kitRows=new WeakMap();
export function renderBriefingWeaponArt(anchor,slots){
 const ids=['primary','secondary'].map(key=>slots?.[key]?.weapon).filter(id=>weaponDefinition(id)),signature=ids.join('|'),previous=kitRows.get(anchor);
 if(previous?.signature===signature)return;
 previous?.row.remove();
 const doc=anchor.ownerDocument,row=node(doc,'span','briefing-weapon-art');
 for(const id of ids){const picture=trayPicture(doc,id);picture.title=weaponDefinition(id).name;row.append(picture);}
 anchor.after(row);kitRows.set(anchor,{signature,row});
}
// What this weapon goes in with, in words a new player understands.
export function loadStatus({magazine,capacity,reserve,free,caliber}){
 const left=free?free+(free===1?' bala más':' balas más')+' en el almacén':'no quedan más en el almacén';
 if(!magazine)return {tone:'empty',text:(reserve?'Cargador vacío: tendrá que recargar antes de disparar':'Sin balas: no podrá disparar')+' · '+(free?left:'no hay '+caliber+' en el almacén')};
 return {tone:magazine<capacity||!reserve?'low':'ready',text:(reserve?reserve+' de repuesto para recargar':'Nada de repuesto: no podrá recargar')+' · '+left};
}
// Briefing: every weapon's magazine lies open on the table. A round comes out
// when touched; an ammunition box fills whatever is chosen, the magazine in the
// gun or the spares, and its +1 adds a single round.
const node=(doc,tag,className,text)=>{const n=doc.createElement(tag);if(className)n.className=className;if(text!==undefined)n.textContent=text;return n;};
const base=()=>(import.meta.env?.BASE_URL||'/').replace(/\/$/,'');
const total=reserve=>BEST_FIRST.reduce((n,q)=>n+(reserve[q]??0),0);
// One round out, wherever it sits; the rest close the gap.
export const ejectRound=(load,k)=>({magazine:load.magazine.filter((_,i)=>i!==k),reserve:{...load.reserve}});
// One round in. A full magazine gives up the next round to fire.
export function addRound(load,q,free,need){
 if(!(free?.[q]>0)||!(need?.magazine>0))return load;
 return pushRound(load.magazine.length>=need.magazine?popRound(load):load,q);
}
// The spares take the same orders: one more round, or all they can of a kind.
export function addSpare(load,q,free,need){
 if(!(free?.[q]>0)||!(need?.reserve>0))return load;
 const reserve={...load.reserve};
 if(total(reserve)>=need.reserve){const out=[...BEST_FIRST].reverse().find(x=>x!==q&&reserve[x]>0);if(!out)return load;if(!--reserve[out])delete reserve[out];}
 reserve[q]=(reserve[q]??0)+1;return {magazine:[...load.magazine],reserve};
}
export function sparesOf(load,q,free,need){
 const n=Math.min(need.reserve,(load.reserve[q]??0)+(free?.[q]??0)),reserve={};let room=need.reserve-n;
 if(n)reserve[q]=n;for(const x of BEST_FIRST)if(x!==q&&room>0){const k=Math.min(room,load.reserve[x]??0);if(k){reserve[x]=k;room-=k;}}
 return {magazine:[...load.magazine],reserve};
}
// As big as the tray allows: a short magazine shows its rounds large.
export const roundRows=(capacity,shared=false)=>capacity>(shared?8:14)?2:1;
export const roundScale=([length,width],capacity,shared=false)=>{const rows=roundRows(capacity,shared);return Math.round(100*Math.max(.5,Math.min(1.7,(rows===2?25:46)/length,((shared?146:235)/Math.ceil(Math.max(1,capacity)/rows)-2.5)/width)))/100;};
const aims=new WeakMap();
export function renderMagazineLoaders(host,options){
 const {needs,stock,chosen,patterns=[],names,enabled,onChange,onForget=()=>{},fittings=null}=options;
 const doc=host.ownerDocument,{loads}=planLoads(stock,needs,chosen,patterns),aim=aims.get(host)??new Set();aims.set(host,aim);
 const worn=needs.map(n=>fittings?.(n.index,n.key)??null);
 const stamp=JSON.stringify([worn.map(w=>w?.stamp),needs,loads,stock,enabled,patterns.map(Boolean),[...aim]]);
 if(host.dataset.stamp===stamp)return;
 const focused=host.contains(doc.activeElement)?doc.activeElement.dataset.loaderAction:null;
 host.dataset.stamp=stamp;host.replaceChildren();host.hidden=!needs.length;
 const button=(cls,action,title,run,disabled=false)=>{const b=node(doc,'button',cls);b.type='button';b.dataset.loaderAction=action;b.title=title;b.setAttribute('aria-label',title);b.disabled=!enabled||disabled;b.onclick=run;return b;};
 const cartridge=caliber=>{const img=node(doc,'img');img.alt='';img.src=base()+caliberImage(caliber);img.onerror=()=>img.remove();return img;};
 for(const index of new Set(needs.map(n=>n.index))){
  const panel=node(doc,'section','ammo-tray');panel.dataset.loaderAgent=String(index);panel.setAttribute('aria-label','Munición de '+(names[index]??'operativo'));
  needs.forEach((need,i)=>{
   if(need.index!==index)return;
   const load=loads[i],free=freeForLoad(stock,needs,loads,i),id=i+':',change=next=>onChange(i,next,loads),toSpares=aim.has(loadKeyOf(need))&&need.reserve>0,spares=total(load.reserve);
   const weapon=node(doc,'div','magazine-weapon');weapon.dataset.loaderWeapon=need.key;weapon.dataset.aim=toSpares?'spares':'magazine';if(!loadRounds(load))weapon.dataset.empty='true';
   const title=node(doc,'p','ammo-title');title.append(node(doc,'strong','',weaponDefinition(need.weapon)?.name??need.weapon),node(doc,'span','',need.caliber));
   if(patterns[i]){const forget=button('ammo-forget',id+'forget','Volver a cargar las mejores',()=>onForget(i));forget.textContent='↺';title.append(forget);}
   const state=loadStatus({magazine:load.magazine.length,capacity:need.magazine,reserve:spares,free:total(free),caliber:need.caliber}),status=node(doc,'p','magazine-status',state.text);status.dataset.tone=state.tone;
   const warn=state.tone==='ready'?null:node(doc,'em','ammo-warn',!need.magazine?'Sin cargador':!load.magazine.length?'Sin balas':load.magazine.length<need.magazine?'A medias':'Sin repuesto');if(warn){warn.title=state.text;title.append(warn);}
   const line=node(doc,'div','ammo-line'),aimAt=spare=>{const key=loadKeyOf(need);if(spare)aim.add(key);else aim.delete(key);renderMagazineLoaders(host,options);};
   const body=node(doc,'div','mag-body'),pips=node(doc,'ol','magazine-pips'),size=Object.hasOwn(CARTRIDGE_SIZE,need.caliber)?CARTRIDGE_SIZE[need.caliber]:null;
   pips.setAttribute('aria-label','Cargador: '+load.magazine.length+' de '+need.magazine+(load.magazine.length?' · siguiente: '+SHORT[load.magazine[0]]:''));
   if(size){pips.dataset.cartridge='true';pips.style.setProperty('--length',size[0]);pips.style.setProperty('--width',size[1]);pips.style.setProperty('--per-row',Math.ceil(need.magazine/roundRows(need.magazine,needs.filter(n=>n.index===index).length>1)));pips.style.setProperty('--mm',roundScale(size,need.magazine,needs.filter(n=>n.index===index).length>1)+'px');}
   for(let k=0;k<need.magazine;k++){
    const q=load.magazine[k],pip=node(doc,'li','magazine-pip');pip.dataset.quality=q??'empty';
    const touch=q?button('mag-round',id+'eject-'+k,(k===0?'La siguiente en salir · ':'')+ammoQuality(q).name+' · clic para sacarla',()=>change(ejectRound(load,k))):button('mag-round',id+'fill-'+k,'Hueco · clic para llenar',()=>change(fillMagazine(load,free,need)),!total(free));
    if(q&&size)pip.append(cartridge(need.caliber));pip.append(touch);pips.append(pip);
   }
   body.append(pips);if(toSpares)body.onclick=e=>{if(e.target===body||e.target===pips)aimAt(false);};line.append(body);
   if(need.reserve>0){
    const kinds=BEST_FIRST.filter(q=>load.reserve[q]).map(q=>load.reserve[q]+' '+SHORT[q]).join(' · '),pick=button('mag-spares',id+'spares','De repuesto: '+(kinds||'nada')+' · clic para elegir sus balas',()=>aimAt(!toSpares));
    pick.setAttribute('aria-pressed',String(toSpares));const count=node(doc,'b','',spares+'/'+need.reserve);
    if(takesMagazines(need.weapon))for(let n=0;n<Math.min(4,Math.round(need.reserve/Math.max(1,need.magazine)));n++){const img=node(doc,'img');img.alt='';img.src=assetUrl((import.meta.env?.BASE_URL||'/')+'art/gear/mag-'+magazineKind(need.weapon)+'.webp');img.onerror=()=>img.remove();img.dataset.full=String(spares>n*need.magazine);pick.append(img);}
    else pick.append(cartridge(need.caliber));
    pick.append(count);line.append(pick);
   }
   const boxes=node(doc,'div','ammo-boxes');boxes.setAttribute('role','group');boxes.setAttribute('aria-label',toSpares?'Cajas para los cargadores de repuesto':'Cajas para el cargador');
   for(const q of BEST_FIRST){
    const own=toSpares?load.reserve[q]??0:load.magazine.filter(x=>x===q).length,room=toSpares?need.reserve:need.magazine;
    if(!free[q]&&!own)continue;
    const box=node(doc,'span','ammo-box'),note=ammoQuality(q),done=own>=room;box.dataset.quality=q;
    const all=button('ammo-box-all',id+(toSpares?'spares-':'whole-')+q,(toSpares?'Todo el repuesto':'Cargador entero')+' de '+note.name.toLowerCase()+' · '+note.note,()=>change(toSpares?sparesOf(load,q,free,need):magazineOf(load,q,free,need)),done||!room);
    all.dataset.quality=q;if(done)all.setAttribute('aria-pressed','true');all.append(cartridge(need.caliber),node(doc,'span','',SHORT[q]),node(doc,'b','',String(free[q])));
    const one=button('ammo-box-one',id+(toSpares?'more-':'push-')+q,'Meter una '+note.name.toLowerCase(),()=>change(toSpares?addSpare(load,q,free,need):addRound(load,q,free,need)),!free[q]||done);one.textContent='+1';
    box.append(all,one);boxes.append(box);
   }
   if(worn[i])weapon.append(worn[i].node());weapon.append(title,line,boxes,status);panel.append(weapon);
  });
  host.append(panel);
 }
 // Keep keyboard focus on the same control across redraws, or the panel.
 if(focused){const again=[...host.querySelectorAll('[data-loader-action]')].find(b=>b.dataset.loaderAction===focused);(again&&!again.disabled?again:host.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});}
}
