import {armoryArtAccessory,createWeaponArt,createCatalogWeaponArt} from './weaponArt.js';
import {ARMORY,FIRE_MODES,armoryAssignmentReason,weaponDefinition,STARTER_WEAPON} from './loadout.js';
import {equipmentUnitTradePlan} from './equipmentUnitTrade.js';
import {createAccessoryAssignmentView} from './accessoryAssignmentView.js';
import {canAllocateEquipment,normalizeEquipmentUnits} from './equipmentUnits.js';
import {weaponReference} from './equipmentReferences.js';
import {marketInventory,marketWeaponStock} from './marketInventory.js';
import {fixerGreeting,fixerTradeReply,currentFixerReaction,showFixerReaction} from './fixerDialogue.js';
import {marketPriceLabel} from './marketPriceLabel.js';
import {armoryKnowledge} from './armoryKnowledge.js';
const metrics=[['damage','Daño',''],['range','Alcance',' u'],['capacity','Cargador',''],['initialReserve','Reserva','']];
export function armoryComparison(weapon,reference){
 return metrics.map(([key,label,unit])=>({key,label,unit,value:weapon[key],delta:reference?weapon[key]-reference[key]:null,max:Math.max(...ARMORY.map(w=>w[key]))}));
}
export function armoryIdentity(weapon){
 const ref=weaponReference(weapon?.id);
 if(!ref)return {name:weapon?.name||'Sin modelo',detail:'Referencia documental pendiente'};
 return {name:weapon.name,detail:[ref.manufacturer,ref.model,ref.kind,ref.scope==='familia'?'Familia de modelos':'Modelo identificado'].join(' · ')};
}
function statRows(weapon,reference){
 const list=document.createElement('div');list.className='armory-metrics';list.setAttribute('aria-label','Estadísticas de juego, no especificaciones reales');
 for(const stat of armoryComparison(weapon,reference)){
  const row=document.createElement('div');row.className='armory-metric';row.dataset.metric=stat.key;
  const label=document.createElement('span');label.textContent=stat.label;
  const meter=document.createElement('meter');meter.min=0;meter.max=stat.max;meter.value=stat.value;meter.setAttribute('aria-label',stat.label);
  const value=document.createElement('span');value.className='armory-value';value.textContent=stat.value+stat.unit;
  const delta=document.createElement('span');delta.className='armory-delta';delta.dataset.direction=stat.delta>0?'up':stat.delta<0?'down':'same';delta.textContent=stat.delta===null||stat.delta===0?'—':(stat.delta>0?'+':'')+Number(stat.delta.toFixed(2));delta.title='Diferencia frente al arma asignada';
  row.append(label,meter,value,delta);list.append(row);
 }
 return list;
}
export function createArmoryView({getSim,getIndex,onChange,getWallet,buy,sell,getChoices,mode='equipment'}){
 const market=mode==='market',prefix=market?'market-':'armory-';
 const slot=document.getElementById('armory-slot'),list=document.getElementById(prefix+'list'),status=document.getElementById(prefix+'status');
 const category=document.getElementById(prefix+'category'),filter=market?document.getElementById('market-filter'):null,sort=market?document.getElementById('market-sort'):null,reset=market?null:document.getElementById('armory-reset');let signature='',notice='',selectedMarketId=null;
 const accessoryView=market?null:createAccessoryAssignmentView({anchor:status,getSim,getIndex,getWallet,getChoices,getKey:()=>slot.value,onChange:()=>{signature='';onChange();refresh();}});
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
 // Navigation does not recreate transaction handlers or modify the wallet.
 function mountShowcase(inventory){
  list.dataset.showcase='true';
  if(!inventory.length)return;
  const cards=[...list.querySelectorAll('.armory-item')];
  let index=inventory.findIndex(w=>w.id===selectedMarketId);
  if(index<0)index=0;
  const nav=document.createElement('nav');nav.className='nexo-showcase-nav';nav.setAttribute('aria-label','Expositor de equipo');
  const prev=document.createElement('button'),next=document.createElement('button'),picker=document.createElement('select'),position=document.createElement('output');
  prev.type=next.type='button';prev.textContent='‹';next.textContent='›';
  prev.setAttribute('aria-label','Artículo anterior');next.setAttribute('aria-label','Artículo siguiente');
  picker.setAttribute('aria-label','Elegir artículo del expositor');position.setAttribute('aria-live','polite');
  for(const [i,w] of inventory.entries()){const option=document.createElement('option');option.value=w.id;option.textContent=(i+1)+'/'+inventory.length+' · '+w.name;picker.append(option);}
  function show(i){
   index=Math.max(0,Math.min(inventory.length-1,i));
   selectedMarketId=inventory[index].id;picker.value=selectedMarketId;
   cards.forEach((card,j)=>{card.hidden=j!==index;});
   const focused=document.activeElement;
   prev.disabled=index===0;next.disabled=index===inventory.length-1;
   // A disabled arrow cannot retain keyboard focus at the end of the display.
   if((focused===prev&&prev.disabled)||(focused===next&&next.disabled))picker.focus({preventScroll:true});
   position.textContent=(index+1)+' / '+inventory.length+' · En el mostrador';
  }
  prev.onclick=()=>show(index-1);next.onclick=()=>show(index+1);
  picker.onchange=()=>show(inventory.findIndex(w=>w.id===picker.value));
  nav.append(prev,picker,next,position);list.prepend(nav);show(index);
 }
 function refresh(){
  const sim=getSim(),index=market?null:getIndex(),a=market?null:sim.state.agents[index];if(!market&&!a)return;
  const allowed=sim.canConfigureArmory(),key=market?null:slot.value,equipped=market?null:a.loadout.slots[key].weapon,filterValue=market?filter.value:'owned';
  const wallet=getWallet(),choices=getChoices();
  const fittedSlot=market?null:a.loadout.slots[key];
  const stamp=JSON.stringify([index,key,equipped,fittedSlot?.accessory??null,a?.loadout.slots.primary.weapon,allowed,category.value,filterValue,sort?.value,wallet.balance,wallet.ownedWeapons,wallet.equipmentUnits,wallet.vendorStock,wallet.weaponInstances,choices,notice]);if(stamp===signature)return;signature=stamp;
  accessoryView?.refresh();
  if(reset)reset.disabled=!allowed||a.loadout.slots.primary.weapon===STARTER_WEAPON.id||!canAssign(wallet,choices,a.name,'primary',STARTER_WEAPON.id);
  if(market){document.getElementById('fixer-funds').textContent=wallet.balance+' CR';say(currentFixerReaction(dialogue?.closest('dialog'))||fixerGreeting(wallet));}
  const reference=market||armoryKnowledge(wallet,equipped).uncertain?null:weaponDefinition(equipped);status.textContent=market?(notice?'Fondos: '+wallet.balance+' CR · '+notice:''):((allowed?'Asigna equipo que ya tienes en propiedad.':'Operación iniciada: equipamiento en consulta.')+(reference?' Comparación con '+reference.name+'.':equipped?' Comparación no disponible: ejemplar pendiente de análisis.':' Ranura sin arma asignada.'));
  // A refresh may replace the focused transaction button. Preserve the same
  // action when possible, its enabled sibling otherwise, or the selector
  // if the selected offer disappeared under the active filter.
  const focused=market?document.activeElement:null;
  const previousTrade=focused&&list.contains(focused)&&(focused.dataset.buyUnit||focused.dataset.sellUnit)
   ?{id:focused.dataset.buyUnit??focused.dataset.sellUnit,kind:focused.dataset.buyUnit?'buy':'sell'}:null;
  const previousPicker=focused&&list.contains(focused)&&focused.matches('.nexo-showcase-nav select');
  list.replaceChildren();
  const inventory=marketInventory(wallet,category.value,filterValue,sort?.value);
  if(!inventory.length){
   const empty=document.createElement('p');empty.className='briefing-note';
   empty.textContent=filterValue==='owned'?'No tienes equipo de esta categoría.':filterValue==='affordable'?'No hay compras disponibles con tus fondos actuales.':'No hay modelos en esta categoría.';
   list.append(empty);
   if(market&&filterValue!=='all'&&marketInventory(wallet,category.value).length){
    const showAll=document.createElement('button');showAll.type='button';showAll.className='nexo-show-all';
    showAll.textContent='Ver catálogo completo';
    showAll.onclick=()=>{
     filter.value='all';filter.dispatchEvent(new Event('change'));
     list.querySelector('.nexo-showcase-nav select')?.focus();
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
   const stats=masked?null:statRows(w,reference);
   const modes=document.createElement('small');modes.textContent=masked?'Modos sin analizar':w.modes.map(id=>FIRE_MODES[id].label+' ('+FIRE_MODES[id].ap+' AP)').join(' · ');
   const stock=marketWeaponStock(wallet,choices,w.id),owned=stock.owned>0,actions=document.createElement('div');actions.className='fixer-item-actions';
   const buyPlan=equipmentUnitTradePlan(wallet,'weapons',w.id,'buy'),salePlan=equipmentUnitTradePlan(wallet,'weapons',w.id,'sell',choices);
   if(market){card.dataset.marketUnavailable=String(!buyPlan.ok&&!salePlan.ok&&buyPlan.reason!=='starter');card.dataset.buyBlocked=buyPlan.reason??'';}
   if(!market){
    const button=document.createElement('button');button.type='button';button.dataset.weapon=w.id;const reason=armoryAssignmentReason(a.loadout,key,w.id);const available=canAssign(wallet,choices,a.name,key,w.id);button.disabled=!allowed||!owned||!available||reason!==null;button.textContent=({equipped:'Asignada',slot:'Solo principal','one-pistol':'Una pistola por operativo'}[reason]||(!owned?'No adquirida':!available?'Sin unidades libres':'Asignar'));
    button.onclick=()=>{if(tryEquip(getIndex(),slot.value,w.id)){notice='';signature='';onChange();refresh();}};actions.append(button);
   }else{
   const tradeButton=(kind,plan,primary)=>{
    const trade=document.createElement('button');trade.type='button';
    if(primary)trade.dataset.trade=w.id;
    if(kind==='buy')trade.dataset.buyUnit=w.id;else trade.dataset.sellUnit=w.id;
    trade.disabled=!allowed||!plan.ok;
    trade.textContent=plan.reason==='starter'?'Equipo básico':kind==='buy'?(plan.reason==='sold-out'?'Agotado':'Comprar'):plan.reason==='equipped'?'En uso · '+plan.refund+' CR':'Vender · '+plan.refund+' CR';
    trade.title=({funds:'Fondos insuficientes','sold-out':'Agotado en el mercado',equipped:'No quedan unidades libres para vender',starter:'Equipo básico no vendible'}[plan.reason]||'');
    trade.onclick=()=>{if(!getSim().canConfigureArmory())return;const result=kind==='sell'?sell(w.id):buy(w.id);showFixerReaction(dialogue?.closest('dialog'),fixerTradeReply(result,kind,w.name),result);notice=result.accepted?(kind==='sell'?'Venta registrada: +'+result.refund:'Compra registrada: −'+result.price)+' CR':({storage:'No se pudo guardar la operación',equipped:'No quedan unidades libres',funds:'Fondos insuficientes','not-owned':'Modelo no adquirido'}[result.reason]||'Operación no disponible');signature='';onChange();refresh();};actions.append(trade);
   };
   if(owned)tradeButton('sell',salePlan,true);
   if(w.id!==STARTER_WEAPON.id)tradeButton('buy',buyPlan,!owned);

   }
   const head=document.createElement('div');head.className='fixer-item-head';
   const kind=document.createElement('span');kind.className='fixer-item-kind';kind.textContent=w.category==='pistols'?'PST':'SMG';kind.setAttribute('aria-hidden','true');
   const title=document.createElement('div');title.append(name,identityLine);
   const ownership=document.createElement('small');ownership.className='fixer-item-ownership';ownership.textContent=(market?salePlan.reason==='equipped':equipped===w.id)?'ASIGNADA':owned?'EN PROPIEDAD':'CATÁLOGO';head.append(kind,title,ownership);
   const quick=document.createElement('div');quick.className='fixer-item-metrics';
   for(const [label,value] of [['Daño',w.damage],['Alcance',w.range+' u'],['Cargador',w.capacity]]){
    const metric=document.createElement('span'),caption=document.createElement('small'),number=document.createElement('b');caption.textContent=label;number.textContent=masked?'???':value;metric.append(caption,number);quick.append(metric);
   }
   const details=document.createElement('details');details.className='fixer-item-details';const summary=document.createElement('summary');summary.textContent=market?'Ver estadísticas':'Comparar estadísticas';if(!masked)details.append(summary,statsLabel,stats,modes);
   const stockLine=document.createElement('small');stockLine.className='briefing-note';stockLine.dataset.weaponStock=w.id;stockLine.textContent=stock.owned+' en propiedad · '+stock.assigned+' asignadas · '+stock.available+' libres'+(stock.shortage?' · Revisar asignación':'');
   card.append(head);const art=market?createCatalogWeaponArt(w.id):masked&&!knowledge.artId?null:createWeaponArt(w.id,document,'',armoryArtAccessory(w.id,fittedSlot));if(art)card.append(art);if(market){card.append(marketPriceLabel(w.id,buyPlan.price,w.id===STARTER_WEAPON.id));if(w.id!==STARTER_WEAPON.id){const supply=document.createElement('small');supply.className='market-vendor-stock';supply.textContent=buyPlan.vendor?'Nexo: '+buyPlan.vendor+' disponibles':'Nexo: agotado';card.append(supply);}}if(market){card.append(stockLine,actions,quick);if(!masked)card.append(details);}else{card.append(quick,stockLine);if(!masked)card.append(details);card.append(actions);}list.append(card);
  }
  if(market){
   mountShowcase(inventory);
   if(previousTrade||previousPicker){
    const picker=list.querySelector('.nexo-showcase-nav select');
    const card=list.querySelector('.armory-item:not([hidden])');
    const same=previousTrade&&card&&[...card.querySelectorAll('button:not(:disabled)')].find(button=>button.dataset[previousTrade.kind==='buy'?'buyUnit':'sellUnit']===previousTrade.id);
    const sibling=previousTrade&&card&&[...card.querySelectorAll('button:not(:disabled)')].find(button=>button.dataset[previousTrade.kind==='buy'?'sellUnit':'buyUnit']===previousTrade.id);
    (same||sibling||picker||list.querySelector('.nexo-show-all')||filter)?.focus({preventScroll:true});
   }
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
