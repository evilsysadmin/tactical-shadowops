import {randomBytes} from 'node:crypto';
import {createRequire} from 'node:module';
import {LIMIT,handleSaveRequest} from '../server/save-api.mjs';
// `make db`: the development server plays the account and the gateway, and the
// saves go to a Mongo of your own through the same code the real service runs.
// It answers on loopback only and never takes part in a build.
export const LOCAL_SUBJECT='00000000-0000-4000-8000-000000000001';
export const LEASE=120;
const send=(res,status,value)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','X-Tactical-Save-Subject':LOCAL_SUBJECT});res.end(typeof value==='string'?value:JSON.stringify(value));};
async function bodyOf(req){
 const chunks=[];let bytes=0;for await(const chunk of req){bytes+=chunk.length;if(bytes>LIMIT)return null;chunks.push(chunk);}return Buffer.concat(chunks);
}
export function localAccount(collection,{now=()=>Math.floor(Date.now()/1000)}={}){
 const serviceCredential='tsc1_'+randomBytes(32).toString('base64url');
 return async(req,res,next)=>{
  const path=(req.url??'').split('?')[0];
  if(path==='/api/tactical/session')return send(res,200,{identity:'tactical',subject:LOCAL_SUBJECT,expires_at:now()+LEASE,cloud_save:true});
  if(path!=='/api/tactical/save')return next();
  const body=await bodyOf(req);if(!body)return send(res,413,{error:'too_large'});
  const headers={authorization:'Bearer '+serviceCredential,'x-tactical-subject':LOCAL_SUBJECT,...(req.headers['content-type']?{'content-type':req.headers['content-type']}:{})};
  const answer=await handleSaveRequest(new Request('http://local/api/save',{method:req.method,headers,...(body.length?{body}:{})}),{collection,serviceCredential});
  send(res,answer.status,await answer.text());
 };
}
export function localAccountPlugin(uri){
 return {name:'local-account',apply:'serve',async configureServer(server){
  const {MongoClient}=createRequire(new URL('../server/package.json',import.meta.url))('mongodb'),client=new MongoClient(uri,{serverSelectionTimeoutMS:20000});
  await client.connect();server.httpServer?.once('close',()=>void client.close());
  server.middlewares.use(localAccount(client.db('tactical_local').collection('saves')));
  server.config.logger.info('  Partidas en Mongo: '+uri);
 }};
}
