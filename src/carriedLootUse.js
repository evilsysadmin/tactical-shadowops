import {accessoryAssignmentPlan} from './accessoryLoadout.js';
import {salvageDefinition} from './missionSalvage.js';

// Game inventory provenance: the recovered entry remains the only source of
// ownership, including when fitted to an occupied loadout slot.
export function carriedAccessorySource(state,agent,id){
 const owner=agent?.serviceId??agent?.name;
 if(!owner||!salvageDefinition('accessories',id))return null;
 const used=Object.values(agent.loadout?.slots??{}).filter(s=>s.lootAccessory?.id===id).map(s=>s.lootAccessory.guard);
 for(const [index,g] of (state?.guards??[]).entries()){
  if(g.hp!==0||g.searched!==true||g.salvageRecovered!==true||g.recoveredBy!==owner||!Array.isArray(g.recoveredEquipment))continue;
  const quantity=g.recoveredEquipment.filter(e=>e.group==='accessories'&&e.id===id&&Number.isSafeInteger(e.quantity)&&e.quantity>0).reduce((n,e)=>n+e.quantity,0);
  if(quantity>used.filter(i=>i===index).length)return index;
 }
 return null;
}
export function carriedAccessoryPlan(state,agent,id){
 const reject=reason=>({ok:false,reason});
 if(state?.phase!=='active'||!agent||agent.hp<=0)return reject('inactive');
 const key=agent.loadout?.activeSlot,slot=agent.loadout?.slots?.[key];
 if(!slot||slot.accessory)return reject('occupied');
 const guard=carriedAccessorySource(state,agent,id);
 if(guard===null)return reject('not-owned');
 const plan=accessoryAssignmentPlan(agent.loadout,key,id,[id]);
 if(!plan.ok)return plan;
 // Preserve current game resources. Equipping is not a free reload.
 return {ok:true,reason:null,key,guard,slot:{...plan.slot,magazine:Math.min(slot.magazine,plan.stats.capacity),reserve:slot.reserve+Math.max(0,slot.magazine-plan.stats.capacity),lootAccessory:{guard,id}}};
}
