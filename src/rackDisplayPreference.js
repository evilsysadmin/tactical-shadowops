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
export function writeRackPreference(storage,serials){
 const normalized=normalizeRackPreference(serials);
 if(!storage||normalized.length!==MAIN_RACK_CAPACITY)return false;
 try{storage.setItem(RACK_DISPLAY_KEY,JSON.stringify(normalized));return true;}catch{return false;}
}
