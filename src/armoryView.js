import {ARMORY,FIRE_MODES,armoryAssignmentReason,weaponDefinition,STARTER_WEAPON} from './loadout.js';
import {weaponPurchasePlan,weaponSalePlan} from './armoryEconomy.js';
import {weaponReference} from './equipmentReferences.js';
import {marketInventory} from './marketInventory.js';
import {fixerGreeting,fixerTradeReply} from './fixerDialogue.js';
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
export function createArmoryView({getSim,getIndex,onChange,getWallet,buy,sell,getChoices}){
 const slot=document.getElementById('armory-slot'),list=document.getElementById('armory-list'),status=document.getElementById('armory-status');
 const category=document.getElementById('armory-category'),filter=document.getElementById('armory-filter'),reset=document.getElementById('armory-reset');let signature='',notice='',reply='',replyBalance=null;
 const dialogue=document.querySelector('.fixer-terminal p');
 function say(line){if(dialogue&&dialogue.textContent!==line)dialogue.textContent=line;}
 function refresh(){
  const sim=getSim(),index=getIndex(),a=sim.state.agents[index];if(!a)return;
  const allowed=sim.canConfigureArmory(),key=slot.value,equipped=a.loadout.slots[key].weapon;
  const wallet=getWallet(),choices=getChoices();
  if(replyBalance!==wallet.balance){reply='';replyBalance=null;}
  say(reply||fixerGreeting(wallet));
  const stamp=JSON.stringify([index,key,equipped,a.loadout.slots.primary.weapon,allowed,category.value,filter.value,wallet.balance,wallet.ownedWeapons,choices,notice]);if(stamp===signature)return;signature=stamp;
  reset.disabled=!allowed||a.loadout.slots.primary.weapon===STARTER_WEAPON.id;
  document.getElementById('fixer-operative').value=String(index);document.getElementById('fixer-funds').textContent=wallet.balance+' CR';
  const reference=weaponDefinition(equipped);status.textContent=(allowed?'Selecciona el equipo antes de iniciar la operación.':'Operación iniciada: armería en consulta.')+(reference?' Comparación con '+reference.name+'.':' Ranura sin arma asignada.')+' · Fondos: '+wallet.balance+' CR'+(notice?' · '+notice:'');
  list.replaceChildren();
  const inventory=marketInventory(wallet,category.value,filter.value);
  if(!inventory.length){
   const empty=document.createElement('p');empty.className='briefing-note';
   empty.textContent=filter.value==='owned'?'No tienes equipo de esta categoría.':filter.value==='affordable'?'No hay compras disponibles con tus fondos actuales.':'No hay modelos en esta categoría.';
   list.append(empty);
  }
  for(const w of inventory){
   const card=document.createElement('article');card.className='armory-item';card.dataset.equipped=String(equipped===w.id);
   const identity=armoryIdentity(w),name=document.createElement('strong');name.textContent=identity.name;
   const identityLine=document.createElement('small');identityLine.className='armory-identity';identityLine.textContent=identity.detail;
   const statsLabel=document.createElement('small');statsLabel.textContent='Estadísticas de juego';
   const stats=statRows(w,reference);
   const modes=document.createElement('small');modes.textContent=w.modes.map(id=>FIRE_MODES[id].label+' ('+FIRE_MODES[id].ap+' AP)').join(' · ');
   const button=document.createElement('button');button.type='button';button.dataset.weapon=w.id;const reason=armoryAssignmentReason(a.loadout,key,w.id);const owned=wallet.ownedWeapons.includes(w.id);button.disabled=!allowed||!owned||reason!==null;button.textContent=({equipped:'Asignada',slot:'Solo principal','one-pistol':'Una pistola por operativo'}[reason]||(!owned?'No adquirida':'Asignar'));
   button.onclick=()=>{if(getWallet().ownedWeapons.includes(w.id)&&getSim().armoryEquip(getIndex(),slot.value,w.id)){notice='';signature='';onChange();refresh();}};
   const trade=document.createElement('button');trade.type='button';trade.dataset.trade=w.id;
   const plan=owned?weaponSalePlan(wallet,w.id,choices):weaponPurchasePlan(wallet,w.id);
   trade.disabled=!allowed||!plan.ok;trade.textContent=owned?(plan.reason==='starter'?'Equipo básico':plan.reason==='equipped'?'En uso · '+plan.refund+' CR':'Vender · '+plan.refund+' CR'):'Comprar · '+plan.price+' CR';
   trade.title=({funds:'Fondos insuficientes',equipped:'Retira el modelo de ambos operativos antes de venderlo',starter:'Equipo básico no vendible'}[plan.reason]||'');
   trade.onclick=()=>{if(!getSim().canConfigureArmory())return;const result=owned?sell(w.id):buy(w.id);reply=fixerTradeReply(result,owned?'sell':'buy',w.name);replyBalance=getWallet().balance;say(reply);notice=result.accepted?(owned?'Venta registrada: +'+result.refund:'Compra registrada: −'+result.price)+' CR':({storage:'No se pudo guardar la operación',equipped:'El modelo sigue asignado',funds:'Fondos insuficientes',owned:'Ya adquirido','not-owned':'Modelo no adquirido'}[result.reason]||'Operación no disponible');signature='';onChange();refresh();};
   const head=document.createElement('div');head.className='fixer-item-head';
   const kind=document.createElement('span');kind.className='fixer-item-kind';kind.textContent=w.category==='pistols'?'PST':'SMG';kind.setAttribute('aria-hidden','true');
   const title=document.createElement('div');title.append(name,identityLine);
   const ownership=document.createElement('small');ownership.className='fixer-item-ownership';ownership.textContent=equipped===w.id?'ASIGNADA':owned?'EN PROPIEDAD':'CATÁLOGO';head.append(kind,title,ownership);
   const quick=document.createElement('div');quick.className='fixer-item-metrics';
   for(const [label,value] of [['Daño',w.damage],['Alcance',w.range+' u'],['Cargador',w.capacity]]){
    const metric=document.createElement('span'),caption=document.createElement('small'),number=document.createElement('b');caption.textContent=label;number.textContent=value;metric.append(caption,number);quick.append(metric);
   }
   const details=document.createElement('details');details.className='fixer-item-details';const summary=document.createElement('summary');summary.textContent='Comparar estadísticas';details.append(summary,statsLabel,stats,modes);
   const actions=document.createElement('div');actions.className='fixer-item-actions';actions.append(button,trade);
   card.append(head,quick,details,actions);list.append(card);
  }
 }
 reset.onclick=()=>{if(getSim().armoryEquip(getIndex(),'primary',STARTER_WEAPON.id)){signature='';refresh();onChange();}};
 document.getElementById('operative-dossier').addEventListener('close',()=>{reply='';replyBalance=null;notice='';signature='';});
 slot.addEventListener('change',refresh);category.addEventListener('change',refresh);filter.addEventListener('change',refresh);return {refresh};
}
