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
 const requested=names.flatMap(name=>slots.map(slot=>({name,slot,model:owns(choices,name)&&owns(choices[name],slot)?choices[name][slot]:null})));
 const assignments=Object.fromEntries(names.map(name=>[name,{primary:null,secondary:null}]));
 const used=new Set();
 // Reserve existing valid assignments before filling any unbound slot.
 for(const {name,slot,model} of requested){
  if(model==null)continue;
  if(typeof model!=='string'||!owns(counts,model))return reject('unknown-model');
  const serial=owns(previous,name)&&owns(previous[name],slot)?previous[name][slot]:null;
  if(serial==null)continue;
  if(!Number.isSafeInteger(serial)||serial<1)return reject('invalid-assignment');
  const unit=bySerial.get(serial);
  // A deliberate model change releases the old unit. A matching saved
  // binding is authoritative and must never be silently swapped.
  if(!unit)return reject('missing-unit');
  if(unit.model!==model)continue;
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
