import {weaponConditionLabel} from './weaponInstances.js';
import {createWeaponSerialView} from './weaponSerialView.js';
import {SPECIAL_EDITION,specialOfferPlan,specialOfferAccessible} from './nexoSpecialEdition.js';
import {createCatalogWeaponArt} from './weaponArt.js';
import {ARMORY,FIRE_MODES,modeOf,armoryAssignmentReason,weaponDefinition,STARTER_WEAPON} from './loadout.js';
import {equipmentUnitTradePlan} from './equipmentUnitTrade.js';
import {createAccessoryAssignmentView} from './accessoryAssignmentView.js';
import {canAllocateEquipment,normalizeEquipmentUnits} from './equipmentUnits.js';
import {weaponReference} from './equipmentReferences.js';
import {marketInventory,marketWeaponStock,marketCreditShortfall} from './marketInventory.js';
import {resaleItems} from './resaleShelf.js';
import {shortfallLabel} from './marketOfferPresentation.js';
import {renderStockCounts} from './stockCountsView.js';
import {fixerGreeting,fixerTradeReply,currentFixerReaction,showFixerReaction} from './fixerDialogue.js';
import {marketPriceLabel} from './marketPriceLabel.js';
import {armoryKnowledge} from './armoryKnowledge.js';
import {armoryAmmo,armoryOrder} from './armoryAmmo.js';
import {rackVisualIdentity,mountRackDisplayArt} from './rackWeaponArt.js';
import {concealmentOf} from './concealment.js';
const metrics=[['damage','Daño',''],['range','Alcance óptimo',' cas.'],['handling','Manejo','/100'],['recoil','Retroceso',''],['concealment','Ocultabilidad','/100'],['capacity','Cargador',''],['initialReserve','Reserva','']];
const figure=(weapon,key)=>key==='concealment'?concealmentOf(weapon.id):weapon[key];
export function armoryComparison(weapon,reference){
 return metrics.map(([key,label,unit])=>({key,label,unit,value:figure(weapon,key),delta:reference?figure(weapon,key)-figure(reference,key):null,max:Math.max(...ARMORY.map(w=>figure(w,key)))}));
}
// Street iron: real cheap guns, decades old, documented like any other model.
const STREET_ERA=Object.freeze({'cobre-9':'años 80','torque-38':'años 70','rata-9':'años 60','star-bm':'años 70','beretta-81':'años 70','zabala-12':'años 70',tt33:'años 40','beretta-950':'años 50','baby-25':'años 30','sw-10':'años 60',detective:'años 50',cz52:'años 50','mustang-380':'años 80','bersa-380':'años 90','mark-2':'años 80',webley:'años 40',fn1910:'años 20','sw-36':'años 60','star-s':'años 50','astra-cub':'años 60','mab-d':'años 40','beretta-70':'años 60','zastava-70':'años 70','ballester':'años 40','llama-38':'años 70','taurus-82':'años 80'});
export function armoryIdentity(weapon){
 const ref=weaponReference(weapon?.id);
 if(ref&&Object.hasOwn(STREET_ERA,weapon.id))return {name:weapon.name,detail:['Hierro',ref.manufacturer,ref.kind,weapon.caliber,STREET_ERA[weapon.id]].join(' · ')};
 if(!ref)return {name:weapon?.name||'Sin modelo',detail:'Referencia documental pendiente'};
 return {name:weapon.name,detail:[ref.manufacturer,ref.model,ref.kind,weapon.caliber,ref.scope==='familia'?'Familia de modelos':'Modelo identificado'].filter(Boolean).join(' · ')};
}
function statRows(weapon,reference){
 const list=document.createElement('div');list.className='armory-metrics';list.setAttribute('aria-label','Estadísticas de juego, no especificaciones reales');
 for(const stat of armoryComparison(weapon,reference)){
  const row=document.createElement('div');row.className='armory-metric';row.dataset.metric=stat.key;
  const label=document.createElement('span');label.textContent=stat.label;
  const meter=document.createElement('meter');meter.min=0;meter.max=stat.max;meter.value=stat.value;meter.setAttribute('aria-label',stat.label);
  const value=document.createElement('span');value.className='armory-value';value.textContent=stat.value+stat.unit;
  const delta=document.createElement('span');delta.className='armory-delta';const gain=stat.key==='recoil'?-stat.delta:stat.delta;delta.dataset.direction=gain>0?'up':gain<0?'down':'same';delta.textContent=stat.delta===null||stat.delta===0?'—':(stat.delta>0?'+':'')+Number(stat.delta.toFixed(2));delta.title='Diferencia frente al arma asignada';
  row.append(label,meter,value,delta);list.append(row);
 }
 return list;
}

// Nexo uses the artwork as the inspection surface. No charts or extra shelf.
function attachNexoInspection(art,weapon){
 const toggle=document.createElement('button');toggle.type='button';toggle.className='nexo-stat-toggle';toggle.setAttribute('aria-label','Estadísticas de juego de '+weapon.name);
 const panel=document.createElement('dl');panel.className='nexo-stat-overlay';panel.id='nexo-stats-'+weapon.id;panel.setAttribute('aria-label','Estadísticas de juego');
 toggle.setAttribute('aria-controls',panel.id);
 for(const [key,label,unit] of metrics){
  const pair=document.createElement('div'),term=document.createElement('dt'),value=document.createElement('dd');
  term.textContent=label;value.textContent=figure(weapon,key)+unit;pair.append(term,value);panel.append(pair);
 }
 let hover=false,keyboard=false,pinned=false,dismissed=false;
 const update=()=>{const open=pinned||!dismissed&&(hover||keyboard);panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));};
 const dismiss=()=>{pinned=false;dismissed=true;update();};
 art.addEventListener('pointerenter',event=>{if(event.pointerType==='touch')return;hover=true;dismissed=false;update();});
 art.addEventListener('pointerleave',()=>{hover=false;if(!keyboard)dismissed=false;update();});
 toggle.addEventListener('focus',()=>{keyboard=toggle.matches(':focus-visible');dismissed=false;update();});
 toggle.addEventListener('blur',()=>{keyboard=false;pinned=false;update();});
 toggle.addEventListener('click',()=>{if(pinned){dismiss();return;}pinned=true;dismissed=false;update();});
 toggle.addEventListener('keydown',event=>{if(event.key!=='Escape'||panel.hidden)return;event.preventDefault();event.stopPropagation();dismiss();});
 art.append(toggle,panel);update();
}
// The rack cut-out on the bench felt. An unread marking stays unidentified.
function armoryPicture(id){
 const identity=rackVisualIdentity(id),stage=document.createElement('div'),sprite=document.createElement('span');
 stage.className='armory-stage';stage.setAttribute('aria-hidden','true');sprite.className='depot-rack-sprite';sprite.dataset.family=identity.family;sprite.dataset.artState='family-fallback';
 mountRackDisplayArt(sprite,identity,null,0);stage.append(sprite);return stage;
}
function armoryAmmoLine(weapon,stock,difficulty,masked){
 const line=document.createElement('p');line.className='armory-ammo';
 if(masked){line.dataset.state='unknown';line.textContent='Calibre por confirmar';return line;}
 const ammo=armoryAmmo(weapon,stock,difficulty),box=document.createElement('i'),count=document.createElement('b'),text=document.createElement('span'),note=document.createElement('small');
 line.dataset.state=ammo.state;box.setAttribute('aria-hidden','true');count.textContent=String(ammo.rounds);
 text.textContent=ammo.caliber+' en el almacén';note.textContent=ammo.note;text.append(note);line.append(box,count,text);return line;
}
export function createArmoryView({getSim,getIndex,onChange,getWallet,buy,sell,buySpecial,buyBack,getChoices,getSavedChoices=()=>({}),mode='equipment'}){
 const market=mode==='market',prefix=market?'market-':'armory-';
 const slot=document.getElementById('armory-slot'),list=document.getElementById(prefix+'list'),status=document.getElementById(prefix+'status');
 const category=document.getElementById(prefix+'category'),filter=market?document.getElementById('market-filter'):null,sort=market?document.getElementById('market-sort'):null,reset=market?null:document.getElementById('armory-reset');let signature='',notice='';
 const accessoryView=market?null:createAccessoryAssignmentView({anchor:status,getSim,getIndex,getWallet,getChoices,getKey:()=>slot.value,onChange:()=>{signature='';onChange();refresh();}});
 const serialView=market?null:createWeaponSerialView({anchor:status,getSim,getIndex,getWallet,getKey:()=>slot.value,onChange:()=>{signature='';onChange();refresh();}});
 const dialogue=market?document.querySelector('#fixer-market .fixer-terminal p'):null;
 function say(line){if(dialogue&&dialogue.textContent!==line)dialogue.textContent=line;}
 function canAssign(wallet,choices,name,key,id){
  const units=normalizeEquipmentUnits(wallet,choices);
  // Selecting a pistol already in this operative's secondary slot moves it to primary.
  const candidate=key==='primary'&&weaponDefinition(id)?.category==='pistols'&&choices?.[name]?.secondary===id?{...choices,[name]:{...choices[name],secondary:null}}:choices;
  return canAllocateEquipment(units,candidate,'weapons',id,name,key);
 }
 function tryEquip(index,key,id){
  const sim=getSim(),a=sim.state.agents[index];
  return !!a&&sim.canConfigureArmory()&&canAssign(getWallet(),getChoices(),a.name,key,id)&&sim.armoryEquip(index,key,id);
 }
 function refresh(){
  const sim=getSim(),index=market?null:getIndex(),a=market?null:sim.state.agents[index];if(!market&&!a)return;
  const allowed=sim.canConfigureArmory(),key=market?null:slot.value,equipped=market?null:a.loadout.slots[key].weapon,filterValue=market?filter.value:'owned';
  const wallet=getWallet(),choices=getChoices(),savedChoices=market?getSavedChoices():{};
  const fittedSlot=market?null:a.loadout.slots[key];
  const stamp=JSON.stringify([index,key,equipped,fittedSlot?.accessory??null,a?.loadout.slots.primary.weapon,allowed,category.value,filterValue,sort?.value,wallet.balance,wallet.ownedWeapons,wallet.equipmentUnits,wallet.vendorStock,wallet.weaponInstances,wallet.ammoStock,sim.state.difficulty,wallet.nexoReputation,wallet.nexoSpecialOffer,wallet.resale,choices,savedChoices,notice]);if(stamp===signature)return;signature=stamp;
  accessoryView?.refresh();
  serialView?.refresh();
  if(reset)reset.disabled=!allowed||a.loadout.slots.primary.weapon===STARTER_WEAPON.id||!canAssign(wallet,choices,a.name,'primary',STARTER_WEAPON.id);
  if(market){document.getElementById('fixer-funds').textContent=wallet.balance+' CR';say(currentFixerReaction(dialogue?.closest('dialog'))||fixerGreeting(wallet));}
  const reference=market||armoryKnowledge(wallet,equipped).uncertain?null:weaponDefinition(equipped);status.textContent=market?(notice?'Fondos: '+wallet.balance+' CR · '+notice:''):(allowed?'':'Operación iniciada: equipamiento en consulta.'+(reference?' Comparación con '+reference.name+'.':equipped?' Comparación no disponible: ejemplar pendiente de análisis.':' Ranura sin arma asignada.'));
  // A refresh may replace the focused transaction button. Preserve the same
  // action when possible, its enabled sibling otherwise, or the same card.
  // If filtering removes the card, move to the visible catalogue controls.
  const focused=market?document.activeElement:null;
  const previousTrade=focused&&list.contains(focused)&&(focused.dataset.buyUnit||focused.dataset.sellUnit)
   ?{id:focused.dataset.buyUnit??focused.dataset.sellUnit,kind:focused.dataset.buyUnit?'buy':'sell'}:null;
  const previousCard=focused&&list.contains(focused)?focused.closest('[data-market-weapon]')?.dataset.marketWeapon:null;
  const previousInspection=Boolean(previousCard&&focused.closest('.nexo-stat-toggle'));
  if(market){list.dataset.catalog='grid';delete list.dataset.showcase;}
  list.replaceChildren();
  const listed=marketInventory(wallet,category.value,filterValue,sort?.value),inventory=market?listed:armoryOrder(listed,wallet.ammoStock,equipped);
  const special=market&&buySpecial&&specialOfferAccessible(wallet)?specialOfferPlan(wallet,wallet.nexoSpecialOffer.edition.sourceRun):null;
  const specialVisible=special&&weaponDefinition(special.offer.model)?.category===category.value&&(filterValue==='all'||filterValue==='affordable'&&special.ok);
  // What the crew sold him waits here, dearer and as it was left.
  const returned=market&&buyBack&&filterValue!=='owned'?resaleItems(wallet,'nexo').filter(i=>weaponDefinition(i.model)?.category===category.value&&(filterValue==='all'||wallet.balance>=i.price)):[];
  if(!inventory.length&&!specialVisible&&!returned.length){
   const empty=document.createElement('p');empty.className='briefing-note';
   empty.textContent=filterValue==='owned'?(market?'No tienes nada de esto que vender.':'No tienes equipo de esta categoría.'):filterValue==='affordable'?'Con tus fondos no alcanza para nada de aquí.':'Hoy no hay nada de esto a la venta.';
   list.append(empty);
   if(market&&filterValue!=='all'&&marketInventory(wallet,category.value).length){
    const showAll=document.createElement('button');showAll.type='button';showAll.className='nexo-show-all';
    showAll.textContent='Ver lo que hay a la venta';
    showAll.onclick=()=>{
     filter.value='all';filter.dispatchEvent(new Event('change'));
     (list.querySelector('[data-market-weapon]')||document.querySelector('.nexo-filters-toggle'))?.focus();
    };
    list.append(showAll);
   }
  }
  for(const w of inventory){
   const card=document.createElement('article');card.className='armory-item';card.dataset.equipped=String(equipped===w.id);
   const knowledge=armoryKnowledge(wallet,w.id),masked=!market&&knowledge.unknownOnly;
   const identity=masked?{name:knowledge.label,detail:'Análisis técnico pendiente en NEXO'}:armoryIdentity(w),name=document.createElement('strong');name.textContent=identity.name;
   const identityLine=document.createElement('small');identityLine.className='armory-identity';identityLine.textContent=identity.detail;
   const statsLabel=document.createElement('small');statsLabel.textContent='Estadísticas de juego · de serie';
   const stats=market||masked?null:statRows(w,reference);
   const modes=document.createElement('small');modes.textContent=masked?'Modos sin analizar':w.modes.map(id=>FIRE_MODES[id].label+' ('+modeOf(w,id).ap+' AP)').join(' · ');
   const stock=marketWeaponStock(wallet,choices,w.id),owned=stock.owned>0,actions=document.createElement('div');actions.className='fixer-item-actions';
   const buyPlan=equipmentUnitTradePlan(wallet,'weapons',w.id,'buy'),salePlan=equipmentUnitTradePlan(wallet,'weapons',w.id,'sell',savedChoices,choices);
   if(market){card.dataset.marketWeapon=w.id;card.tabIndex=-1;card.setAttribute('aria-label',w.name);card.dataset.marketUnavailable=String(!buyPlan.ok&&!salePlan.ok&&buyPlan.reason!=='starter');card.dataset.buyBlocked=buyPlan.reason??'';}
   if(!market){
    const button=document.createElement('button');button.type='button';button.dataset.weapon=w.id;const reason=armoryAssignmentReason(a.loadout,key,w.id);const available=canAssign(wallet,choices,a.name,key,w.id);button.disabled=!allowed||!owned||!available||reason!==null;button.textContent=({equipped:'Asignada',slot:'Solo principal','one-pistol':'Una pistola por operativo'}[reason]||(!owned?'No adquirida':!available?'Sin unidades libres':'Asignar'));
    button.onclick=()=>{if(tryEquip(getIndex(),slot.value,w.id)){notice='';signature='';onChange();refresh();}};actions.append(button);
   }else{
   const tradeButton=(kind,plan,primary)=>{
    const trade=document.createElement('button');trade.type='button';
    if(primary)trade.dataset.trade=w.id;
    if(kind==='buy')trade.dataset.buyUnit=w.id;else trade.dataset.sellUnit=w.id;
    trade.disabled=!allowed||!plan.ok;
    trade.textContent=plan.reason==='starter'?'Equipo básico':kind==='buy'?(plan.reason==='reputation'?'Reservado':plan.reason==='sold-out'?'Agotado':marketCreditShortfall(plan)?shortfallLabel(marketCreditShortfall(plan)):'Comprar'):plan.reason==='rare-unit'?'Ejemplar reservado':plan.reason==='minimum-kit'?'Dotación mínima':plan.reason==='equipped'?'En uso · '+plan.refund+' CR':'Vender · '+plan.refund+' CR';
    trade.title=kind==='sell'&&plan.ok&&plan.serial?'Tasación del ejemplar #'+plan.serial:({reputation:'Nexo exige más confianza para este material',funds:'Fondos insuficientes','sold-out':'Agotado en el mercado',equipped:'No quedan unidades libres para vender',starter:'Dotación inicial no disponible para compra','minimum-kit':'Conserva al menos un arma por operativo'}[plan.reason]||'');
    trade.onclick=()=>{if(!getSim().canConfigureArmory())return;const result=kind==='sell'?sell(w.id,{serial:plan.serial,refund:plan.refund}):buy(w.id);showFixerReaction(dialogue?.closest('dialog'),fixerTradeReply(result,kind,w.name),result);notice=result.accepted?(kind==='sell'?'Venta registrada: +'+result.refund:'Compra registrada: −'+result.price)+' CR':({storage:'No se pudo guardar la operación',equipped:'No quedan unidades libres',funds:'Fondos insuficientes','not-owned':'Modelo no adquirido',stale:'La tasación ha cambiado; revisa el nuevo precio'}[result.reason]||'Operación no disponible');signature='';onChange();refresh();};actions.append(trade);
   };
   if(owned)tradeButton('sell',salePlan,true);
   if(filterValue!=='owned')tradeButton('buy',buyPlan,!owned);

   }
   const head=document.createElement('div');head.className='fixer-item-head';
   const kind=document.createElement('span');kind.className='fixer-item-kind';kind.textContent=w.category==='pistols'?'PST':'SMG';kind.setAttribute('aria-hidden','true');
   const title=document.createElement('div');title.append(name,identityLine);
   const ownership=document.createElement('small');ownership.className='fixer-item-ownership';ownership.textContent=(market?salePlan.reason==='equipped':equipped===w.id)?'ASIGNADA':owned?'EN PROPIEDAD':'';head.append(kind,title,ownership);
   const quick=document.createElement('div');quick.className='fixer-item-metrics';
   for(const [label,value] of [['Daño',w.damage],['Alcance óptimo',w.range+' cas.'],['Cargador',w.capacity]]){
    const metric=document.createElement('span'),caption=document.createElement('small'),number=document.createElement('b');caption.textContent=label;number.textContent=masked?'???':value;metric.append(caption,number);
    // Difference with the weapon now in the slot, where it helps to choose.
    if(!market&&!masked&&reference&&equipped!==w.id){const now={Daño:reference.damage,'Alcance óptimo':reference.range,Cargador:reference.capacity}[label],was={Daño:w.damage,'Alcance óptimo':w.range,Cargador:w.capacity}[label],delta=Number((was-now).toFixed(2));if(delta){const mark=document.createElement('em');mark.dataset.direction=delta>0?'up':'down';mark.textContent=(delta>0?'+':'−')+Math.abs(delta);metric.append(mark);}}
    quick.append(metric);
   }
   const details=!market&&!masked?document.createElement('details'):null;if(details){details.className='fixer-item-details';const summary=document.createElement('summary');summary.textContent='Comparar estadísticas';details.append(summary,statsLabel,stats,modes);}
   const stockLine=document.createElement('small');stockLine.className='briefing-note';stockLine.dataset.weaponStock=w.id;renderStockCounts(stockLine,[stock.owned+' en propiedad',stock.assigned+' asignadas',stock.available+' libres',...(stock.shortage?['Revisar asignación']:[])]);
   card.append(head);const art=market?createCatalogWeaponArt(w.id):armoryPicture(masked?knowledge.artId:w.id);if(art){
    if(market)attachNexoInspection(art,w);
    card.append(art);
   }if(market){if(filterValue!=='owned'){card.append(marketPriceLabel(w.id,buyPlan.price));const supply=document.createElement('small');supply.className='market-vendor-stock';supply.textContent=buyPlan.reason==='reputation'?'Acceso reservado':buyPlan.vendor?buyPlan.vendor+(buyPlan.vendor===1?' disponible':' disponibles')+(Number.isSafeInteger(buyPlan.condition)?' · '+weaponConditionLabel(buyPlan.condition)+' '+buyPlan.condition+' %':''):'Agotado';card.append(supply);}}if(market){card.append(...(owned?[stockLine]:[]),actions);}else{card.append(armoryAmmoLine(w,wallet.ammoStock,sim.state.difficulty,masked),quick,stockLine);if(details)card.append(details);card.append(actions);}list.append(card);
  }
  for(const entry of returned){
   const weapon=weaponDefinition(entry.model),card=document.createElement('article');card.className='armory-item';card.dataset.resale=String(entry.id);card.tabIndex=-1;card.setAttribute('aria-label',weapon.name+' · era vuestra');
   const head=document.createElement('div');head.className='fixer-item-head';const title=document.createElement('div'),name=document.createElement('strong'),line=document.createElement('small');
   name.textContent=weapon.name;line.className='armory-identity';line.textContent=armoryIdentity(weapon).detail;title.append(name,line);const mark=document.createElement('small');mark.className='fixer-item-ownership';mark.textContent='ERA VUESTRA';head.append(title,mark);card.append(head);
   const art=createCatalogWeaponArt(weapon.id);if(art)card.append(art);
   card.append(marketPriceLabel('resale-'+entry.id,entry.price));
   const state=document.createElement('small');state.className='market-vendor-stock';state.textContent=entry.identified===false?'Sin analizar':weaponConditionLabel(entry.condition);card.append(state);
   const actions=document.createElement('div');actions.className='fixer-item-actions';const button=document.createElement('button');button.type='button';button.dataset.buyBack=String(entry.id);
   const short=wallet.balance<entry.price;button.textContent=short?shortfallLabel(entry.price-wallet.balance):'Recuperar';button.disabled=!allowed||short;button.setAttribute('aria-label','Recuperar '+weapon.name+' por '+entry.price+' créditos');
   button.onclick=()=>{if(!getSim().canConfigureArmory())return;const result=buyBack(entry.id,entry.price);showFixerReaction(dialogue?.closest('dialog'),fixerTradeReply(result,'buy',weapon.name),result);notice=result.accepted?'Compra registrada: −'+result.price+' CR':'Operación no disponible';signature='';onChange();refresh();(list.querySelector('[data-market-weapon]')||document.querySelector('.nexo-filters-toggle'))?.focus({preventScroll:true});};
   actions.append(button);card.append(actions);list.append(card);
  }
  if(specialVisible){
   const offer=special.offer,weapon=weaponDefinition(offer.model),plan=special;
   const card=document.createElement('article');card.className='armory-item';card.dataset.specialOffer=String(offer.edition.sourceRun);card.tabIndex=-1;
   const head=document.createElement('div');head.className='fixer-item-head';const title=document.createElement('strong');title.textContent=weapon.name+' · '+SPECIAL_EDITION.name;head.append(title);card.append(head);
   const art=createCatalogWeaponArt(weapon.id);if(art)card.append(art);
   card.append(marketPriceLabel('special-'+offer.edition.sourceRun,plan.price));
   const note=document.createElement('small');note.className='nexo-special-note';note.textContent='Ejemplar excepcional · desgaste reducido (aprox. 15 %) · una unidad';card.append(note);
   const actions=document.createElement('div');actions.className='fixer-item-actions';
   const button=document.createElement('button');button.type='button';button.textContent='Adquirir ejemplar';button.disabled=!allowed||!plan.ok;button.dataset.buySpecial=String(offer.edition.sourceRun);
   button.onclick=()=>{if(!getSim().canConfigureArmory())return;const result=buySpecial(offer.edition.sourceRun);showFixerReaction(dialogue?.closest('dialog'),fixerTradeReply(result,'buy',weapon.name+' · '+SPECIAL_EDITION.name),result);notice=result.accepted?'Ejemplar #'+result.serial+' incorporado':'Operación no disponible';signature='';onChange();refresh();const next=list.querySelector('[data-market-weapon]')||document.querySelector('.nexo-filters-toggle');next?.focus({preventScroll:true});};
   actions.append(button);card.append(actions);list.prepend(card);
  }
  if(market&&(previousTrade||previousCard)){
   const cards=[...list.querySelectorAll('[data-market-weapon]')],card=cards.find(c=>c.dataset.marketWeapon===(previousTrade?.id??previousCard));
   const buttons=card?[...card.querySelectorAll('button:not(:disabled)')]:[];
   const same=previousTrade&&buttons.find(b=>b.dataset[previousTrade.kind==='buy'?'buyUnit':'sellUnit']===previousTrade.id);
   const sibling=previousTrade&&buttons.find(b=>b.dataset[previousTrade.kind==='buy'?'sellUnit':'buyUnit']===previousTrade.id);
   (same||sibling||(previousInspection?card?.querySelector('.nexo-stat-toggle'):null)||card||list.querySelector('.nexo-show-all')||cards[0]||document.querySelector('.nexo-filters-toggle'))?.focus({preventScroll:true});
  }
 }
 if(reset)reset.onclick=()=>{if(tryEquip(getIndex(),'primary',STARTER_WEAPON.id)){signature='';refresh();onChange();}};
 if(market)document.getElementById('fixer-market').addEventListener('close',()=>{notice='';signature='';});
 if(market){
  const marketDialog=document.getElementById('fixer-market');
  const toolbar=marketDialog.querySelector('.fixer-toolbar'),categoryNav=marketDialog.querySelector('.market-category-nav');
  toolbar.id='nexo-weapon-filters';
  const filtersToggle=document.createElement('button');
  filtersToggle.type='button';filtersToggle.className='nexo-filters-toggle';
  filtersToggle.setAttribute('aria-controls',toolbar.id);
  function showFilters(open){
   toolbar.dataset.filtersOpen=String(open);
   filtersToggle.setAttribute('aria-expanded',String(open));
  }
  function labelFilters(){
   const active=filter.value!=='all'||sort.selectedIndex>0;
   filtersToggle.textContent=active?'Filtros ·':'Filtros';
   filtersToggle.setAttribute('aria-label',active?'Filtros activos':'Filtros');
  }
  filtersToggle.addEventListener('click',()=>showFilters(toolbar.dataset.filtersOpen!=='true'));
  for(const select of [filter,sort])select.addEventListener('change',labelFilters);
  marketDialog.addEventListener('close',()=>showFilters(false));
  categoryNav.append(filtersToggle);showFilters(false);labelFilters();
  const categoryButtons=[...marketDialog.querySelectorAll('[data-market-category]')];
  const syncCategory=()=>{for(const button of categoryButtons)button.setAttribute('aria-pressed',String(button.dataset.marketCategory===category.value));};
  for(const button of categoryButtons)button.addEventListener('click',()=>{category.value=button.dataset.marketCategory;category.dispatchEvent(new Event('change'));});
  category.addEventListener('change',syncCategory);syncCategory();
 }
 if(!market)slot.addEventListener('change',refresh);category.addEventListener('change',refresh);if(filter)filter.addEventListener('change',refresh);if(sort)sort.addEventListener('change',refresh);return {refresh};
}
