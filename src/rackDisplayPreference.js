// Display preferences only: never mutate inventory, deployment or economy.
export const MAIN_RACK_CAPACITY=9;
export const RACK_DISPLAY_KEY='tactical-shadowops:depot-display:v1';
export function normalizeRackPreference(value){
 if(!Array.isArray(value))return [];
 return [...new Set(value.filter(n=>Number.isSafeInteger(n)&&n>0))].slice(0,MAIN_RACK_CAPACITY);
}
export function splitRackInventory(units,preferred=[]){
 const bySerial=new Map(units.filter(u=>Number.isSafeInteger(u.serial)).map(u=>[u.serial,u]));
 const main=normalizeRackPreference(preferred).map(serial=>bySerial.get(serial)).filter(Boolean);
 const selected=new Set(main);
 for(const unit of units){
  if(main.length>=MAIN_RACK_CAPACITY)break;
  if(!selected.has(unit)){main.push(unit);selected.add(unit);}
 }
 return {main,reserve:units.filter(unit=>!selected.has(unit))};
}
export function readRackPreference(storage){
 try{return normalizeRackPreference(JSON.parse(storage?.getItem(RACK_DISPLAY_KEY)??'[]'));}catch{return [];}
}
export function writeRackPreference(storage,serials,expectedCount=MAIN_RACK_CAPACITY){
 const normalized=normalizeRackPreference(serials);
 if(!storage||!Number.isInteger(expectedCount)||expectedCount<1||expectedCount>MAIN_RACK_CAPACITY||
  !Array.isArray(serials)||serials.length!==expectedCount||normalized.length!==expectedCount)return false;
 try{storage.setItem(RACK_DISPLAY_KEY,JSON.stringify(normalized));return true;}catch{return false;}
}

 // Replace one displayed serial in its exact position. No changes to stock.
export function planRackSwap(units,preferred,incoming,outgoing){
 if(!Array.isArray(units)||!units.every(u=>Number.isSafeInteger(u.serial)&&u.serial>0)||
  new Set(units.map(u=>u.serial)).size!==units.length)return null;
 const {main,reserve}=splitRackInventory(units,preferred);
 if(main.length!==MAIN_RACK_CAPACITY||!reserve.some(u=>u.serial===incoming)||!main.some(u=>u.serial===outgoing))return null;
 return main.map(u=>u.serial===outgoing?incoming:u.serial);
}

// Slot-first editing supports an exchange with reserve or another exposed unit.
export function planRackPlacement(units,preferred,slot,incoming){
 if(!Array.isArray(units)||!units.every(u=>Number.isSafeInteger(u.serial)&&u.serial>0)||
  new Set(units.map(u=>u.serial)).size!==units.length)return null;
 const {main}=splitRackInventory(units,preferred);
 if(!Number.isInteger(slot)||slot<0||slot>=main.length||!units.some(u=>u.serial===incoming))return null;
 const serials=main.map(u=>u.serial),source=serials.indexOf(incoming);
 if(source===slot)return null;
 if(source>=0)serials[source]=serials[slot];
 serials[slot]=incoming;
 return serials;
}
