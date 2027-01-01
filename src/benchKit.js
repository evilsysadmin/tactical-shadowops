import {weaponDefinition} from './loadout.js';
import {bareSlot,captureDeployment} from './deploymentLoadout.js';
import {planWeaponInstanceAssignments} from './weaponInstanceAssignment.js';
import {finiteAccessoryPlan} from './accessoryAssignmentView.js';
import {withPart,withoutPart} from './accessoryCatalog.js';
import {normalizeEquipmentUnits} from './equipmentUnits.js';
// Kitting out from the workbench: who carries the exact weapon lying on it and
// what is mounted on it. Works on the briefing squad, never on a live mission.
const SLOTS=['primary','secondary'];
const bindings=(sim,wallet)=>planWeaponInstanceAssignments(wallet?.equipmentUnits?.weapons,wallet?.weaponInstances,captureDeployment(sim),wallet?.weaponDeployment?.assignments);
export function carriedSerials(sim,wallet){const plan=bindings(sim,wallet);return plan.ok?plan.assignments:null;}
export function weaponHolder(sim,wallet,serial){
 const plan=bindings(sim,wallet);if(!plan.ok)return null;
 for(const [index,a] of sim.state.agents.entries())for(const key of SLOTS)
  if(Number.isSafeInteger(serial)&&plan.assignments[a.name]?.[key]===serial)return {index,name:a.name,key,accessory:a.loadout.slots[key].accessory??null};
 return null;
}
// Adds one part in its place, taking off whatever was there; `off` removes it.
// Without a part, the gun is left bare.
export function mountPlan(sim,wallet,serial,id,off=false){
 const holder=weaponHolder(sim,wallet,serial);
 if(!holder)return {ok:false,reason:'unassigned'};
 const worn=id===null?null:off?withoutPart(holder.accessory,id):withPart(holder.accessory,id);
 return {worn,...finiteAccessoryPlan(sim.state.agents[holder.index],holder.key,worn,wallet,captureDeployment(sim),sim.canConfigureArmory()),holder};
}
export function mountOnWeapon(sim,wallet,serial,id,off=false){
 const plan=mountPlan(sim,wallet,serial,id,off);if(!plan.ok)return plan;
 return sim.armoryAccessory(plan.holder.index,plan.holder.key,plan.worn,Object.keys(normalizeEquipmentUnits(wallet,captureDeployment(sim)).accessories));
}
// Hands one exact weapon to an operative. A long gun goes in front and a pistol
// to the hip; whoever loses it takes what it replaced, their own pistol or a
// spare. Everything happens or nothing does.
export function giveWeapon(sim,wallet,index,serial,want=null){
 const agents=sim.state.agents,taker=agents[index],units=new Map((wallet?.weaponInstances?.items??[]).map(i=>[i.serial,i]));
 const weapon=weaponDefinition(units.get(serial)?.model);
 if(!sim.canConfigureArmory())return {ok:false,reason:'sealed'};
 if(!taker||!weapon)return {ok:false,reason:'unknown'};
 const before=bindings(sim,wallet);if(!before.ok)return {ok:false,reason:before.reason};
 const holder=weaponHolder(sim,wallet,serial);if(holder?.index===index&&(!want||want===holder.key))return {ok:false,reason:'unchanged'};
 const saved=agents.map(a=>({slots:structuredClone(a.loadout.slots),active:a.loadout.activeSlot}));
 const undo=reason=>{agents.forEach((a,i)=>{Object.assign(a.loadout.slots,saved[i].slots);a.loadout.activeSlot=saved[i].active;});return {ok:false,reason};};
 // Pin what everyone already carries, so nothing else changes hands.
 for(const a of agents)for(const key of SLOTS){const pinned=before.assignments[a.name]?.[key];if(a.loadout.slots[key].weapon&&pinned)a.loadout.slots[key].preferredSerial=pinned;}
 const carried=()=>new Set(agents.flatMap(a=>SLOTS.map(key=>a.loadout.slots[key]).filter(s=>s.weapon).map(s=>s.preferredSerial)));
 const place=(who,key,next)=>{
  const model=units.get(next)?.model,slots=agents[who].loadout.slots;
  if(slots[key].weapon!==model&&!sim.armoryEquip(who,key,model))return false;
  slots[key].preferredSerial=next;if(slots[key].accessory)delete slots[key].accessory;return true;
 };
 const long=id=>!!id&&weaponDefinition(id)?.category!=='pistols';
 const held=carried(),hip=weapon.category==='pistols'&&long(taker.loadout.slots.primary.weapon),key=want??(hip?'secondary':'primary');
 if(!SLOTS.includes(key)||key==='secondary'&&!hip)return {ok:false,reason:'slot'};
 if(holder?.key==='secondary'){const g=agents[holder.index].loadout;g.slots.secondary={weapon:null,magazine:0,reserve:0};g.activeSlot='primary';}
 if(!place(index,key,serial))return undo('slot');
 if(holder?.key==='primary'){
  const giver=agents[holder.index].loadout,own=giver.slots.secondary.preferredSerial,now=carried();
  const swapped=[...held].filter(s=>s!==serial&&!now.has(s)),spare=[...units.keys()].filter(s=>!held.has(s));
  giver.slots.secondary=own?{weapon:null,magazine:0,reserve:0}:giver.slots.secondary;giver.activeSlot='primary';
  const next=[...swapped,own,...spare].find(s=>s&&place(holder.index,'primary',s));
  if(!next)giver.slots.primary=bareSlot();
  if(own&&next!==own&&long(giver.slots.primary.weapon)&&!place(holder.index,'secondary',own))return undo('slot');
 }
 if(!bindings(sim,wallet).ok)return undo('stock');
 return {ok:true,reason:null,key,previous:holder};
}
// Back on the shelf. The pistol on the hip takes the place of a long gun; with
// nothing left, that one goes with bare hands and the deployment says so.
export function stowWeapon(sim,wallet,index,key){
 const loadout=sim.state.agents[index]?.loadout;
 if(!sim.canConfigureArmory())return {ok:false,reason:'sealed'};
 if(!SLOTS.includes(key)||!loadout?.slots[key].weapon)return {ok:false,reason:'unknown'};
 const before=bindings(sim,wallet);if(!before.ok)return {ok:false,reason:before.reason};
 for(const a of sim.state.agents)for(const k of SLOTS){const pinned=before.assignments[a.name]?.[k];if(a.loadout.slots[k].weapon&&pinned)a.loadout.slots[k].preferredSerial=pinned;}
 const hip=loadout.slots.secondary;loadout.slots.secondary={weapon:null,magazine:0,reserve:0};loadout.activeSlot='primary';
 if(key==='primary'){loadout.slots.primary=bareSlot();if(hip.weapon&&sim.armoryEquip(index,'primary',hip.weapon)){loadout.slots.primary.preferredSerial=hip.preferredSerial;if(hip.accessory)loadout.slots.primary.accessory=hip.accessory;}}
 return {ok:true,reason:null};
}
