import {lootSources} from './lootSources.js';
import {salvageDefinition,explicitRecoveredObjects} from './missionSalvage.js';

// Abandon one loose recovered game item. Equipped items remain protected;
// the original provenance record is updated, not a second inventory ledger.
export function discardLootPlan(state,agent,group,id){
 const reject=reason=>({ok:false,reason});
 if(state?.phase!=='active'||!agent||agent.hp<=0)return reject('inactive');
 if(!salvageDefinition(group,id))return reject('unknown');
 const owner=agent.serviceId??agent.name;
 if(!owner)return reject('not-owned');
 const field=group==='weapons'?'lootWeapon':'lootAccessory';
 const used=Object.values(agent.loadout?.slots??{}).map(slot=>slot[field]).filter(Boolean);
 for(const [guard,g] of lootSources(state).entries()){
  if(g.hp!==0||!g.searched||!g.salvageRecovered)continue;
  if(Object.hasOwn(g,'recoveredObjects')){
   const objects=explicitRecoveredObjects(g),matching=objects.filter(e=>e.owner===owner&&e.group===group&&e.id===id);
   const reserved=used.filter(e=>e.guard===guard&&e.id===id).length;
   if(matching.length<=reserved)continue;
   const uid=matching.at(-1).uid;
   return {ok:true,reason:null,guard,objects:objects.filter(e=>e.uid!==uid)};
  }
  if(g.recoveredBy!==owner||!Array.isArray(g.recoveredEquipment))continue;
  const matching=g.recoveredEquipment.filter(e=>e.group===group&&e.id===id);
  if(matching.some(e=>!Number.isSafeInteger(e.quantity)||e.quantity<1))continue;
  const quantity=matching.reduce((n,e)=>n+e.quantity,0),reserved=used.filter(e=>e.guard===guard&&e.id===id).length;
  if(!Number.isSafeInteger(quantity)||quantity<=reserved)continue;
  const entries=g.recoveredEquipment.map(e=>({...e}));
  const index=entries.findLastIndex(e=>e.group===group&&e.id===id);
  if(--entries[index].quantity===0)entries.splice(index,1);
  let conditions=g.recoveredWeaponConditions;
  if(group==='weapons'&&Array.isArray(conditions)){
   conditions=conditions.slice();
   const conditionIndex=conditions.findLastIndex(e=>e.model===id);
   if(conditionIndex>=0)conditions.splice(conditionIndex,1);
  }
  return {ok:true,reason:null,guard,entries,conditions};
 }
 return reject('not-owned');
}
export function renderDiscardControls(section,preview,discard){
 if(!section)return;
 for(const row of section.querySelectorAll('[data-loot-item]')){
  const id=row.dataset.lootItem,group=salvageDefinition('weapons',id)?'weapons':'accessories',plan=preview(group,id);
  let button=row.querySelector('[data-discard-loot]');
  if(!button){button=section.ownerDocument.createElement('button');button.type='button';button.dataset.discardLoot=id;button.textContent='Abandonar';row.append(button);}
  button.disabled=!plan?.ok;
  button.title=plan?.ok?'Abandonar una unidad: no se recuperará en la extracción':({'not-owned':'No queda ninguna unidad sin equipar',phase:'Espera tu turno',pause:'Pausa para actuar',budget:'AP insuficientes',busy:'Operativo ocupado'}[plan?.reason]||'Acción no disponible');
  button.onclick=()=>discard(group,id);
 }
}
