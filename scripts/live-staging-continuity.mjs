// Local operator acceptance only. Never run with a personal account or in CI.
import {chromium} from 'playwright';
import {setTimeout as sleep} from 'node:timers/promises';
const HOST='https://staging.tactical.shadowops.dpdns.org';
const ISSUER='https://id-staging.shadowops.dpdns.org';
const SHA=/^[a-f0-9]{40}$/;
const SUBJECT=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const subject=process.env.TACTICAL_SYNTHETIC_SUBJECT;
const duration=Number(process.env.TACTICAL_PROBE_SECONDS||600);
const started=Date.now();
let browser,phase='setup',samples=0,failures=0,baseline=null,changedAt=null,latest=null;
const counts={};
let postCounts={};
function log(event,fields={}){console.log(JSON.stringify({event,at:new Date().toISOString(),phase,...fields}));}
function endpoint(url,method){
 try{
  const u=new URL(url);
  if(u.origin===HOST&&u.pathname==='/api/tactical/session'&&['GET','POST'].includes(method))return 'session-'+method;
  if(u.origin===HOST&&u.pathname==='/release.json'&&method==='GET')return 'release-GET';
  if(u.origin===ISSUER&&u.pathname==='/api/identity/token'&&method==='POST')return 'renew-POST';
 }catch{}
 return null;
}
async function sample(page){
 if(new URL(page.url()).origin!==HOST)return {kind:'navigation'};
 try{
  return await page.evaluate(async ({expected})=>{
   const read=async path=>{
    try{
     const response=await fetch(path,{credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8000)});
     if(!response.ok)return {status:response.status};
     const raw=await response.text();
     if(raw.length>8192)return {status:response.status,invalid:true};
     try{return {status:response.status,data:JSON.parse(raw)};}catch{return {status:response.status,invalid:true};}
    }catch{return {status:0};}
   };
   const [session,release]=await Promise.all([read('/api/tactical/session'),read('/release.json')]);
   const same=session.data?.identity==='tactical'&&session.data?.subject===expected;
   const validExpiry=Number.isSafeInteger(session.data?.expires_at)&&session.data.expires_at>Date.now()/1000;
   const revision=release.data?.source_sha;
   return {kind:'sample',session:session.status,release:release.status,
    sameSubject:!!same,validExpiry,
    subjectMismatch:session.status===200&&session.data?.subject!==expected,
    sha:typeof revision==='string'&&/^[a-f0-9]{40}$/.test(revision)?revision:null,
    uiReady:document.documentElement.dataset.tacticalReady==='true',
    mission:document.body?.dataset.deployment==='deployed'&&!!document.querySelector('#game')&&getComputedStyle(document.querySelector('#game')).display!=='none'&&!document.body.inert,
    sameDocument:globalThis.__tacticalContinuityProbe===true,
    uiSession:['verified','retrying','suspended','blocked'].includes(document.documentElement.dataset.sessionCheck)?document.documentElement.dataset.sessionCheck:'unknown'};
  },{expected:subject});
 }catch{return {kind:'navigation-or-transport'};}
}
function healthy(row){return row.kind==='sample'&&row.session===200&&row.release===200&&row.sameSubject&&row.validExpiry&&SHA.test(row.sha||'')&&row.uiReady&&row.mission&&row.uiSession==='verified';}
try{
 if(process.env.CI||process.env.TACTICAL_SYNTHETIC_ONLY!=='yes'||!SUBJECT.test(subject||'')||!Number.isInteger(duration)||duration<180||duration>1200)throw Error('configuration');
 browser=await chromium.launch({headless:false});
 const context=await browser.newContext({acceptDownloads:false});
 const page=await context.newPage();
 context.on('response',response=>{
  if(phase==='setup')return;
  const name=endpoint(response.url(),response.request().method());
  if(!name)return;
  const status=response.status();
  const key=name+':'+status;
  counts[key]=(counts[key]||0)+1;
  if(phase==='post-release')postCounts[key]=(postCounts[key]||0)+1;
  log('http',{endpoint:name,status});
 });
 context.on('requestfailed',request=>{
  if(phase==='setup')return;
  const name=endpoint(request.url(),request.method());
  if(name){counts[name+':transport']=(counts[name+':transport']||0)+1;log('transport',{endpoint:name});}
 });
 await page.goto(HOST+'/',{waitUntil:'domcontentloaded'});
 log('operator-login',{instruction:'Use only the dedicated synthetic staging account and deploy a disposable mission; no credentials are collected.'});
 const loginDeadline=Date.now()+180000;
 while(Date.now()<loginDeadline){
  const row=await sample(page);
  if(row.subjectMismatch)throw Error('subject-mismatch');
  if(healthy(row)){baseline=row.sha;latest=baseline;break;}
  await sleep(3000);
 }
 if(!baseline)throw Error('baseline-unavailable');
 await page.evaluate(()=>{globalThis.__tacticalContinuityProbe=true;});
 phase='observe';
 log('baseline',{sha:baseline,instruction:'Start a normal protected reconciliation now, outside this browser. Keep this browser open.'});
 const deadline=Date.now()+duration*1000;
 while(Date.now()<deadline){
  const row=await sample(page);
  samples++;
  if(row.subjectMismatch)throw Error('subject-mismatch');
  const ok=healthy(row)&&row.sameDocument===true;
  if(!ok)failures++;
  if(ok&&row.sha!==latest){
   latest=row.sha;changedAt=Date.now();phase='post-release';postCounts={};
   log('release-changed',{sha:latest});
  }
  log('sample',{...row,healthy:ok});
  if(changedAt&&Date.now()-changedAt>=90000)break;
  await sleep(5000);
 }
 const observed=!!changedAt&&latest!==baseline&&Date.now()-changedAt>=90000;
 const renewal=(postCounts['renew-POST:200']||0)>0&&(postCounts['session-POST:200']||0)>0;
 const passed=observed&&renewal&&failures===0&&samples>=2;
 log('result',{baseline,latest,observed,renewal,samples,failures,httpCounts:counts,postReleaseHttpCounts:postCounts,passed,elapsedSeconds:Math.round((Date.now()-started)/1000)});
 if(!passed)process.exitCode=1;
}catch(error){
 const allowed=['configuration','subject-mismatch','baseline-unavailable'];
 log('blocked',{reason:allowed.includes(error.message)?error.message:'probe-unavailable'});
 process.exitCode=1;
}finally{await browser?.close();}
