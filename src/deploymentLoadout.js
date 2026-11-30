import {configureAccessory} from './accessoryLoadout.js';
import {configureWeapon,weaponDefinition,STARTER_WEAPON} from './loadout.js';
// Carry only deployment choices into a fresh mission. Never carry damage,
// ammunition counts, current active slot, AP or consumed items.
export function prepareStarterDeployment(sim){
 for(const a of sim.state.agents)configureWeapon(a.loadout,'primary',STARTER_WEAPON.id);
}
export function captureDeployment(sim){
 return Object.fromEntries(sim.state.agents.map(a=>[a.name,{primary:a.loadout.slots.primary.weapon,secondary:a.loadout.slots.secondary.weapon,
  ...(a.loadout.slots.primary.accessory?{primaryAccessory:a.loadout.slots.primary.accessory}:{}),
  ...(a.loadout.slots.secondary.accessory?{secondaryAccessory:a.loadout.slots.secondary.accessory}:{})}]));
}
export function restoreDeployment(sim,choices,ownedWeapons=null,ownedAccessories=[]){
 const owns=id=>!Array.isArray(ownedWeapons)||ownedWeapons.includes(id);
 for(const a of sim.state.agents){
  const choice=Object.hasOwn(choices||{},a.name)?choices[a.name]:null;
  if(!choice||!weaponDefinition(choice.primary)||!owns(choice.primary))continue;
  configureWeapon(a.loadout,'primary',choice.primary);
  if(weaponDefinition(choice.secondary)&&owns(choice.secondary))configureWeapon(a.loadout,'secondary',choice.secondary);
  for(const key of ['primary','secondary']){
   if(a.loadout.slots[key].weapon===choice[key]&&choice[key+'Accessory'])configureAccessory(a.loadout,key,choice[key+'Accessory'],ownedAccessories);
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
