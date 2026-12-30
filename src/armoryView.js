import {createWeaponSerialView} from './weaponSerialView.js';
import {ARMORY,FIRE_MODES,modeOf,armoryAssignmentReason,weaponDefinition,STARTER_WEAPON} from './loadout.js';
import {createAccessoryAssignmentView} from './accessoryAssignmentView.js';
import {canAllocateEquipment,normalizeEquipmentUnits} from './equipmentUnits.js';
import {weaponReference} from './equipmentReferences.js';
import {marketWeaponStock} from './marketInventory.js';
import {renderStockCounts} from './stockCountsView.js';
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

// Joaquim uses the artwork as the inspection surface. No charts or extra shelf.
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
const ownedModels=(wallet,category)=>{const owned=normalizeEquipmentUnits(wallet).weapons;return ARMORY.filter(w=>w.category===category&&Object.hasOwn(owned,w.id));};
export function createArmoryView({getSim,getIndex,onChange,getWallet,getChoices}){
 const slot=document.getElementById('armory-slot'),list=document.getElementById('armory-list'),status=document.getElementById('armory-status');
 const category=document.getElementById('armory-category'),reset=document.getElementById('armory-reset');let signature='';
 const accessoryView=createAccessoryAssignmentView({anchor:status,getSim,getIndex,getWallet,getChoices,getKey:()=>slot.value,onChange:()=>{signature='';onChange();refresh();}});
 const serialView=createWeaponSerialView({anchor:status,getSim,getIndex,getWallet,getKey:()=>slot.value,onChange:()=>{signature='';onChange();refresh();}});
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
  const sim=getSim(),index=getIndex(),a=sim.state.agents[index];if(!a)return;
  const allowed=sim.canConfigureArmory(),key=slot.value,equipped=a.loadout.slots[key].weapon;
  const wallet=getWallet(),choices=getChoices();
  const fittedSlot=a.loadout.slots[key];
  const stamp=JSON.stringify([index,key,equipped,fittedSlot?.accessory??null,a.loadout.slots.primary.weapon,allowed,category.value,wallet.balance,wallet.ownedWeapons,wallet.equipmentUnits,wallet.weaponInstances,wallet.ammoStock,sim.state.difficulty,choices]);if(stamp===signature)return;signature=stamp;
  accessoryView?.refresh();
  serialView?.refresh();
  if(reset)reset.disabled=!allowed||a.loadout.slots.primary.weapon===STARTER_WEAPON.id||!canAssign(wallet,choices,a.name,'primary',STARTER_WEAPON.id);
  const reference=armoryKnowledge(wallet,equipped).uncertain?null:weaponDefinition(equipped);status.textContent=(allowed?'':'Operación iniciada: equipamiento en consulta.'+(reference?' Comparación con '+reference.name+'.':equipped?' Comparación no disponible: ejemplar pendiente de análisis.':' Ranura sin arma asignada.'));
  list.replaceChildren();
  const inventory=armoryOrder(ownedModels(wallet,category.value),wallet.ammoStock,equipped);
  if(!inventory.length){const empty=document.createElement('p');empty.className='briefing-note';empty.textContent='No tienes equipo de esta categoría.';list.append(empty);}
  for(const w of inventory){
   const card=document.createElement('article');card.className='armory-item';card.dataset.equipped=String(equipped===w.id);
   const knowledge=armoryKnowledge(wallet,w.id),masked=knowledge.unknownOnly;
   const identity=masked?{name:knowledge.label,detail:'Análisis técnico pendiente con Joaquim'}:armoryIdentity(w),name=document.createElement('strong');name.textContent=identity.name;
   const identityLine=document.createElement('small');identityLine.className='armory-identity';identityLine.textContent=identity.detail;
   const statsLabel=document.createElement('small');statsLabel.textContent='Estadísticas de juego · de serie';
   const stats=masked?null:statRows(w,reference);
   const modes=document.createElement('small');modes.textContent=masked?'Modos sin analizar':w.modes.map(id=>FIRE_MODES[id].label+' ('+modeOf(w,id).ap+' AP)').join(' · ');
   const stock=marketWeaponStock(wallet,choices,w.id),owned=stock.owned>0,actions=document.createElement('div');actions.className='fixer-item-actions';
    const button=document.createElement('button');button.type='button';button.dataset.weapon=w.id;const reason=armoryAssignmentReason(a.loadout,key,w.id);const available=canAssign(wallet,choices,a.name,key,w.id);button.disabled=!allowed||!owned||!available||reason!==null;button.textContent=({equipped:'Asignada',slot:'Solo principal','one-pistol':'Una pistola por operativo'}[reason]||(!owned?'No adquirida':!available?'Sin unidades libres':'Asignar'));
    button.onclick=()=>{if(tryEquip(getIndex(),slot.value,w.id)){signature='';onChange();refresh();}};actions.append(button);
   const head=document.createElement('div');head.className='fixer-item-head';
   const kind=document.createElement('span');kind.className='fixer-item-kind';kind.textContent=w.category==='pistols'?'PST':'SMG';kind.setAttribute('aria-hidden','true');
   const title=document.createElement('div');title.append(name,identityLine);
   const ownership=document.createElement('small');ownership.className='fixer-item-ownership';ownership.textContent=equipped===w.id?'ASIGNADA':owned?'EN PROPIEDAD':'';head.append(kind,title,ownership);
   const quick=document.createElement('div');quick.className='fixer-item-metrics';
   for(const [label,value] of [['Daño',w.damage],['Alcance óptimo',w.range+' cas.'],['Cargador',w.capacity]]){
    const metric=document.createElement('span'),caption=document.createElement('small'),number=document.createElement('b');caption.textContent=label;number.textContent=masked?'???':value;metric.append(caption,number);
    // Difference with the weapon now in the slot, where it helps to choose.
    if(!masked&&reference&&equipped!==w.id){const now={Daño:reference.damage,'Alcance óptimo':reference.range,Cargador:reference.capacity}[label],was={Daño:w.damage,'Alcance óptimo':w.range,Cargador:w.capacity}[label],delta=Number((was-now).toFixed(2));if(delta){const mark=document.createElement('em');mark.dataset.direction=delta>0?'up':'down';mark.textContent=(delta>0?'+':'−')+Math.abs(delta);metric.append(mark);}}
    quick.append(metric);
   }
   const details=!masked?document.createElement('details'):null;if(details){details.className='fixer-item-details';const summary=document.createElement('summary');summary.textContent='Comparar estadísticas';details.append(summary,statsLabel,stats,modes);}
   const stockLine=document.createElement('small');stockLine.className='briefing-note';stockLine.dataset.weaponStock=w.id;renderStockCounts(stockLine,[stock.owned+' en propiedad',stock.assigned+' asignadas',stock.available+' libres',...(stock.shortage?['Revisar asignación']:[])]);
   card.append(head);const art=armoryPicture(masked?knowledge.artId:w.id);if(art)card.append(art);
   card.append(armoryAmmoLine(w,wallet.ammoStock,sim.state.difficulty,masked),quick,stockLine);if(details)card.append(details);card.append(actions);list.append(card);
  }
 }
 if(reset)reset.onclick=()=>{if(tryEquip(getIndex(),'primary',STARTER_WEAPON.id)){signature='';refresh();onChange();}};
 slot.addEventListener('change',refresh);category.addEventListener('change',refresh);return {refresh};
}
