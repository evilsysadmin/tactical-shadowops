import test from 'node:test';
import assert from 'node:assert/strict';
import {takeLaunchParams,launchSource,navigateWithParams,readFormCookie,rememberLaunch,launchUrl,FORM_COOKIE,PENDING_KEY} from '../src/launchParams.js';
const b64=s=>Buffer.from(s).toString('base64url');
function page({search='',cookie='',state=null,pending=null}={}){
 const store=new Map(pending?[[PENDING_KEY,JSON.stringify(pending)]]:[]);
 const replaced=[],assigned=[],cookies=[];
 const doc={documentElement:{dataset:{}},get cookie(){return cookie;},set cookie(v){cookies.push(v);}};
 const hist={state,replaceState(s,_,url){this.state=s;replaced.push(url);}};
 const loc={pathname:'/',hash:'',search,href:'https://staging.tactical.test/'+search,assign:url=>assigned.push(url)};
 const sessionStore={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 return {doc,hist,loc,store:sessionStore,map:store,replaced,assigned,cookies};
}
test('an old link with a query string is honoured and the address bar is cleaned',()=>{
 const p=page({search:'?shadowops=central&scenario=docks-v1&sidejob=rook-docks'});
 const params=takeLaunchParams({loc:p.loc,hist:p.hist,doc:p.doc,store:p.store});
 assert.equal(params.get('scenario'),'docks-v1');assert.equal(params.get('sidejob'),'rook-docks');
 assert.deepEqual(p.replaced,['/']);
 assert.equal(p.hist.state.launch,'shadowops=central&scenario=docks-v1&sidejob=rook-docks');
 assert.equal(p.doc.documentElement.dataset.launch,p.hist.state.launch);
});
test('the gate handoff cookie is read once, cleared, and wins over the local copy',()=>{
 const p=page({cookie:'a=b; '+FORM_COOKIE+'='+b64('scenario=lab-v1&campaign=black-ledger&stage=0'),pending:{at:Date.now(),query:'scenario=other'}});
 const params=takeLaunchParams({loc:p.loc,hist:p.hist,doc:p.doc,store:p.store});
 assert.equal(params.get('campaign'),'black-ledger');
 assert.match(p.cookies[0],/^__Host-shadowops_form=; .*Max-Age=0/);
 assert.equal(readFormCookie('x=1'),null);assert.equal(readFormCookie(FORM_COOKIE+'=@@@'),null);
});
test('a reload or back/forward keeps the state remembered by that history entry',()=>{
 const p=page({state:{launch:'scenario=bank-v1',other:1}});
 for(const type of ['reload','back_forward'])assert.equal(takeLaunchParams({loc:p.loc,hist:p.hist,doc:p.doc,store:p.store,type}).get('scenario'),'bank-v1',type);
 const visit=page({state:{launch:'scenario=bank-v1'}});
 assert.equal(takeLaunchParams({loc:visit.loc,hist:visit.hist,doc:visit.doc,store:visit.store,type:'navigate'}).has('scenario'),false,'a new visit to the bare URL starts clean');
 assert.equal(p.hist.state.other,1,'unrelated history state is preserved');
});
test('without the gate a fresh pending handoff is used once; a stale one is ignored',()=>{
 const now=1e6;
 const fresh=page({pending:{at:now-1000,query:'scenario=warehouse-v1'}});
 assert.equal(takeLaunchParams({loc:fresh.loc,hist:fresh.hist,doc:fresh.doc,store:fresh.store,now}).get('scenario'),'warehouse-v1');
 assert.equal(fresh.map.has(PENDING_KEY),false);
 const stale=page({pending:{at:now-120000,query:'scenario=warehouse-v1'}});
 assert.equal(takeLaunchParams({loc:stale.loc,hist:stale.hist,doc:stale.doc,store:stale.store,now}).has('scenario'),false);
 const plain=page();
 assert.equal(takeLaunchParams({loc:plain.loc,hist:plain.hist,doc:plain.doc,store:plain.store,now}).toString(),'','a fresh visit starts clean');
});
test('navigation posts the form to the gate and falls back to sessionStorage without it',async()=>{
 const gate=page(),posts=[];
 const viaGate=await navigateWithParams(new URLSearchParams('scenario=docks-v1'),{loc:gate.loc,store:gate.store,request:async(path,init)=>{posts.push([path,init]);return {type:'opaqueredirect',status:0};}});
 assert.equal(viaGate,'form');assert.deepEqual(gate.assigned,['/']);assert.equal(gate.map.has(PENDING_KEY),true,'a local copy survives a 303 without cookie');
 assert.equal(posts[0][0],'/');assert.equal(posts[0][1].method,'POST');assert.equal(posts[0][1].body,'scenario=docks-v1');
 assert.equal(posts[0][1].headers['Content-Type'],'application/x-www-form-urlencoded');assert.equal(posts[0][1].redirect,'manual');
 for(const request of [async()=>({type:'basic',status:405}),async()=>{throw Error('offline');}]){
  const local=page();
  assert.equal(await navigateWithParams(new URLSearchParams('scenario=lab-v1'),{loc:local.loc,store:local.store,request,now:5}),'session');
  assert.deepEqual(JSON.parse(local.map.get(PENDING_KEY)),{at:5,query:'scenario=lab-v1'});assert.deepEqual(local.assigned,['/']);
 }
});
test('in-place updates and URL building never write a query to the bar',()=>{
 const p=page({state:{launch:'scenario=a'}});
 rememberLaunch(new URLSearchParams('scenario=a&op=4821'),{hist:p.hist,doc:p.doc});
 assert.equal(p.hist.state.launch,'scenario=a&op=4821');assert.deepEqual(p.replaced,[undefined]);
 assert.equal(launchUrl(new URLSearchParams('scenario=a'),p.loc).href,'https://staging.tactical.test/?scenario=a');
});

test('the launch source tells a reload apart from back/forward and in-game navigation',()=>{
 const source=(opts,type='navigate')=>{const p=page(opts);takeLaunchParams({loc:p.loc,hist:p.hist,doc:p.doc,store:p.store,type});return launchSource();};
 assert.equal(source({state:{launch:'scenario=bank-v1'}},'reload'),'reload');
 assert.equal(source({state:{launch:'scenario=bank-v1'}},'back_forward'),'history');
 assert.equal(source({search:'?scenario=bank-v1'}),'url');
 assert.equal(source({pending:{query:'scenario=bank-v1',at:Date.now()}}),'session');
 assert.equal(source({}),'fresh');
});
