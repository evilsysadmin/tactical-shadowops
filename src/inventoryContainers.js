import {lootSources} from './lootSources.js';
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
// Counts remain authoritative. These are storage slots, not additional
// inventory. One compartment unit per consumable; global balance unchanged.
const consumableKinds=[
 ['medkit','Botiquín',a=>a.loadout?.medkits,['pockets','vest','backpack','belt']],
 ['jammer','Inhibidor',a=>a.jammers,['belt','pockets','vest','backpack']],
 ['smoke','Granada de humo',a=>a.smokes,['belt','vest','pockets','backpack']],
 ['lure','Señuelo',a=>a.lures,['belt','pockets','vest','backpack']]
];
const safeCount=n=>Number.isSafeInteger(n)&&n>0?Math.min(n,100):0;
function addConsumableItems(items,agent){
 const occupied=Object.fromEntries(INVENTORY_CONTAINERS.map(c=>[c.id,items.reduce((n,i)=>n+(i.container===c.id||i.reservedContainer===c.id?i.load:0),0)]));
 const pending=[];
 for(const [id,label,quantity,preferences] of consumableKinds){
  for(let index=0;index<safeCount(quantity(agent));index++){
   const uid='consumable:'+id+':'+index;
   const item={uid,group:'consumables',artId:id,label,load:1,container:null,equipped:false};
   items.push(item);pending.push({item,preferences});
  }
 }
 const assign=(item,id)=>{
  const zone=knownContainer(id);
  if(!zone||occupied[id]+item.load>zone.capacity)return false;
  item.container=id;occupied[id]+=item.load;return true;
 };
 // Existing recovered equipment and explicitly chosen locations come first.
 for(const {item} of pending)assign(item,agent.consumableContainers?.[item.uid]);
 for(const {item,preferences} of pending)if(item.container===null){
  for(const id of preferences)if(assign(item,id))break;
 }
 // Legacy or exceptionally full inventories retain visible overflow rather
 // than hiding, destroying or manufacturing consumables.
}
export function containerItems(state,agent){
 const owner=ownerOf(agent),items=[];
 if(!owner)return items;
 for(const [guard,g] of lootSources(state).entries()){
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
 addConsumableItems(items,agent);
 return items;
}
export const looseContainerItems=(state,agent)=>containerItems(state,agent).filter(i=>!i.equipped);
// Counts are authoritative. Reindex only the consumed kind, retaining each
// surviving unit's actual compartment. Drop obsolete placement keys so a
// subsequently recovered consumable cannot inherit a spent unit's location.
export function consumableRemovalPlan(state,agent,kind,uid=null){
 const items=containerItems(state,agent).filter(i=>i.group==='consumables');
 const matching=items.filter(i=>i.artId===kind);
 const priority=['pockets','belt','vest','backpack',null];
 const selected=uid===null?[...matching].sort((a,b)=>priority.indexOf(a.container)-priority.indexOf(b.container))[0]:matching.find(i=>i.uid===uid);
 if(!selected)return null;
 const placements={};let index=0;
 for(const item of items){
  if(item.uid===selected.uid)continue;
  const key=item.artId===kind?'consumable:'+kind+':'+index++:item.uid;
  if(item.container!==null)placements[key]=item.container;
 }
 return {uid:selected.uid,placements};
}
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
 if(item.group==='consumables'&&target===null)return reject('container');
 if(item.container===target)return reject('same');
 if(target!==null){
  const c=containerSummary(state,agent).find(c=>c.id===target);
  if(c.used+c.reserved+item.load>c.capacity)return reject('capacity');
 }
 if(item.group==='consumables'){
  const placements=Object.fromEntries(containerItems(state,agent).filter(i=>i.group==='consumables'&&i.container!==null).map(i=>[i.uid,i.container]));
  placements[uid]=target;
  return {ok:true,reason:null,consumableContainers:placements};
 }
 const objects=explicitRecoveredObjects(lootSources(state)[item.guard]).map(o=>{
  if(o.uid!==uid)return o;
  const next={...o};if(target===null)delete next.container;else next.container=target;return next;
 });
 return {ok:true,reason:null,guard:item.guard,objects};
}
