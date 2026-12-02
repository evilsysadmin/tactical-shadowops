// Fictional simulation usage, not real equipment wear or reliability data.
// Only committed game actions are recorded. The mission snapshot already
// serializes agent state; undo and reload therefore preserve its counters.
const slots=['primary','secondary'];
const count=value=>Number.isSafeInteger(value)&&value>=0?value:0;
export function equipmentUse(agent){
 return Object.fromEntries(slots.map(slot=>[slot,count(agent?.equipmentUse?.[slot])]));
}
export function recordEquipmentUse(agent,slot){
 if(!agent||!slots.includes(slot))return false;
 // A field-recovered weapon must not wear the original deployment serial.
 if(agent.loadout?.slots?.[slot]?.lootWeapon)return true;
 const usage=equipmentUse(agent);
 if(usage[slot]===Number.MAX_SAFE_INTEGER)return false;
 agent.equipmentUse={...usage,[slot]:usage[slot]+1};
 return true;
}
export function missionEquipmentUse(agents){
 const result={};
 for(const agent of Array.isArray(agents)?agents:[]){
  if(!['Vega','Echo'].includes(agent?.name))continue;
  const usage=equipmentUse(agent);
  if(usage.primary||usage.secondary)result[agent.name]=usage;
 }
 return result;
}
