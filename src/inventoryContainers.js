import {explicitRecoveredObjects,salvageDisplayName} from './missionSalvage.js';
import {unanalysedWeaponLabel,visibleWeaponArtModel} from './equipmentMarkings.js';
import {itemLoad} from './carriedLoad.js';

// Provisional game storage zones, not real equipment sizes. Global strength
// capacity remains authoritative; assigning a zone does not grant extra load.
export const INVENTORY_CONTAINERS=Object.freeze([
 Object.freeze({id:'backpack',name:'Mochila',capacity:12}),
 Object.freeze({id:'vest',name:'Chaleco',capacity:6}),
 Object.freeze({id:'belt',name:'Cinturón',capacity:3}),
 Object.freeze({id:'pockets',name:'Bolsillos',capacity:2})
]);
const ownerOf=a=>a?.serviceId??a?.name;
const knownContainer=id=>INVENTORY_CONTAINERS.find(c=>c.id===id);
export function containerItems(state,agent){
 const owner=ownerOf(agent),items=[];
 if(!owner)return items;
 for(const [guard,g] of (state?.guards??[]).entries()){
  if(g.hp!==0||g.searched!==true||g.salvageRecovered!==true)continue;
  const reserved=new Map();
  for(const slot of Object.values(agent.loadout?.slots??{})){
   for(const [group,ref] of [['weapons',slot.lootWeapon],['accessories',slot.lootAccessory]]){
    if(ref?.guard!==guard)continue;
    const k=group+':'+ref.id;reserved.set(k,(reserved.get(k)??0)+1);
   }
  }
  for(const o of explicitRecoveredObjects(g)){
   if(o.owner!==owner)continue;
   const k=o.group+':'+o.id,n=reserved.get(k)??0;
   if(n)reserved.set(k,n-1);
   items.push({uid:o.uid,guard,group:o.group,artId:o.group==='weapons'?visibleWeaponArtModel(o.id,o.markingVisibility):o.id,label:o.group==='weapons'?unanalysedWeaponLabel(o.id,o.markingVisibility):salvageDisplayName(o.group,o.id),load:itemLoad(o.group,o.id),container:n>0?null:knownContainer(o.container)?.id??null,reservedContainer:n>0?knownContainer(o.container)?.id??null:null,equipped:n>0});
  }
 }
 return items;
}
export const looseContainerItems=(state,agent)=>containerItems(state,agent).filter(i=>!i.equipped);
export function containerSummary(state,agent){
 const items=containerItems(state,agent);
 return INVENTORY_CONTAINERS.map(c=>({...c,used:items.filter(i=>i.container===c.id).reduce((n,i)=>n+i.load,0),reserved:items.filter(i=>i.reservedContainer===c.id).reduce((n,i)=>n+i.load,0)}));
}
export function containerMovePlan(state,agent,uid,target){
 const reject=reason=>({ok:false,reason});
 if(state?.phase!=='active'||!(agent?.hp>0)||agent.downed)return reject('inactive');
 if(target!==null&&!knownContainer(target))return reject('container');
 const item=containerItems(state,agent).find(i=>i.uid===uid);
 if(!item)return reject('not-owned');
 if(item.equipped)return reject('equipped');
 if(item.container===target)return reject('same');
 if(target!==null){
  const c=containerSummary(state,agent).find(c=>c.id===target);
  if(c.used+c.reserved+item.load>c.capacity)return reject('capacity');
 }
 const objects=explicitRecoveredObjects(state.guards[item.guard]).map(o=>{
  if(o.uid!==uid)return o;
  const next={...o};if(target===null)delete next.container;else next.container=target;return next;
 });
 return {ok:true,reason:null,guard:item.guard,objects};
}
