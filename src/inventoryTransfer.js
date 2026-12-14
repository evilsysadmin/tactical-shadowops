// Generic fictional game inventory transfer. A source owns uniquely identified
// objects; a preview partitions those same objects without generating any.
const idOk=id=>typeof id==='string'&&id.length>0&&id.length<=128;
const validItem=item=>item&&idOk(item.id)&&Number.isSafeInteger(item.load)&&item.load>=0;
export function inventoryTransferPlan(source,selected,freeLoad){
 const reject=reason=>({ok:false,reason});
 if(!Array.isArray(source)||!Array.isArray(selected)||!Number.isSafeInteger(freeLoad)||freeLoad<0)return reject('invalid');
 if(source.length>1024||selected.length>1024||!source.every(validItem))return reject('invalid');
 const ids=new Set(source.map(item=>item.id)),wanted=new Set(selected);
 if(ids.size!==source.length||wanted.size!==selected.length||selected.some(id=>!idOk(id)||!ids.has(id)))return reject('invalid-selection');
 if(wanted.size===0)return reject('empty');
 const taken=[],remaining=[];let load=0;
 for(const item of source){
  if(wanted.has(item.id)){
   if(item.load>freeLoad-load)return reject('capacity');
   load+=item.load;taken.push({...item});
  }else remaining.push({...item});
 }
 return {ok:true,reason:null,taken,remaining,load,freeLoad:freeLoad-load};
}
// Safe UI projection: never expose hidden source metadata or condition.
export function inventoryTransferPreview(source){
 return Array.isArray(source)&&source.every(validItem)?source.map(({id,label,load})=>({id,label:typeof label==='string'?label:id,load})):[];
}
