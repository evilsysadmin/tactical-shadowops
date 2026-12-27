// Optional informational metadata; the release receipt remains authoritative.
export const NOTES_PATH='release-notes.json';
export const NOTES_MAX_BYTES=4096, NOTES_MAX_ITEMS=12;
const kinds=new Set(['new','improvement','fix']);
const shaPattern=/^[a-f0-9]{40}$/;
const idPattern=/^[a-z0-9][a-z0-9-]{0,63}$/;
const exactKeys=(value,keys)=>value!==null&&typeof value==='object'&&!Array.isArray(value)
 &&Object.keys(value).length===keys.length&&keys.every(key=>Object.hasOwn(value,key));

export function validatePlayerNotes(value,sha){
 if(!shaPattern.test(sha)||!exactKeys(value,['schema','source_sha','entries'])
  ||value.schema!==1||value.source_sha!==sha||!Array.isArray(value.entries)
  ||value.entries.length>NOTES_MAX_ITEMS)return null;
 const seen=new Set(),entries=[];
 for(const row of value.entries){
  if(!exactKeys(row,['id','kind','text'])||typeof row.id!=='string'||!idPattern.test(row.id)||seen.has(row.id)
   ||!kinds.has(row.kind)||typeof row.text!=='string'||row.text!==row.text.trim()
   ||Array.from(row.text).length<1||Array.from(row.text).length>160||/[<>\p{C}]/u.test(row.text)||row.text.includes('://'))return null;
  seen.add(row.id);entries.push({id:row.id,kind:row.kind,text:row.text});
 }
 return entries;
}

export function newPlayerNotes(entries,known){
 const ids=new Set(known.map(row=>row.id));
 return entries.filter(row=>!ids.has(row.id));
}

async function boundedBody(response,expected){
 if(!response.body||typeof response.body.getReader!=='function')return null;
 const reader=response.body.getReader();const bytes=new Uint8Array(expected);let length=0;
 try{
  while(true){
   const {done,value}=await reader.read();
   if(done)break;
   if(!(value instanceof Uint8Array)||length+value.byteLength>expected)return null;
   bytes.set(value,length);length+=value.byteLength;
  }
  return length===expected?bytes:null;
 }finally{await reader.cancel().catch(()=>{});}
}

export async function readPlayerNotes(receipt,request=fetch){
 try{
  const file=receipt?.files?.[NOTES_PATH];
  if(!exactKeys(file,['sha256','bytes'])||typeof file.sha256!=='string'||!/^[a-f0-9]{64}$/.test(file.sha256)
   ||!Number.isInteger(file.bytes)||file.bytes<1||file.bytes>NOTES_MAX_BYTES||!globalThis.crypto?.subtle)return [];
  const response=await request('./'+NOTES_PATH,{cache:'no-store',credentials:'same-origin',redirect:'error',signal:AbortSignal.timeout(3000)});
  if(!response.ok||response.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')return [];
  const bytes=await boundedBody(response,file.bytes);
  if(!bytes)return [];
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
  if(digest!==file.sha256)return [];
  const value=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  return validatePlayerNotes(value,receipt.source_sha)??[];
 }catch{return [];}
}
