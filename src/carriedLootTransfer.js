import {lootSources} from './lootSources.js';
import {salvageDefinition,explicitRecoveredObjects,makeRecoveredObjects} from './missionSalvage.js';
import {carriedLoot} from './carriedLoot.js';
import {pickupLoad} from './carriedLoad.js';

// Transfer a loose fictional inventory object in place. Equipped objects are
// reserved by source and model; keep their relative order unchanged.
export function transferRecoveredPlan(state,from,to,group,id){
 const reject=reason=>({ok:false,reason});
 if(state?.phase!=='active'||!(from?.hp>0)||!(to?.hp>0)||from.downed||to.downed)return reject('inactive');
 const owner=from.serviceId??from.name,recipient=to.serviceId??to.name;
 if(!owner||!recipient||owner===recipient)return reject('recipient');
 if(!salvageDefinition(group,id))return reject('unknown');
 const field=group==='weapons'?'lootWeapon':'lootAccessory';
 const used=Object.values(from.loadout?.slots??{}).map(slot=>slot[field]).filter(Boolean);
 for(const [guard,g] of lootSources(state).entries()){
  if(g.hp!==0||g.searched!==true||g.salvageRecovered!==true)continue;
  const legacy=!Object.hasOwn(g,'recoveredObjects');
  const objects=legacy?(g.recoveredBy===owner&&Array.isArray(g.recoveredEquipment)?makeRecoveredObjects(guard,owner,g.recoveredEquipment,g.recoveredWeaponConditions??[]):null):explicitRecoveredObjects(g);
  if(!objects)continue;
  const matching=objects.filter(o=>o.owner===owner&&o.group===group&&o.id===id);
  const reserved=used.filter(o=>o.guard===guard&&o.id===id).length;
  if(matching.length<=reserved)continue;
  const load=pickupLoad(to,carriedLoot(state,to),[{group,id,quantity:1}]);
  if(!load.ok)return {...reject('capacity'),load};
  const item=matching.at(-1),moved={...item,owner:recipient};
  delete moved.container; // Storage location belongs to the previous carrier.
  return {ok:true,reason:null,guard,legacy,load,item:moved,objects:[...objects.filter(o=>o.uid!==item.uid),moved]};
 }
 return reject('not-owned');
}
