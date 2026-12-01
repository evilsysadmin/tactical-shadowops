import {createServer} from 'node:http';
import {MongoClient} from 'mongodb';
import {healthHandler} from './health.js';

const {MONGO_HOST='mongo',MONGO_USER,MONGO_PASSWORD,MONGO_DATABASE='tactical_shadowops',PORT='8080'}=process.env;
if(!MONGO_USER||!MONGO_PASSWORD)throw Error('Missing Mongo credentials');
const uri='mongodb://'+encodeURIComponent(MONGO_USER)+':'+encodeURIComponent(MONGO_PASSWORD)+'@'+MONGO_HOST+':27017/?authSource=admin';
const client=new MongoClient(uri,{serverSelectionTimeoutMS:2000,connectTimeoutMS:2000,timeoutMS:2500});
const db=client.db(MONGO_DATABASE);
const server=createServer(healthHandler(()=>db.command({ping:1})));
server.listen(Number(PORT),'0.0.0.0');
let closing=false;
async function shutdown(){
 if(closing)return;closing=true;
 server.close();
 try{await client.close();}finally{process.exit(0);}
}
process.once('SIGTERM',shutdown);process.once('SIGINT',shutdown);
