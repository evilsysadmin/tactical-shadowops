import {createAccessoryComparison} from './accessoryComparison.js';
import {createAccessoryArt} from './weaponArt.js';
import {createAccessoryEffectNote} from './accessoryGameEffects.js';
import {ACCESSORIES,fittedParts,withPart} from './accessoryCatalog.js';
import {accessoryAssignmentPlan} from './accessoryLoadout.js';
import {canAllocateEquipment,normalizeEquipmentUnits,equipmentAvailability} from './equipmentUnits.js';

export function finiteAccessoryPlan(agent,key,id,wallet,choices,allowed=true){
 const units=normalizeEquipmentUnits(wallet,choices);
 const plan=accessoryAssignmentPlan(agent?.loadout,key,id,Object.keys(units.accessories),{allowed});
 if(!plan.ok)return plan;
 if(id!==null&&!canAllocateEquipment(units,choices,'accessories',id,agent.name,key+'Accessory'))return {ok:false,reason:'stock'};
 return plan;
}
export function createAccessoryAssignmentView({anchor,getSim,getIndex,getWallet,getChoices,getKey,onChange}){
 const panel=document.createElement('details');panel.id='armory-accessories';panel.className='dossier-journal';
 const summary=document.createElement('summary');summary.textContent='Accesorios de la ranura';
 const list=document.createElement('div');panel.append(summary,list);anchor.after(panel);
 let signature='';
 function refresh(){
  if(!panel.open)return;
  const sim=getSim(),a=sim.state.agents[getIndex()],key=getKey(),wallet=getWallet(),choices=getChoices(),allowed=sim.canConfigureArmory();
  if(!a)return;
  const units=normalizeEquipmentUnits(wallet,choices),slot=a.loadout.slots[key];
  const stamp=JSON.stringify([a.name,key,slot,units.accessories,choices,allowed]);
  if(signature===stamp)return;signature=stamp;
  list.replaceChildren();
  const current=slot?.accessory??null;
  const rows=[{id:null,name:'Retirar accesorio'},...ACCESSORIES.filter(item=>units.accessories[item.id]>0||fittedParts(current).includes(item.id)).map(item=>({...item,worn:withPart(current,item.id)}))];
  if(rows.length===1&&current===null){const note=document.createElement('p');note.className='briefing-note';note.textContent='Sin accesorios';list.append(note);}
  for(const item of rows){
   const plan=finiteAccessoryPlan(a,key,item.worn??null,wallet,choices,allowed);
   const button=document.createElement('button');button.type='button';button.dataset.assignAccessory=item.id??'none';
   const suffix=({stock:'Sin unidades libres',unchanged:item.id===null?'Sin accesorio':'Asignado','empty-slot':'Ranura vacía',unfit:'No encaja en esta arma',sealed:'Operación iniciada'}[plan.reason]||'');
   button.textContent=item.name+(suffix?' · '+suffix:'');button.disabled=!plan.ok;
   button.onclick=()=>{
    const live=getSim(),index=getIndex(),agent=live.state.agents[index],k=getKey(),w=getWallet(),c=getChoices();
    if(!finiteAccessoryPlan(agent,k,item.worn??null,w,c,live.canConfigureArmory()).ok)return;
    const result=live.armoryAccessory(index,k,item.worn??null,Object.keys(normalizeEquipmentUnits(w,c).accessories));
    if(result?.ok){signature='';onChange();refresh();}
   };
   const row=document.createElement('div');row.className='fixer-item-actions accessory-assignment-row';row.append(button);
   if(item.id!==null){const stock=equipmentAvailability(units,choices,'accessories',item.id);const hint=document.createElement('small');hint.textContent=stock.available+' libres / '+stock.owned+' en propiedad';row.append(hint);const art=createAccessoryArt(item.id);if(art)row.append(art);const effect=createAccessoryEffectNote(item.id);if(effect)row.append(effect);}
   const comparison=createAccessoryComparison(slot,plan);if(comparison)row.append(comparison);
   list.append(row);
  }
 }
 panel.addEventListener('toggle',refresh);
 return {refresh};
}
