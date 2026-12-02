import {createServer} from 'node:http';
import {MongoClient} from 'mongodb';
import {handleSaveRequest,LIMIT,PROOF} from './save-api.mjs';

const uri=process.env.TACTICAL_MONGODB_URI;
const credential=process.env.TACTICAL_SAVE_SERVICE_CREDENTIAL;
const port=Number(process.env.TACTICAL_SAVE_PORT||9280);
if(!uri||!PROOF.test(credential||'')||!Number.isInteger(port)||port<1||port>65535)throw Error('Missing or invalid Tactical staging configuration');
const client=new MongoClient(uri,{maxPoolSize:4,serverSelectionTimeoutMS:5000,retryWrites:true,readConcern:{level:'majority'},writeConcern:{w:'majority'}});
await client.connect();
const db=client.db('shadowops_tactical_staging');
await db.command({ping:1});
const collection=db.collection('saves');
const server=createServer({requestTimeout:15000,headersTimeout:10000},async(req,res)=>{
 if(req.method==='GET'&&req.url==='/readyz'){
  try{await db.command({ping:1});res.writeHead(200,{'Cache-Control':'no-store'});res.end('ready');}
  catch{res.writeHead(503,{'Cache-Control':'no-store'});res.end('not ready');}
  return;
 }
 try{
  const chunks=[];let bytes=0;
  for await(const chunk of req){
   bytes+=chunk.length;
   if(bytes>LIMIT){res.writeHead(413,{'Connection':'close','Cache-Control':'no-store'});res.end();return;}
   chunks.push(chunk);
  }
  const response=await handleSaveRequest(new Request('http://tactical-internal'+(req.url||'/'),{method:req.method,headers:req.headers,...(chunks.length?{body:Buffer.concat(chunks),duplex:'half'}:{})}),{collection,serviceCredential:credential});
  res.writeHead(response.status,Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
 }catch{if(!res.headersSent)res.writeHead(503,{'Cache-Control':'no-store'});res.end();}
});
server.listen(port,'0.0.0.0');
for(const signal of ['SIGTERM','SIGINT'])process.once(signal,()=>server.close(()=>void client.close().then(()=>process.exit(0))));
