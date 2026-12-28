// Offline, authenticated format for the Tactical staging save collection.
// No I/O, credentials, database connection, scheduling or restore target.
// The eventual host operator must independently prove snapshot consistency,
// exclusive destination custody, key custody and an empty restore namespace.
import {createCipheriv,createDecipheriv,randomBytes} from 'node:crypto';
import {decodeStoredSnapshot,LIMIT} from './save-api.mjs';

const MAGIC=Buffer.from('SHADOWOPS-TACTICAL-STAGING-SAVE-1\0','ascii');
const IV_BYTES=12,TAG_BYTES=16;
export const MAX_BACKUP_BYTES=32*1024*1024;
const MAX_RECORDS=8192;
const SUBJECT=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const fields=(value,expected)=>value!==null&&typeof value==='object'&&!Array.isArray(value)&&
 Object.keys(value).sort().join(',')===expected;
const dateString=value=>typeof value==='string'&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString()===value;
const fail=()=>new Error('Tactical save backup rejected');
function requireKey(key){
 if(!Buffer.isBuffer(key)||key.length!==32)throw fail();
}
function checkedRows(rows,serialized){
 if(!Array.isArray(rows)||rows.length>MAX_RECORDS)throw fail();
 const seen=new Set(),result=[];
 let bytes=0;
 for(const row of rows){
  if(!fields(row,'_id,revision,snapshot_json,updated_at')||typeof row._id!=='string'||
     !SUBJECT.test(row._id)||seen.has(row._id)||typeof row.snapshot_json!=='string'||
     Buffer.byteLength(row.snapshot_json)>LIMIT||!decodeStoredSnapshot(row))throw fail();
  const updated=serialized?row.updated_at:(row.updated_at instanceof Date&&
    Number.isFinite(row.updated_at.getTime())?row.updated_at.toISOString():null);
  if(!dateString(updated))throw fail();
  const value={_id:row._id,revision:row.revision,snapshot_json:row.snapshot_json,updated_at:updated};
  // Account for JSON escaping and metadata, not just unescaped snapshot bytes.
  bytes+=Buffer.byteLength(JSON.stringify(value),'utf8')+1;
  if(bytes>MAX_BACKUP_BYTES-1024)throw fail();
  seen.add(row._id);result.push(value);
 }
 return result.sort((a,b)=>a._id<b._id?-1:a._id>b._id?1:0);
}
export function sealSaveBackup(rows,key,{now=()=>new Date()}={}){
 requireKey(key);
 const records=checkedRows(rows,false);
 const createdAt=now().toISOString();
 if(!dateString(createdAt))throw fail();
 const plaintext=Buffer.from(JSON.stringify({schema:1,createdAt,records}),'utf8');
 try{
  if(plaintext.length>MAX_BACKUP_BYTES)throw fail();
  const iv=randomBytes(IV_BYTES),cipher=createCipheriv('aes-256-gcm',key,iv,{authTagLength:TAG_BYTES});
  cipher.setAAD(MAGIC);
  const ciphertext=Buffer.concat([cipher.update(plaintext),cipher.final()]);
  return Buffer.concat([MAGIC,iv,cipher.getAuthTag(),ciphertext]);
 }finally{plaintext.fill(0);}
}
export function openSaveBackup(envelope,key){
 requireKey(key);
 const header=MAGIC.length+IV_BYTES+TAG_BYTES;
 if(!Buffer.isBuffer(envelope)||envelope.length<=header||envelope.length>header+MAX_BACKUP_BYTES||
    !envelope.subarray(0,MAGIC.length).equals(MAGIC))throw fail();
 let plaintext,partial,tail;
 try{
  const iv=envelope.subarray(MAGIC.length,MAGIC.length+IV_BYTES);
  const tag=envelope.subarray(MAGIC.length+IV_BYTES,header);
  const decipher=createDecipheriv('aes-256-gcm',key,iv,{authTagLength:TAG_BYTES});
  decipher.setAAD(MAGIC);decipher.setAuthTag(tag);
  // Never parse or return any bytes until authentication has succeeded.
  partial=decipher.update(envelope.subarray(header));tail=decipher.final();
  plaintext=Buffer.concat([partial,tail]);
  const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(plaintext));
  if(!fields(data,'createdAt,records,schema')||data.schema!==1||!dateString(data.createdAt))throw fail();
  const rows=checkedRows(data.records,true);
  return {createdAt:data.createdAt,records:rows.map(row=>({...row,updated_at:new Date(row.updated_at)}))};
 }catch{throw fail();}
 finally{plaintext?.fill(0);partial?.fill(0);tail?.fill(0);}
}
