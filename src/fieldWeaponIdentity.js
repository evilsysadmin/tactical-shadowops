import {weaponTrait,validWeaponTraits} from './weaponTraits.js';
import {normalizeWeaponDeployment} from './weaponInstanceAssignment.js';
import {validateWeaponInstances,isWeaponIdentified} from './weaponInstances.js';
import {weaponDefinition} from './loadout.js';
import {visibleWeaponConfiguration,weaponConfigurationLabel,sameWeaponConfiguration,DEFAULT_WEAPON_CONFIGURATION} from './weaponConfiguration.js';
import {weaponAppearancePreview,mountWeaponAppearanceImages} from './weaponPatina.js';
import {ownedAppearanceSeed,validLootAppearanceSeed} from './lootAppearance.js';
// Presentation snapshot, taken only on real deployment or verified resume.
// No extra storage reads in the per-frame dossier refresh.
export function captureFieldWeaponIdentities(wallet,run){
 const ledger=wallet?.weaponInstances;
 if(!Number.isSafeInteger(run)||run!==wallet?.issued||run<=wallet.settled||
    !validateWeaponInstances(wallet.equipmentUnits?.weapons,ledger))return null;
 const binding=normalizeWeaponDeployment(wallet.weaponDeployment,run,ledger);
 if(!binding)return null;
 const bySerial=new Map(ledger.items.map(item=>[item.serial,item]));
 const slots={};
 for(const name of ['Vega','Echo'])for(const key of ['primary','secondary']){
  const unit=bySerial.get(binding.assignments[name][key]);
  if(isWeaponIdentified(unit)){
   const configuration=visibleWeaponConfiguration(unit);
   slots[name+':'+key]={serial:unit.serial,model:unit.model,nickname:unit.nickname??'',uses:unit.serviceRecord?.uses??0,...(validWeaponTraits(unit.traits??[])&&unit.traits?.length?{traits:[...unit.traits]}:{}),...(configuration?{configuration}:{}),...(validLootAppearanceSeed(unit.appearanceSeed)?{appearanceSeed:unit.appearanceSeed}:{})};
  }
 }
 return {run,slots};
}
export function fieldWeaponIdentity(snapshot,run,agent,key){
 if(!snapshot||snapshot.run!==run||!['Vega','Echo'].includes(agent?.name)||!['primary','secondary'].includes(key))return null;
 const slot=agent.loadout?.slots?.[key],unit=snapshot.slots[agent.name+':'+key];
 // A recovered weapon can be of the very same model. Its loot identity
 // still differs from the original reserved serial; never reuse its label.
 if(!unit||!slot?.weapon||slot.lootWeapon||slot.identified===false||slot.weapon!==unit.model)return null;
 return unit;
}
const rendered=new WeakMap();
export function renderFieldWeaponIdentity(card,unit){
 const host=card.querySelector('.inventory-slot-info');if(!host)return;
 const signature=unit?JSON.stringify(unit):'',previous=rendered.get(host);
 if(previous?.signature===signature)return;
 previous?.node?.remove();
 if(!unit){rendered.set(host,{signature,node:null});return;}
 const doc=card.ownerDocument,node=doc.createElement('span');node.className='inventory-individual-identity';
 const label=doc.createElement('span');label.textContent='#'+unit.serial+(unit.nickname?' · «'+unit.nickname+'»':'');node.append(label);
 const visual=weaponAppearancePreview(unit.model,weaponDefinition(unit.model)?.category,ownedAppearanceSeed(unit),unit.uses);
 if(visual){
  const preview=doc.createElement('span');preview.className='inventory-individual-patina';preview.setAttribute('aria-hidden','true');
  mountWeaponAppearanceImages(preview,visual);
  node.append(preview);node.title=visual.label;
 }
 // Keep standard field cards compact; a nonstandard record is visible on
 // touch screens too, and explicitly does not claim active combat effects.
 if(unit.configuration&&!sameWeaponConfiguration(unit.configuration,DEFAULT_WEAPON_CONFIGURATION)){
  const configuration=doc.createElement('small');configuration.className='inventory-individual-configuration';
  configuration.textContent=weaponConfigurationLabel(unit.configuration);node.append(configuration);
 }
 // The unit's quirks are live in combat: say so, briefly.
 const traits=(unit.traits??[]).map(weaponTrait).filter(Boolean);
 if(traits.length){
  const list=doc.createElement('small');list.className='inventory-individual-traits';
  for(const trait of traits){const chip=doc.createElement('span');chip.dataset.good=String(trait.good);chip.textContent=trait.effect;chip.title=trait.label;list.append(chip);}
  node.append(list);
 }
 host.append(node);rendered.set(host,{signature,node});
}
