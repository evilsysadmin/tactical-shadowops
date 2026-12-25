import {ammoQuality} from './ammunitionCatalog.js';
import {weaponDefinition} from './loadout.js';
import {BEST_FIRST} from './ammoJam.js';
import {rackVisualIdentity,mountRackDisplayArt} from './rackWeaponArt.js';
import {planLoads,freeForLoad,pushRound,popRound,clearMagazine,fillMagazine,changeReserve,loadRounds,magazineOf,wholeMagazineCount} from './magazinePlan.js';
// The weapon on its felt, so each tray reads at a glance.
function trayPicture(doc,id){
 const identity=rackVisualIdentity(id),stage=node(doc,'span','magazine-stage'),sprite=node(doc,'span','depot-rack-sprite');
 stage.setAttribute('aria-hidden','true');sprite.dataset.family=identity.family;sprite.dataset.artState='family-fallback';
 mountRackDisplayArt(sprite,identity,null,0);stage.append(sprite);return stage;
}
// Briefing: load each weapon round by round, as in Black Protocol. The
// magazine reads left to right in firing order; each quality button presses
// one more round on top.
const SHORT=Object.fromEntries(BEST_FIRST.map(q=>[q,ammoQuality(q).short]));
const node=(doc,tag,className,text)=>{const n=doc.createElement(tag);if(className)n.className=className;if(text!==undefined)n.textContent=text;return n;};
function button(doc,label,onClick,disabled,extra={}){
 const b=node(doc,'button','',label);b.type='button';b.disabled=disabled;b.onclick=onClick;
 for(const [k,v] of Object.entries(extra))b.dataset[k]=v;
 return b;
}
export function renderMagazineLoaders(host,{needs,stock,chosen,patterns=[],names,enabled,onChange,onForget=()=>{}}){
 const doc=host.ownerDocument,{loads}=planLoads(stock,needs,chosen,patterns);
 const stamp=JSON.stringify([needs,loads,stock,enabled,patterns.map(Boolean)]);
 if(host.dataset.stamp===stamp)return;
 const focused=host.contains(doc.activeElement)?doc.activeElement.dataset.loaderAction:null;
 host.dataset.stamp=stamp;host.replaceChildren();
 host.hidden=!needs.length;
 const agents=[...new Set(needs.map(n=>n.index))];
 for(const index of agents){
  const panel=node(doc,'section','magazine-loader');panel.dataset.loaderAgent=String(index);
  panel.setAttribute('aria-label','Munición de '+(names[index]??'operativo'));
  panel.append(node(doc,'h4','',(names[index]??'Operativo')+' · munición'));
  needs.forEach((need,i)=>{
   if(need.index!==index)return;
   const load=loads[i],free=freeForLoad(stock,needs,loads,i),id=i+':';
   const change=next=>onChange(i,next,loads);
   const weapon=node(doc,'div','magazine-weapon');weapon.dataset.loaderWeapon=need.key;
   const title=node(doc,'p','magazine-title');
   title.append(node(doc,'strong','',weaponDefinition(need.weapon)?.name??need.weapon),' · '+need.caliber);
   // A remembered preference: say so, and let the player go back to the best rounds.
   if(patterns[i]){
    const tag=node(doc,'span','magazine-remembered','Carga recordada');tag.title='Se repite la última carga que elegiste para esta arma; si falta algún tipo, se completa con lo mejor que haya.';
    const forget=button(doc,'Olvidar',()=>onForget(i),!enabled,{loaderAction:id+'forget'});forget.title='Volver a cargar lo mejor disponible';
    title.append(' ',tag,' ',forget);
   }
   const pips=node(doc,'ol','magazine-pips');pips.setAttribute('aria-label','Cargador: '+load.magazine.length+' de '+need.magazine+(load.magazine.length?' · siguiente: '+SHORT[load.magazine[0]]:''));
   for(let k=0;k<need.magazine;k++){
    const pip=node(doc,'li','magazine-pip');const q=load.magazine[k];
    if(q){pip.dataset.quality=q;pip.title=(k===0?'Siguiente · ':'')+ammoQuality(q).name;}else pip.dataset.quality='empty';
    pips.append(pip);
   }
   // One press loads the whole magazine with one kind of round, if there are enough.
   const whole=node(doc,'div','magazine-whole');whole.append(node(doc,'span','magazine-whole-label','Cargador entero'));
   for(const q of BEST_FIRST){
    const have=wholeMagazineCount(load,q,free);if(!have)continue;
    const done=load.magazine.length===Math.min(need.magazine,have)&&load.magazine.every(x=>x===q);
    const b=button(doc,SHORT[q]+(have<need.magazine?' · '+have+'/'+need.magazine:''),()=>change(magazineOf(load,q,free,need)),!enabled||done,{loaderAction:id+'whole-'+q,quality:q});
    b.title='Cargador entero de '+ammoQuality(q).name.toLowerCase()+(have<need.magazine?' (solo hay '+have+')':'')+'. '+ammoQuality(q).note;
    if(done)b.setAttribute('aria-pressed','true');
    whole.append(b);
   }
   const press=node(doc,'div','magazine-actions');
   for(const q of BEST_FIRST){
    if(!free[q]&&!load.magazine.includes(q)&&!load.reserve[q])continue;
    const push=button(doc,'+ '+SHORT[q]+' · '+free[q],()=>change(pushRound(load,q)),!enabled||!free[q]||load.magazine.length>=need.magazine,{loaderAction:id+'push-'+q,quality:q});
    push.title=ammoQuality(q).name+': '+ammoQuality(q).note;press.append(push);
   }
   press.append(button(doc,'Quitar',()=>change(popRound(load)),!enabled||!load.magazine.length,{loaderAction:id+'pop'}),
    button(doc,'Vaciar',()=>change(clearMagazine(load)),!enabled||!load.magazine.length,{loaderAction:id+'clear'}),
    button(doc,'Llenar',()=>change(fillMagazine(load,free,need)),!enabled||load.magazine.length>=need.magazine||!BEST_FIRST.some(q=>free[q]>0),{loaderAction:id+'fill'}));
   const reserve=node(doc,'div','magazine-reserve');
   const total=BEST_FIRST.reduce((n,q)=>n+(load.reserve[q]??0),0);
   reserve.append(node(doc,'span','magazine-reserve-label','Reserva '+total+'/'+need.reserve));
   for(const q of BEST_FIRST){
    if(!free[q]&&!load.reserve[q])continue;
    const group=node(doc,'span','magazine-reserve-grade');group.dataset.quality=q;
    group.append(button(doc,'−',()=>change(changeReserve(load,q,-1,free,need)),!enabled||!load.reserve[q],{loaderAction:id+'less-'+q}),
     node(doc,'b','',SHORT[q]+' '+(load.reserve[q]??0)),
     button(doc,'+',()=>change(changeReserve(load,q,1,free,need)),!enabled||!free[q]||total>=need.reserve,{loaderAction:id+'more-'+q}));
    group.firstChild.setAttribute('aria-label','Una menos de '+SHORT[q]+' en la reserva');
    group.lastChild.setAttribute('aria-label','Una más de '+SHORT[q]+' en la reserva');
    reserve.append(group);
   }
   if(!loadRounds(load))weapon.dataset.empty='true';
   weapon.append(trayPicture(doc,need.weapon),title,pips,whole,press,reserve);
   panel.append(weapon);
  });
  host.append(panel);
 }
 // Keep keyboard focus on the same control across redraws, or the panel.
 if(focused){const again=[...host.querySelectorAll('[data-loader-action]')].find(b=>b.dataset.loaderAction===focused);(again&&!again.disabled?again:host.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});}
}
