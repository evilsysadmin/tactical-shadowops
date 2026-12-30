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

// Explicit layouts keep nine physical positions, including deliberately empty
// ones. Legacy arrays retain their historical automatic-fill behavior.
function validSlots(slots){
 if(!Array.isArray(slots)||slots.length!==MAIN_RACK_CAPACITY)return false;
 const ids=slots.filter(n=>n!==null);
 return ids.every(n=>Number.isSafeInteger(n)&&n>0)&&new Set(ids).size===ids.length;
}
export function readRackLayout(storage){
 try{
  const value=JSON.parse(storage?.getItem(RACK_DISPLAY_KEY)??'[]');
  return value?.version===2&&validSlots(value.slots)?value:normalizeRackPreference(value);
 }catch{return [];}
}
// The crew hang what they carry on the rack while they are home: a free hook
// first, or the place of the last gun nobody carries.
export function rackLayout(units,preferred=[],carried=[]){
 const layout=chosenLayout(units,preferred),slots=[...layout.slots],theirs=u=>carried.includes(u?.serial),missing=layout.reserve.filter(theirs);
 if(!missing.length)return layout;
 for(const unit of missing){const free=slots.indexOf(null),at=free>=0?free:slots.findLastIndex(u=>!theirs(u));if(at>=0)slots[at]=unit;}
 const main=slots.filter(Boolean);return {slots,main,reserve:units.filter(u=>!main.includes(u))};
}
function chosenLayout(units,preferred){
 const legacy=splitRackInventory(units,preferred);
 const valid=units.every(u=>Number.isSafeInteger(u.serial)&&u.serial>0)&&new Set(units.map(u=>u.serial)).size===units.length;
 if(!valid||preferred?.version!==2||!validSlots(preferred.slots)){
  return {...legacy,slots:Array.from({length:MAIN_RACK_CAPACITY},(_,i)=>legacy.main[i]??null)};
 }
 const bySerial=new Map(units.map(u=>[u.serial,u]));
 const slots=preferred.slots.map(serial=>bySerial.get(serial)??null);
 const main=slots.filter(Boolean),selected=new Set(main);
 return {slots,main,reserve:units.filter(u=>!selected.has(u))};
}
export function planRackLayout(units,preferred,slot,incoming,carried=[]){
 if(!Array.isArray(units)||!units.every(u=>Number.isSafeInteger(u.serial)&&u.serial>0)||
  new Set(units.map(u=>u.serial)).size!==units.length||!Number.isInteger(slot)||slot<0||slot>=MAIN_RACK_CAPACITY||
  (incoming!==null&&!units.some(u=>u.serial===incoming)))return null;
 const slots=rackLayout(units,preferred,carried).slots.map(u=>u?.serial??null);
 if(slots[slot]===incoming)return null;
 const source=incoming===null?-1:slots.indexOf(incoming);
 if(source>=0)slots[source]=slots[slot];
 // A carried gun may change hooks, never leave the rack.
 if(source<0&&carried.includes(slots[slot]))return null;
 slots[slot]=incoming;
 return {version:2,slots};
}
export function writeRackLayout(storage,layout){
 if(!storage||layout?.version!==2||!validSlots(layout.slots))return false;
 try{storage.setItem(RACK_DISPLAY_KEY,JSON.stringify(layout));return true;}catch{return false;}
}
