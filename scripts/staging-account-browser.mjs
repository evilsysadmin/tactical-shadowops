import assert from 'node:assert/strict';
import {resolve,sep,extname} from 'node:path';
import {readFile} from 'node:fs/promises';
// Synthetic browser contract only; no live Identity, user data or secrets.
const host='https://staging.tactical.shadowops.dpdns.org';
const a='12345678-1234-4234-8234-123456789abc',b='12345678-1234-4234-9234-123456789abc';
const economy='tactical-shadowops:economy:v1',key=subject=>'tactical-account:'+subject+':'+economy;
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.wav':'audio/wav','.mp3':'audio/mpeg'};
export async function assertStagingAccountBrowser(browser){
 const ctx=await browser.newContext({viewport:{width:1280,height:900}});
 let subject=a,available=true,first=true,releaseRead,cloudEnabled=false,loads=0,writes=0;
 const running=process.env.GITHUB_SHA,versioned=/^[a-f0-9]{40}$/.test(running||'');
 let published=running;const releaseEvents=[];
 const gate=new Promise(resolve=>{releaseRead=resolve;});
 const root=resolve('dist');
 try{
  await ctx.route('**/*',async route=>{
   const url=new URL(route.request().url());
   if(url.origin!==host){await route.abort();return;}
   if(url.pathname==='/api/tactical/session'){
    releaseEvents.push('session');
    if(first){first=false;await gate;}
    await route.fulfill(available?{json:{identity:'tactical',subject,expires_at:Math.floor(Date.now()/1000)+110,...(cloudEnabled?{cloud_save:true}:{})}}:{status:503,json:{error:'unavailable'}});
    return;
   }
   if(url.pathname==='/release.json'){
    releaseEvents.push('release');await route.fulfill(versioned?{json:{source_sha:published}}:{status:404,body:''});return;
   }
   if(url.pathname==='/api/tactical/save'){
    const headers={'Content-Type':'application/json','X-Tactical-Save-Subject':subject};
    if(route.request().method()==='GET'){loads++;await route.fulfill({headers,body:JSON.stringify({status:'empty',revision:0})});}
    else{writes++;await route.fulfill({headers,body:JSON.stringify({status:'saved',revision:1})});}
    return;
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
   await page.clock.setFixedTime(new Date());
  }
  const firstWallet=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key(a));
  assert.equal(firstWallet.version,1);
  assert.equal(await page.evaluate(key=>localStorage.getItem(key),economy),'legacy-must-not-be-claimed');
  await page.evaluate(({key,value})=>localStorage.setItem(key,JSON.stringify({...value,balance:987})),{key:key(a),value:firstWallet});
  subject=b;
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  await page.getByRole('heading',{name:'Sesión de Tactical no disponible'}).waitFor({state:'visible'});
  assert.ok(await page.locator('#mission-selection').isHidden());
  assert.equal(await page.locator('html').getAttribute('data-tactical-ready'),null);
  assert.equal(await page.locator('body').evaluate(el=>el.inert),true);
  assert.equal(await page.locator('body').evaluate(el=>getComputedStyle(el).display),'none');
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  assert.equal(await page.getByRole('heading',{name:'Sesión de Tactical no disponible'}).count(),1);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('#mission-selection').waitFor({state:'visible',timeout:30000});
  assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).balance,key(a)),987);
  assert.notEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).balance,key(b)),987);
  available=false;
  await page.reload({waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:'Sesión de Tactical no disponible'}).waitFor({state:'visible'});
  assert.ok(await page.locator('#mission-selection').isHidden());
  assert.equal(loads,0);assert.equal(writes,0);
  available=true;cloudEnabled=true;
  await page.reload({waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:'Partida de Tactical'}).waitFor({state:'visible'});
  assert.ok(await page.locator('#mission-selection').isHidden());
  assert.equal(loads,1);assert.equal(writes,0);
  await page.getByRole('button',{name:'Jugar solo en local'}).click();
  await page.locator('#mission-selection').waitFor({state:'visible',timeout:30000});
  assert.equal(writes,0);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:'Subir partida local'}).click();
  await page.locator('#mission-selection').waitFor({state:'visible',timeout:30000});
  assert.equal(loads,2);assert.equal(writes,1);
  console.log('Staging synthetic browser account isolation, unavailable-session and cloud opt-in checks passed');
 }finally{releaseRead();await ctx.close();}
}
