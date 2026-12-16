import {validateWeaponInstances} from './weaponInstances.js';

// Model-based legacy choices are a projection, not ownership. Resolve the
// four squad slots to unique serials while preserving existing bindings.
const slots=['primary','secondary'],names=['Vega','Echo'];
const owns=(o,k)=>Object.hasOwn(o??{},k);
export function planWeaponInstanceAssignments(counts,ledger,choices={},previous={}){
 const reject=reason=>({ok:false,reason,assignments:null});
 if(!validateWeaponInstances(counts,ledger))return reject('invalid-ledger');
 const bySerial=new Map(ledger.items.map(item=>[item.serial,item]));
 const pool=ledger.items.slice().sort((a,b)=>a.serial-b.serial);
 const requested=names.flatMap(name=>slots.map(slot=>({name,slot,model:owns(choices,name)&&owns(choices[name],slot)?choices[name][slot]:null,preferred:owns(choices,name)&&owns(choices[name],slot+'Serial')?choices[name][slot+'Serial']:null})));
 const assignments=Object.fromEntries(names.map(name=>[name,{primary:null,secondary:null}]));
 const used=new Set();
 // Explicit selections take precedence over old automatic bindings.
 const explicit=new Set();
 for(const {name,slot,model,preferred} of requested){
  if(preferred==null)continue;
  if(!Number.isSafeInteger(preferred)||preferred<1||model==null)return reject('invalid-assignment');
  const unit=bySerial.get(preferred);
  if(!unit)return reject('missing-unit');
  if(unit.model!==model)return reject('wrong-model');
  if(used.has(preferred))return reject('duplicate-unit');
  assignments[name][slot]=preferred;used.add(preferred);explicit.add(preferred);
 }
 // Reserve existing valid assignments before filling any unbound slot.
 for(const {name,slot,model} of requested){
  if(model==null||assignments[name][slot]!==null)continue;
  if(typeof model!=='string'||!owns(counts,model))return reject('unknown-model');
  const serial=owns(previous,name)&&owns(previous[name],slot)?previous[name][slot]:null;
  if(serial==null)continue;
  if(!Number.isSafeInteger(serial)||serial<1)return reject('invalid-assignment');
  const unit=bySerial.get(serial);
  // A deliberate model change releases the old unit. A matching saved
  // binding is authoritative and must never be silently swapped.
  if(!unit)return reject('missing-unit');
  if(unit.model!==model)continue;
  if(explicit.has(serial))continue;
  if(used.has(serial))return reject('duplicate-unit');
  assignments[name][slot]=serial;used.add(serial);
 }
 for(const {name,slot,model} of requested){
  if(model==null||assignments[name][slot]!==null)continue;
  const unit=pool.find(item=>item.model===model&&!used.has(item.serial));
  if(!unit)return reject('insufficient-stock');
  assignments[name][slot]=unit.serial;used.add(unit.serial);
 }
 return {ok:true,reason:null,assignments};
}

 // Store the exact committed deployment independently of mutable model choices.
 export function normalizeWeaponDeployment(value,issued,ledger){
  if(!value||value.run!==issued||!Number.isSafeInteger(issued)||issued<1||!ledger||!value.assignments)return null;
  const assignments=Object.fromEntries(names.map(name=>[name,{primary:null,secondary:null}]));
  const known=new Set(ledger.items.map(item=>item.serial)),used=new Set();
  for(const name of names)for(const slot of slots){
   const serial=value.assignments[name]?.[slot];
   if(serial==null)continue;
   if(!known.has(serial)||used.has(serial))return null;
   used.add(serial);assignments[name][slot]=serial;
  }
  return {run:issued,assignments};
 }
 export function deploymentSerials(deployment){
  return names.flatMap(name=>slots.map(slot=>deployment?.assignments?.[name]?.[slot])).filter(Number.isSafeInteger);
 }
 // A sale after settlement may release an obsolete prior binding, but may
 // not change the identity of any remaining owned item.
 export function pruneWeaponDeployment(deployment,ledger){
  if(!deployment)return null;
  const known=new Set(ledger.items.map(i=>i.serial));
  const assignments=Object.fromEntries(names.map(name=>[name,Object.fromEntries(slots.map(slot=>{
   const serial=deployment.assignments[name]?.[slot];return [slot,known.has(serial)?serial:null];
  }))]));
  return {...deployment,assignments};
 }
