import {normalizeWeaponDeployment} from './weaponInstanceAssignment.js';
import {validateWeaponInstances,isWeaponIdentified} from './weaponInstances.js';
import {weaponDefinition} from './loadout.js';
import {weaponPatinaSvg,weaponPatinaLabel} from './weaponPatina.js';
const FAMILY=Object.freeze({pistols:new URL('./rack-pistol.svg',import.meta.url).href,smgs:new URL('./rack-smg.svg',import.meta.url).href});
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
  if(isWeaponIdentified(unit))slots[name+':'+key]={serial:unit.serial,model:unit.model,nickname:unit.nickname??'',uses:unit.serviceRecord?.uses??0,...(Number.isSafeInteger(unit.appearanceSeed)&&unit.appearanceSeed>=2**32&&unit.appearanceSeed<2**33?{appearanceSeed:unit.appearanceSeed}:{})};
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
 const family=weaponDefinition(unit.model)?.category,overlay=weaponPatinaSvg(family,unit.appearanceSeed??unit.serial,unit.uses);
 if(overlay&&Object.hasOwn(FAMILY,family)){
  const preview=doc.createElement('span');preview.className='inventory-individual-patina';preview.setAttribute('aria-hidden','true');
  for(const src of [FAMILY[family],'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(overlay)]){const image=doc.createElement('img');image.alt='';image.src=src;preview.append(image);}
  node.append(preview);node.title=weaponPatinaLabel(unit.appearanceSeed??unit.serial,unit.uses);
 }
 host.append(node);rendered.set(host,{signature,node});
}
