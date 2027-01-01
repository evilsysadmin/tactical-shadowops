import {stampEnemyWeaponTraits} from './enemyWeaponTraits.js';
import {stampLootAppearance,validLootAppearanceSeed} from './lootAppearance.js';
import {planWeaponInstanceAssignments,normalizeWeaponDeployment} from './weaponInstanceAssignment.js';
import {isWeaponIdentified,validateWeaponInstances} from './weaponInstances.js';
import {visibleWeaponConfiguration} from './weaponConfiguration.js';
import {configuredWeaponProfile} from './configuredWeaponProfile.js';
import {configureWeapon,weaponDefinition,STARTER_WEAPON,ARMORY} from './loadout.js';
import {configureAccessory} from './accessoryLoadout.js';
import {fittedDefinition,fittedParts,joinParts,withoutPart} from './accessoryCatalog.js';
import {normalizeEquipmentUnits,canAllocateEquipment} from './equipmentUnits.js';
// Carry only deployment choices into a fresh mission. Never carry damage,
// ammunition counts, current active slot, AP or consumed items.
export function prepareStarterDeployment(sim){
 for(const a of sim.state.agents)configureWeapon(a.loadout,'primary',STARTER_WEAPON.id);
}
// Whatever is still theirs goes back on; a part that is gone leaves the rest.
function refit(agent,key,fitted,owned,has){const parts=joinParts(fittedParts(fitted).filter(has));if(parts)configureAccessory(agent.loadout,key,parts,owned);}
// Somebody sent out with nothing on purpose. Without the mark, empty hands are
// bad luck and the next gun that turns up goes to them.
export const bareSlot=()=>({weapon:null,magazine:0,reserve:0,bare:true});
const goesBare=choice=>choice?.bare===true&&!choice.primary;
export function captureDeployment(sim){
 return Object.fromEntries(sim.state.agents.map(a=>{
  const original=key=>a.loadout.slots[key].lootWeapon?.original??a.loadout.slots[key];
  const choices={primary:original('primary').weapon,secondary:original('secondary').weapon};
  if(!choices.primary&&a.loadout.slots.primary.bare===true)choices.bare=true;
  for(const key of ['primary','secondary']){
   const slot=original(key);
   if(slot.weapon&&Number.isSafeInteger(slot.preferredSerial)&&slot.preferredSerial>0)choices[key+'Serial']=slot.preferredSerial;
   if(slot.weapon&&Number.isSafeInteger(slot.spares)&&slot.spares>=0)choices[key+'Spares']=slot.spares;
   // A part taken off a body tonight is not yet the squad's to keep on the gun.
   const parts=slot.lootAccessory?withoutPart(slot.accessory,slot.lootAccessory.id):slot.accessory;
   if(weaponDefinition(slot.weapon)&&fittedDefinition(parts))choices[key+'Accessory']=parts;
  }
  return [a.name,choices];
 }));
}
export function restoreDeployment(sim,choices,ownedWeapons=null,ownedAccessories=[]){
 const owns=id=>!Array.isArray(ownedWeapons)||ownedWeapons.includes(id);
 for(const a of sim.state.agents){
  const choice=Object.hasOwn(choices||{},a.name)?choices[a.name]:null;
  if(!choice||!weaponDefinition(choice.primary)||!owns(choice.primary))continue;
  configureWeapon(a.loadout,'primary',choice.primary);
  if(weaponDefinition(choice.secondary)&&owns(choice.secondary))configureWeapon(a.loadout,'secondary',choice.secondary);
  for(const key of ['primary','secondary']){
   const id=choice[key+'Accessory'];
   // Restore only onto the exact saved weapon, never a fallback or empty slot.
   if(a.loadout.slots[key].weapon===choice[key]&&Array.isArray(ownedAccessories))refit(a,key,id,ownedAccessories,part=>ownedAccessories.includes(part));
  }
 }
}

export const DEPLOYMENT_KEY='tactical-shadowops:deployment:v1';
export function readDeployment(storage){
 try{
  const data=JSON.parse(storage.getItem(DEPLOYMENT_KEY));
  if(data?.version!==1||!data.choices||typeof data.choices!=='object'||Array.isArray(data.choices))return {};
  return data.choices;
 }catch{return {};}
}
export function writeDeployment(storage,sim){
 try{storage.setItem(DEPLOYMENT_KEY,JSON.stringify({version:1,choices:captureDeployment(sim)}));return true;}catch{return false;}
}

// Reconcile a fresh briefing only. Never invoke this for a resumed active mission.
// Old briefings use the two original sidearms. Once sold, fallback uses only
// actual owned stock and allocates primaries before optional secondaries.
export function restoreFiniteDeployment(sim,choices,wallet){
 const units=normalizeEquipmentUnits(wallet,choices),ownedAccessories=Object.keys(units.accessories);
 if(wallet?.starterUnitsSold>0){
  // Fewer guns than people is a fair hand too: somebody goes in with fists.
  restoreReleasedStarterDeployment(sim,choices,units,ownedAccessories);
 }else{
 prepareStarterDeployment(sim);
 const canAssign=(a,group,key,id)=>canAllocateEquipment(units,captureDeployment(sim),group,id,a.name,key);
 for(const a of sim.state.agents){
  const choice=Object.hasOwn(choices||{},a.name)?choices[a.name]:null;
  if(goesBare(choice)){a.loadout.slots.primary=bareSlot();a.loadout.slots.secondary={weapon:null,magazine:0,reserve:0};a.loadout.activeSlot='primary';continue;}
  if(!choice||!weaponDefinition(choice.primary)||!canAssign(a,'weapons','primary',choice.primary))continue;
  configureWeapon(a.loadout,'primary',choice.primary);
  // The starter pistol slides to the hip under a long gun; one put back on the
  // shelf stays there.
  if(choice.secondary===null)a.loadout.slots.secondary={weapon:null,magazine:0,reserve:0};
  if(weaponDefinition(choice.secondary)&&canAssign(a,'weapons','secondary',choice.secondary))configureWeapon(a.loadout,'secondary',choice.secondary);
  for(const key of ['primary','secondary']){
   const id=choice[key+'Accessory'];
   if(a.loadout.slots[key].weapon===choice[key]&&fittedDefinition(id))refit(a,key,id,ownedAccessories,part=>canAssign(a,'accessories',key+'Accessory',part));
  }
 }
 }
 for(const a of sim.state.agents)for(const key of ['primary','secondary']){
  const slot=a.loadout.slots[key],choice=choices?.[a.name],spares=choice?.[key+'Spares'];
  if(slot.weapon&&slot.weapon===choice?.[key]&&Number.isSafeInteger(spares)&&spares>=0)slot.spares=spares;
 }
 // Restore only explicit preferences that still refer to owned, matching units.
 // Missing/sold units fall back to automatic allocation on a new briefing.
 const ledger=wallet?.weaponInstances,used=new Set();
 if(validateWeaponInstances(units.weapons,ledger))for(const a of sim.state.agents)for(const key of ['primary','secondary']){
  const slot=a.loadout.slots[key],serial=choices?.[a.name]?.[key+'Serial'];
  const unit=ledger.items.find(i=>i.serial===serial&&i.model===slot.weapon);
  if(unit&&!used.has(serial)){slot.preferredSerial=serial;used.add(serial);}
 }
 return captureDeployment(sim);
}

// Read-only game profile plan for a fresh, committed deployment. Resolve every
// occupied slot together before any future activation; never modify a resume.
export function planReservedGameProfiles(sim,wallet){
 const reject=reason=>({ok:false,reason,profiles:null});
 const ledger=wallet?.weaponInstances;
 if(!sim?.canConfigureArmory?.()||!Number.isSafeInteger(wallet?.issued)||wallet.issued<=wallet.settled||
    !validateWeaponInstances(wallet.equipmentUnits?.weapons,ledger))return reject('invalid-deployment');
 const binding=normalizeWeaponDeployment(wallet.weaponDeployment,wallet.issued,ledger);
 if(!binding)return reject('invalid-binding');
 const agents=sim.state.agents,bySerial=new Map(ledger.items.map(unit=>[unit.serial,unit]));
 const profiles={};
 if(agents.length!==2||!['Vega','Echo'].every(name=>agents.some(agent=>agent.name===name)))return reject('invalid-squad');
 for(const agent of agents){
  profiles[agent.name]={};
  for(const key of ['primary','secondary']){
   const slot=agent.loadout.slots[key],serial=binding.assignments[agent.name][key];
   if(!slot.weapon){if(serial!==null)return reject('mismatched-slot');profiles[agent.name][key]=null;continue;}
   const unit=bySerial.get(serial);
   if(!unit||unit.model!==slot.weapon||slot.lootWeapon||slot.lootAccessory||
      (slot.preferredSerial!=null&&slot.preferredSerial!==serial))return reject('mismatched-slot');
   if(!isWeaponIdentified(unit)){profiles[agent.name][key]=null;continue;}
   const profile=configuredWeaponProfile(unit,slot.accessory??null);
   if(!profile)return reject('unsupported-profile');
   profiles[agent.name][key]=profile;
  }
 }
 return {ok:true,reason:null,profiles};
}

// Project identification from the exact reserved serial, not from model-wide ownership.
// A field swap retains this flag on its stowed original slot; it is not a new ledger.
export function applyReservedIdentification(sim,wallet){
 const ledger=wallet?.weaponInstances,binding=wallet?.weaponDeployment;
 if(!validateWeaponInstances(wallet?.equipmentUnits?.weapons,ledger)||binding?.run!==wallet?.issued||!binding?.assignments)return false;
 const updates=[],seen=new Set();
 for(const a of sim.state.agents)for(const key of ['primary','secondary']){
  const slot=a.loadout.slots[key];if(!slot.weapon)continue;
  const serial=binding.assignments[a.name]?.[key],unit=ledger.items.find(i=>i.serial===serial);
  if(!unit||unit.model!==slot.weapon||seen.has(serial))return false;
  seen.add(serial);updates.push([slot,isWeaponIdentified(unit),unit.markingVisibility]);
 }
 for(const [slot,identified,markingVisibility] of updates){slot.identified=identified;if(markingVisibility===undefined)delete slot.markingVisibility;else slot.markingVisibility=markingVisibility;}
 stampLootAppearance(sim.state,wallet.issued);stampEnemyWeaponTraits(sim.state);
 return true;
}

// Change a briefing preference without modifying the model or ammunition.
// The full squad allocation is checked before any mutation.
export function chooseDeploymentSerial(sim,wallet,index,key,serial){
 const a=sim?.state?.agents?.[index],slot=a?.loadout?.slots?.[key];
 if(!['primary','secondary'].includes(key)||!slot?.weapon||!sim.canConfigureArmory())return false;
 if(serial!==null&&(!Number.isSafeInteger(serial)||serial<1))return false;
 const choices=captureDeployment(sim),field=key+'Serial';
 if(serial===null)delete choices[a.name][field];else choices[a.name][field]=serial;
 const binding=planWeaponInstanceAssignments(wallet?.equipmentUnits?.weapons,wallet?.weaponInstances,choices,wallet?.weaponDeployment?.assignments);
 if(!binding.ok)return false;
 if(serial===null)delete slot.preferredSerial;else slot.preferredSerial=serial;
 return true;
}
export function deploymentSerialOptions(sim,wallet,index,key){
 const a=sim?.state?.agents?.[index],slot=a?.loadout?.slots?.[key];
 if(!slot?.weapon||!validateWeaponInstances(wallet?.equipmentUnits?.weapons,wallet?.weaponInstances))return [];
 const choices=captureDeployment(sim),field=key+'Serial';
 return wallet.weaponInstances.items.filter(unit=>unit.model===slot.weapon).map(unit=>{
  const candidate={...choices,[a.name]:{...choices[a.name],[field]:unit.serial}};
  const configuration=visibleWeaponConfiguration(unit);
  return {serial:unit.serial,condition:unit.condition,identified:isWeaponIdentified(unit),...(configuration?{configuration}:{}),edition:isWeaponIdentified(unit)?unit.edition:undefined,...(isWeaponIdentified(unit)&&unit.traits?.length?{traits:[...unit.traits]}:{}),...(isWeaponIdentified(unit)&&validLootAppearanceSeed(unit.appearanceSeed)?{appearanceSeed:unit.appearanceSeed}:{}),...(isWeaponIdentified(unit)&&unit.serviceRecord?{serviceUses:unit.serviceRecord.uses}:{}),...(isWeaponIdentified(unit)&&unit.nickname?{nickname:unit.nickname}:{}),available:planWeaponInstanceAssignments(wallet.equipmentUnits.weapons,wallet.weaponInstances,candidate,wallet.weaponDeployment?.assignments).ok};
 });
}

// Allocate from a finite pool; a desired primary is never displaced by a
// fallback or by an optional secondary belonging to another operative.
function restoreReleasedStarterDeployment(sim,choices,units,ownedAccessories){
 const remaining={...units.weapons},agents=sim.state.agents;
 const empty=()=>({weapon:null,magazine:0,reserve:0});
 for(const a of agents){a.loadout.slots.primary=empty();a.loadout.slots.secondary=empty();a.loadout.activeSlot='primary';}
 const assign=(a,key,id)=>{
  if(!weaponDefinition(id)||!(remaining[id]>0)||!configureWeapon(a.loadout,key,id))return false;
  remaining[id]--;return true;
 };
 for(const a of agents)assign(a,'primary',choices?.[a.name]?.primary);
 for(const a of agents)if(goesBare(choices?.[a.name]))a.loadout.slots.primary=bareSlot();
 for(const a of agents)if(!a.loadout.slots.primary.weapon&&!a.loadout.slots.primary.bare){
  const fallback=[STARTER_WEAPON,...ARMORY].find(w=>remaining[w.id]>0);
  if(fallback)assign(a,'primary',fallback.id);
 }
 for(const a of agents){
  const choice=choices?.[a.name];
  assign(a,'secondary',choice?.secondary);
  const canAssign=(key,id)=>canAllocateEquipment(units,captureDeployment(sim),'accessories',id,a.name,key+'Accessory');
  for(const key of ['primary','secondary']){
   const id=choice?.[key+'Accessory'];
   if(a.loadout.slots[key].weapon===choice?.[key]&&fittedDefinition(id))refit(a,key,id,ownedAccessories,part=>canAssign(key,part));
  }
 }
}
