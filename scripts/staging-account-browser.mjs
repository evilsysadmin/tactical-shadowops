import assert from 'node:assert/strict';
import {resolve,sep,extname} from 'node:path';
import {readFile} from 'node:fs/promises';
// Synthetic browser contract only; no live Identity, user data or secrets.
const host='https://staging.tactical.shadowops.dpdns.org';
const a='12345678-1234-4234-8234-123456789abc',b='12345678-1234-4234-9234-123456789abc';
const economy='tactical-shadowops:economy:v1',key=subject=>'tactical-account:'+subject+':'+economy;
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.wav':'audio/wav','.mp3':'audio/mpeg'};
async function waitForLaunch(page,predicate,timeout=30000){
 const end=Date.now()+timeout;
 for(;;){
  const value=await page.evaluate(()=>document.documentElement.dataset.launch).catch(()=>undefined);
  if(value!==undefined&&predicate(new URLSearchParams(value)))return;
  if(Date.now()>end)throw new Error('navigation state never matched: '+value+' url='+page.url()+' ready='+(await page.evaluate(()=>document.documentElement.dataset.tacticalReady+'/'+document.documentElement.dataset.sessionCheck).catch(()=>'?')));
  await page.waitForTimeout(100);
 }
}
// Free operations wait behind the hideout's gear.
async function openOperations(page){
 if(await page.locator('#free-operations').evaluate(e=>e.open))return;
 const gear=page.locator('#hub-gear');if(await gear.getAttribute('aria-expanded')!=='true')await gear.click();
 await page.locator('#free-operations > summary').click();
}
export async function assertStagingAccountBrowser(browser){
 const ctx=await browser.newContext({viewport:{width:1280,height:900}});
 let subject=a,available=true,first=true,releaseRead,cloudEnabled=false,denyRenewal=false,loads=0,writes=0;
 const running=process.env.GITHUB_SHA,versioned=/^[a-f0-9]{40}$/.test(running||'');
 let published=running,needsRenewal=false,expiredRead=false;const releaseEvents=[];
 let releaseExpiredRenewal=()=>{},expiredRenewalGate,expiredReadAt;
 const issuer='https://id-staging.shadowops.dpdns.org';
 const gate=new Promise(resolve=>{releaseRead=resolve;});
 const root=resolve('dist');
 try{
  await ctx.route('**/*',async route=>{
   const url=new URL(route.request().url());
   if(url.origin===issuer&&url.pathname==='/api/identity/token'){
    const headers={'Access-Control-Allow-Origin':host,'Access-Control-Allow-Credentials':'true','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'};
    if(route.request().method()==='OPTIONS'){await route.fulfill({status:204,headers});return;}
    releaseEvents.push('central-renew');
    await route.fulfill(denyRenewal?{headers,status:401,json:{error:'login-required'}}:{headers,json:{token:'synthetic-renewal-token'}});return;
   }
   if(url.origin!==host){await route.abort();return;}
   if(url.pathname==='/api/tactical/session'){
    releaseEvents.push('session');
    if(expiredRead&&route.request().method()==='GET'){await route.fulfill({json:{identity:'tactical',subject,expires_at:expiredReadAt}});return;}
    if(needsRenewal&&route.request().method()==='GET'){await route.fulfill({status:401,json:{error:'expired'}});return;}
    if(route.request().method()==='POST'){assert.equal(route.request().postDataJSON().token,'synthetic-renewal-token');needsRenewal=false;if(expiredRead){await expiredRenewalGate;expiredRead=false;}releaseEvents.push('session-renewed');}
    if(first){first=false;await gate;}
    await route.fulfill(available?{json:{identity:'tactical',subject,expires_at:Math.floor(Date.now()/1000)+110,...(cloudEnabled?{cloud_save:true}:{})}}:{status:503,json:{error:'unavailable'}});
    return;
   }
   if(url.pathname==='/release.json'){
    releaseEvents.push('release');if(needsRenewal){await route.fulfill({status:401,json:{error:'expired'}});return;}await route.fulfill(versioned?{json:{source_sha:published}}:{status:404,body:''});return;
   }
   if(url.pathname==='/api/tactical/save'){
    const headers={'Content-Type':'application/json','X-Tactical-Save-Subject':subject};
    if(route.request().method()==='GET'){loads++;await route.fulfill({headers,body:JSON.stringify({status:'empty',revision:0})});}
    else{writes++;await route.fulfill({headers,body:JSON.stringify({status:'saved',revision:1})});}
    return;
   }
   // Model the gate's form POST navigation (shadowops-infra#1165): 303 back
   // to the clean path with a one-shot handoff cookie; none when signed out.
   if(url.pathname==='/'&&route.request().method()==='POST'){
    releaseEvents.push('form-post');
    assert.equal(route.request().headers()['content-type'],'application/x-www-form-urlencoded');
    const handoff=needsRenewal?{}:{'Set-Cookie':'__Host-shadowops_form='+Buffer.from(route.request().postData()??'').toString('base64url')+'; Path=/; Secure; SameSite=Strict; Max-Age=30'};
    await route.fulfill({status:303,headers:{Location:'/','Cache-Control':'no-store',...handoff}});return;
   }
   // Model the protected document gate as well as the session endpoint:
   // post-navigation boot recovery alone cannot pass this regression.
   if(route.request().isNavigationRequest()&&url.pathname==='/'&&releaseEvents.includes('form-post')){
    releaseEvents.push('warehouse-document');
    if(needsRenewal){await route.fulfill({status:401,contentType:'text/html',body:'<h1>Tu cuenta ShadowOps ID</h1>'});return;}
   }
   const path=resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
   if(!path.startsWith(root+sep)){await route.abort();return;}
   try{await route.fulfill({body:await readFile(path),contentType:types[extname(path)]||'application/octet-stream'});}
   catch{await route.fulfill({status:404,body:''});}
  });
  const page=await ctx.newPage();
  await page.addInitScript(({economy})=>{if(localStorage.getItem(economy)===null)localStorage.setItem(economy,'legacy-must-not-be-claimed');},{economy});
  await page.goto(host+'/',{waitUntil:'domcontentloaded'});
  assert.equal(await page.locator('body').evaluate(el=>el.inert),true);
  assert.equal(await page.locator('#mission-selection').isVisible(),false);
  releaseRead();
  await page.locator('#mission-selection').waitFor({state:'visible',timeout:30000});
  assert.equal(await page.locator('html').getAttribute('data-tactical-ready'),'true');
  if(versioned){
   await page.waitForFunction(()=>document.documentElement.dataset.releaseCheck==='current');
   assert.ok(await page.locator('#release-notice').isHidden());
   published=running==='f'.repeat(40)?'e'.repeat(40):'f'.repeat(40);
   releaseEvents.length=0;
   await page.clock.setFixedTime(new Date(Date.now()+16000));
   await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
   await page.locator('#release-notice').waitFor({state:'visible',timeout:15000});
   assert.equal(await page.locator('html').getAttribute('data-published-sha'),published);
   assert.ok(releaseEvents.indexOf('session')>=0&&releaseEvents.indexOf('session')<releaseEvents.indexOf('release'),'authenticated release check follows session verification');
   await page.locator('#release-notice').getByRole('button',{name:'Más tarde'}).click();
   assert.ok(await page.locator('#release-notice').isHidden());
   // Android may restore a suspended document with pageshow instead of focus.
   const resumed=running==='d'.repeat(40)?'c'.repeat(40):'d'.repeat(40);
   published=resumed;needsRenewal=true;releaseEvents.length=0;
   await page.clock.setFixedTime(new Date(Date.now()+32000));
   await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));
   await page.locator('#release-notice').waitFor({state:'visible',timeout:15000});
   assert.equal(await page.locator('html').getAttribute('data-published-sha'),resumed);
   assert.ok(releaseEvents.includes('central-renew')&&releaseEvents.indexOf('session-renewed')>=0&&releaseEvents.indexOf('session-renewed')<releaseEvents.indexOf('release'),'resumed release check follows actual session renewal');
   await page.locator('#release-notice').getByRole('button',{name:'Más tarde'}).click();
   published=running;releaseEvents.length=0;
   await page.clock.setFixedTime(new Date(Date.now()+48000));
   await page.evaluate(()=>window.dispatchEvent(new Event('online')));
   await page.waitForFunction(()=>document.documentElement.dataset.releaseCheck==='current');
   assert.ok(releaseEvents.indexOf('session')>=0&&releaseEvents.indexOf('session')<releaseEvents.indexOf('release'));
   await page.clock.setFixedTime(new Date());
  }
  // A map switch must renew an expired edge cookie before document navigation.
  // The account-scoped wallet and selected URL must survive the reload.
  const beforeMap=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key(a));
  assert.equal(await page.locator('#free-operations').evaluate(e=>e.open),false);
  await openOperations(page);
  assert.ok(await page.locator('#select-warehouse').isVisible());
  needsRenewal=true;releaseEvents.length=0;
  // The clock stays frozen since the release checks: bring it up to date before
  // each switch, or a slow runner makes a fresh receipt look too long-lived.
  await page.clock.setFixedTime(new Date());
  await page.locator('#select-warehouse').click();
  await waitForLaunch(page,params=>params.get('scenario')==='warehouse-v1');
  assert.equal(new URL(page.url()).search,'','the address bar stays clean');
  await page.locator('#mission-selection').waitFor({state:'visible',timeout:30000});
  await page.waitForFunction(()=>document.documentElement.dataset.tacticalReady==='true'&&document.querySelector('#select-warehouse')?.getAttribute('aria-pressed')==='true');
  assert.equal(await page.locator('#select-warehouse').getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('html').getAttribute('data-tactical-ready'),'true');
  assert.ok(releaseEvents.includes('central-renew')&&releaseEvents.includes('session-renewed'));
  assert.ok(releaseEvents.indexOf('session-renewed')<releaseEvents.indexOf('warehouse-document'),'renewal precedes protected map document request');
  assert.equal((await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key(a))).balance,beforeMap.balance);
  await openOperations(page);
  await page.clock.setFixedTime(new Date());
  await page.locator('#select-black-envelope').click();
  await waitForLaunch(page,params=>!params.has('scenario'));
  await page.waitForFunction(()=>document.documentElement.dataset.tacticalReady==='true'&&document.querySelector('#select-black-envelope')?.getAttribute('aria-pressed')==='true');
  await page.locator('#mission-selection').waitFor({state:'visible',timeout:30000});
  // A deploy outage must not destroy the live mission or grant access after expiry.
  await openOperations(page);
  await page.locator('#open-briefing').click();
  await page.locator('#briefing-prepare').click();
  await page.locator('#deploy-squad').click();
  await page.waitForFunction(()=>document.body.dataset.deployment==='deployed');
  await page.locator('#game').waitFor({state:'visible'});
  await page.evaluate(()=>{window.__tacticalSessionContinuity='same-document';});
  // A stale 200 receipt is not a valid lease or a permanent logout.
  // Earlier release tests freeze the browser clock; use the client clock, not the runner clock.
  await page.clock.setFixedTime(new Date());
  expiredReadAt=await page.evaluate(()=>Math.floor(Date.now()/1000)-1);
  expiredRead=true;expiredRenewalGate=new Promise(resolve=>{releaseExpiredRenewal=resolve;});releaseEvents.length=0;
  // A focus that lands while the periodic check is under way shares that check
  // and its still valid receipt, so come back to the foreground until it bites.
  await page.waitForFunction(()=>{
   const {sessionCheck,sessionLastFailure}=document.documentElement.dataset;
   if(sessionCheck==='suspended'&&sessionLastFailure==='read-receipt-expired')return true;
   window.dispatchEvent(new Event('focus'));return false;
  },null,{timeout:15000,polling:250});
  assert.equal(await page.getByRole('button',{name:'Comprobar ahora'}).count(),0,'automatic recovery is silent while the lease remains locked');
  assert.equal(await page.locator('body').evaluate(el=>el.inert),true);
  assert.ok(await page.locator('#game').isHidden());
  releaseExpiredRenewal();
  await page.locator('#game').waitFor({state:'visible',timeout:15000});
  assert.equal(await page.evaluate(()=>window.__tacticalSessionContinuity),'same-document');
  assert.equal(await page.locator('html').getAttribute('data-session-check'),'verified');
  assert.equal(await page.locator('html').getAttribute('data-session-last-failure'),'read-receipt-expired');
  assert.ok(releaseEvents.includes('central-renew')&&releaseEvents.includes('session-renewed'));
  available=false;
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  await page.waitForFunction(()=>document.documentElement.dataset.sessionCheck==='retrying');
  assert.ok(await page.locator('#game').isVisible());
  const expiry=Number(await page.locator('html').getAttribute('data-session-expires-at'));
  await page.clock.setFixedTime(new Date(expiry*1000+1000));
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  await page.getByRole('heading',{name:'No se ha podido verificar la sesión'}).waitFor({state:'visible'});
  assert.equal(await page.locator('body').evaluate(el=>el.inert),true);
  assert.ok(await page.locator('#game').isHidden());
  const pausedPhase=await page.locator('#mission-phase').textContent();
  await page.evaluate(()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space',bubbles:true})));
  assert.equal(await page.locator('#mission-phase').textContent(),pausedPhase);
  await page.clock.setFixedTime(new Date());
  available=true;
  // Automatic retry may restore the session while Playwright is trying to
  // click the manual retry button. Both are legitimate recovery paths.
  // Never swallow other errors or accept a recovery without the assertions below.
  const retry=page.getByRole('button',{name:'Comprobar ahora'});
  if(await retry.isVisible()){
   try{await retry.click({timeout:3000});}
   catch(error){if(error.name!=='TimeoutError')throw error;
    await page.waitForFunction(()=>document.documentElement.dataset.sessionCheck==='verified'&&!document.body.inert,null,{timeout:15000});
   }
  }
  await page.locator('#game').waitFor({state:'visible',timeout:15000});
  assert.equal(await page.evaluate(()=>window.__tacticalSessionContinuity),'same-document');
  assert.equal(await page.locator('html').getAttribute('data-session-check'),'verified');
  assert.equal(await page.locator('body').evaluate(el=>el.inert),false);
  assert.equal(await page.locator('#mission-phase').textContent(),pausedPhase);
  const firstWallet=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key(a));
  assert.equal(firstWallet.version,1);
  assert.equal(await page.evaluate(key=>localStorage.getItem(key),economy),'legacy-must-not-be-claimed');
  await page.evaluate(({key,value})=>localStorage.setItem(key,JSON.stringify({...value,balance:987})),{key:key(a),value:firstWallet});
  // Receipts are issued with the runner's clock and may outlive the browser's by
  // 15 seconds at most; a clock frozen earlier would reject them on a slow runner.
  const syncedReload=async()=>{await page.clock.setFixedTime(new Date());await page.reload({waitUntil:'domcontentloaded'});};
  subject=b;
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  await page.getByRole('heading',{name:'Sesión de Tactical no disponible'}).waitFor({state:'visible'});
  assert.ok(await page.locator('#mission-selection').isHidden());
  assert.equal(await page.locator('html').getAttribute('data-tactical-ready'),null);
  assert.equal(await page.locator('body').evaluate(el=>el.inert),true);
  assert.equal(await page.locator('body').evaluate(el=>getComputedStyle(el).display),'none');
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  assert.equal(await page.getByRole('heading',{name:'Sesión de Tactical no disponible'}).count(),1);
  await syncedReload();
  await page.locator('#mission-selection').waitFor({state:'visible',timeout:30000});
  assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).balance,key(a)),987);
  assert.notEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).balance,key(b)),987);
  available=false;
  await syncedReload();
  await page.getByRole('heading',{name:'Sesión de Tactical no disponible'}).waitFor({state:'visible'});
  assert.ok(await page.locator('#mission-selection').isHidden());
  assert.equal(loads,0);assert.equal(writes,0);
  available=true;cloudEnabled=true;
  await syncedReload();
  await page.getByRole('heading',{name:'Partida de Tactical'}).waitFor({state:'visible'});
  assert.ok(await page.locator('#mission-selection').isHidden());
  assert.equal(loads,1);assert.equal(writes,0);
  await page.getByRole('button',{name:'Jugar solo en local'}).click();
  await page.locator('#mission-selection').waitFor({state:'visible',timeout:30000});
  assert.equal(writes,0);
  await syncedReload();
  await page.getByRole('button',{name:'Subir partida local'}).click();
  await page.locator('#mission-selection').waitFor({state:'visible',timeout:30000});
  assert.equal(loads,2);assert.equal(writes,1);
  // A repeated central denial is actionable, not a never-ending background retry.
  await page.waitForFunction(()=>document.documentElement.dataset.tacticalReady==='true');
  needsRenewal=true;denyRenewal=true;releaseEvents.length=0;
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  await page.getByRole('heading',{name:'Sesión de Tactical no disponible'}).waitFor({state:'visible'});
  assert.ok(await page.getByRole('link',{name:'Entrar con ShadowOps ID'}).isVisible());
  assert.equal(await page.locator('html').getAttribute('data-session-last-failure'),'central-http-401');
  assert.equal(releaseEvents.filter(event=>event==='central-renew').length,2);
  assert.equal(await page.locator('body').evaluate(el=>el.inert),true);
  console.log('Staging synthetic browser account isolation, unavailable-session and cloud opt-in checks passed');
 }finally{releaseRead();releaseExpiredRenewal();await ctx.close();}
}
