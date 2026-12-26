// Source-side preflight mirrors Infra's static archive allowlist.
// Never weaken Infra admission to accommodate an unexpected build output.
import {readdir,lstat,readFile} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {NOTES_PATH,NOTES_MAX_BYTES,validatePlayerNotes} from '../src/playerReleaseNotes.js';
const extensions=new Set(['.js','.css','.svg','.png','.woff2','.webp','.jpg','.jpeg','.wasm','.ico']);
export async function checkDistribution(root){
 const names=[];const rejected=[];let total=0;
 async function walk(path,prefix=''){
  for(const entry of await readdir(path,{withFileTypes:true})){
   const name=prefix+entry.name,full=join(path,entry.name);
   if(entry.isSymbolicLink()||/[\\:]/.test(name))throw Error('Unsafe distribution entry: '+name);
   if(entry.isDirectory()){
    if(!['assets','audio','audio/sfx'].includes(name)&&!(name==='art'||name.startsWith('art/')&&name.split('/').length<6&&name.split('/').slice(1).every(p=>/^[A-Za-z0-9][A-Za-z0-9_.-]*$/.test(p))))rejected.push(name+'/');
    await walk(full,name+'/');continue;
   }
   if(!entry.isFile()||!(name==='index.html'||name===NOTES_PATH||name==='audio/sfx/SOURCES.md'||name.startsWith('assets/')&&extensions.has(extname(name))||/^audio\/sfx\/[A-Za-z0-9][A-Za-z0-9_.-]*\.(wav|mp3)$/.test(name)||name.startsWith('art/')&&name.split('/').length<=6&&name.split('/').slice(1).every(p=>/^[A-Za-z0-9][A-Za-z0-9_.-]*$/.test(p))&&['.png','.webp','.jpg','.jpeg'].includes(extname(name)))){rejected.push(name);continue;}
   const stat=await lstat(full);
   if(name===NOTES_PATH){
    if(stat.size>NOTES_MAX_BYTES)throw Error('Player release notes exceed budget');
    const value=JSON.parse(await readFile(full,'utf8'));
    if(!validatePlayerNotes(value,process.env.VITE_SOURCE_SHA??process.env.GITHUB_SHA??value.source_sha))throw Error('Invalid player release notes');
   }
   if(stat.size>25*1024*1024)throw Error('Asset too large: '+name);
   names.push(name);total+=stat.size;
  }
 }
 await walk(root);
 if(root==='dist'&&process.env.GITHUB_ACTIONS==='true'&&/^[a-f0-9]{40}$/.test(process.env.GITHUB_SHA??'')&&!names.includes(NOTES_PATH))throw Error('Versioned build missing player release notes');
 if(rejected.length)throw Error('Unexpected distribution entries: '+rejected.slice(0,40).join(', '));
 // Infra also receives the CI-generated release.json receipt.
 if(names.length<2||names.length>299||total>50*1024*1024-256||!names.includes('index.html')||!names.some(n=>n.startsWith('assets/')&&n.endsWith('.js')))throw Error('Distribution violates staging size/count/runtime contract');
 return {files:names.length,bytes:total};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 console.log('TACTICAL_DIST_READY',await checkDistribution('dist'));
}
