import {normalizeWeaponDeployment} from './weaponInstanceAssignment.js';
import {validateWeaponInstances} from './weaponInstances.js';
import {validWeaponTraits,applyWeaponTraits} from './weaponTraits.js';
import {unitTraits} from './weaponSchool.js';
import {weaponDefinition} from './loadout.js';
// On a real deployment, each slot carries the quirks of the exact unit bound
// to it; the mission save keeps them. Unidentified units work the same way:
// their faults are real even before Joaquim names them.
export function stampDeploymentTraits(sim,wallet,run){
 const ledger=wallet?.weaponInstances;
 if(!sim?.state?.agents||!Number.isSafeInteger(run)||run!==wallet?.issued||run<=wallet.settled||
    !validateWeaponInstances(wallet.equipmentUnits?.weapons,ledger))return 0;
 const binding=normalizeWeaponDeployment(wallet.weaponDeployment,run,ledger);
 if(!binding)return 0;
 const bySerial=new Map(ledger.items.map(item=>[item.serial,item]));
 let stamped=0;
 for(const agent of sim.state.agents)for(const key of ['primary','secondary']){
  const slot=agent.loadout?.slots?.[key],unit=bySerial.get(binding.assignments?.[agent.name]?.[key]);
  if(!slot)continue;
  delete slot.traits;delete slot.condition;
  // How well kept the exact unit is decides how it shoots, analysed or not.
  if(unit&&slot.weapon===unit.model&&Number.isSafeInteger(unit.condition))slot.condition=unit.condition;
  const traits=unitTraits(unit);
  if(!unit||slot.weapon!==unit.model||!validWeaponTraits(traits)||!traits.length)continue;
  slot.traits=[...traits];stamped++;
  const capacity=applyWeaponTraits(weaponDefinition(slot.weapon),slot.traits)?.capacity;
  if(Number.isSafeInteger(capacity))slot.magazine=Math.min(slot.magazine,capacity);
 }
 return stamped;
}
