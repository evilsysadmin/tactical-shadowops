import {configureWeapon,weaponDefinition} from './loadout.js';
// Carry only deployment choices into a fresh mission. Never carry damage,
// ammunition counts, current active slot, AP or consumed items.
export function captureDeployment(sim){
 return Object.fromEntries(sim.state.agents.map(a=>[a.name,{primary:a.loadout.slots.primary.weapon,secondary:a.loadout.slots.secondary.weapon}]));
}
export function restoreDeployment(sim,choices){
 for(const a of sim.state.agents){
  const choice=Object.hasOwn(choices||{},a.name)?choices[a.name]:null;
  if(!choice||!weaponDefinition(choice.primary))continue;
  configureWeapon(a.loadout,'primary',choice.primary);
  if(weaponDefinition(choice.secondary))configureWeapon(a.loadout,'secondary',choice.secondary);
 }
}
