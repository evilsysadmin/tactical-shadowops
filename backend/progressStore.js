// Internal persistence only. Callers must establish account ownership and
// validate game-domain claims before exposing this primitive through an API.
export const PROGRESS_SCHEMA_VERSION=1;
export const MAX_PROGRESS_BYTES=256*1024;
const sections=new Set(['economy','career','deployment','mission','campaign','contracts']);
const plain=value=>value!==null&&typeof value==='object'&&Object.getPrototypeOf(value)===Object.prototype;
const validKey=key=>key.length>0&&key.length<=128&&!/[.$\u0000]/.test(key)&&!['__proto__','constructor','prototype'].includes(key);
function validJson(value,depth=0){
 if(depth>32)return false;
 if(value===null||typeof value==='boolean'||typeof value==='string')return true;
 if(typeof value==='number')return Number.isFinite(value);
 if(Array.isArray(value))return value.length<=10000&&Array.from(value).every(v=>validJson(v,depth+1));
 return plain(value)&&Object.entries(value).every(([key,v])=>validKey(key)&&validJson(v,depth+1));
}
function validatedPayload(payload){
 if(!plain(payload)||Object.keys(payload).some(key=>!sections.has(key))||!validJson(payload))throw new TypeError('Invalid progress payload');
 const serialized=JSON.stringify(payload);
 if(Buffer.byteLength(serialized,'utf8')>MAX_PROGRESS_BYTES)throw new RangeError('Progress payload too large');
 return JSON.parse(serialized);
}
function requireAccount(accountId){
 if(typeof accountId!=='string'||!/^[A-Za-z0-9][A-Za-z0-9:_-]{0,127}$/.test(accountId))throw new TypeError('Invalid account ID');
}
export class ProgressIntegrityError extends Error{
 constructor(){super('Invalid stored progress');this.name='ProgressIntegrityError';this.code='PROGRESS_INTEGRITY';}
}
function publicRecord(doc){
 if(!doc)return null;
 try{
  if(doc.schemaVersion!==PROGRESS_SCHEMA_VERSION||!Number.isSafeInteger(doc.revision)||doc.revision<1||typeof doc.updatedAt!=='string'||new Date(doc.updatedAt).toISOString()!==doc.updatedAt)throw new ProgressIntegrityError();
  const progress=validatedPayload(doc.progress);
  return {schemaVersion:doc.schemaVersion,revision:doc.revision,progress,updatedAt:doc.updatedAt};
 }catch{throw new ProgressIntegrityError();}
}
export function createProgressStore(collection,{now=()=>new Date()}={}){
 return {
  async read(accountId){
   requireAccount(accountId);
   return publicRecord(await collection.findOne({_id:accountId}));
  },
  async write(accountId,expectedRevision,payload){
   requireAccount(accountId);
   if(!Number.isSafeInteger(expectedRevision)||expectedRevision<0||expectedRevision>=Number.MAX_SAFE_INTEGER)throw new RangeError('Invalid progress revision');
   const progress=validatedPayload(payload);
   const fields={schemaVersion:PROGRESS_SCHEMA_VERSION,revision:expectedRevision+1,progress,updatedAt:now().toISOString()};
   if(expectedRevision===0){
    try{await collection.insertOne({_id:accountId,...fields});}
    catch(error){if(error?.code===11000)return {accepted:false,reason:'conflict'};throw error;}
   }else{
    const result=await collection.updateOne({_id:accountId,revision:expectedRevision,schemaVersion:PROGRESS_SCHEMA_VERSION},{$set:fields});
    if(result.matchedCount!==1)return {accepted:false,reason:'conflict'};
   }
   return {accepted:true,record:publicRecord(fields)};
  }
 };
}
