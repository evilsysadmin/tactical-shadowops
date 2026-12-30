import {assertStagingAccountBrowser} from './staging-account-browser.mjs';
import {nexoUsedUnit} from '../src/vendorStock.js';
import {createBrowserEvidence} from './browser-evidence.mjs';
import {sampleCombatCamera,assertStableCombatCamera} from './combat-camera-probe.mjs';
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {PLAYER_RELEASE_JOURNAL} from '../src/playerReleaseJournal.js';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {DEFAULT_SPRITE_BASE,SHEETS,spriteUrl} from '../src/sprites.js';
import {DEFAULT_MARKET_ART} from '../src/art.js';
import {DEFAULT_DEPOT_ART_URL} from '../src/depotArt.js';
// Navigation state lives in history.state (clean URL); read it like a URL.
// The scenario list waits behind the hideout gear.
async function openFreeOperations(page){
 const list=page.locator('#free-operations'),gear=page.locator('#hub-gear'),isOpen=()=>list.evaluate(e=>e.open);
 // A scenario in the address opens the list by itself while the page starts up.
 await page.waitForFunction(()=>document.readyState==='complete'&&!!document.getElementById('hub-gear'));
 for(let tries=0;!await isOpen();tries++){
  try{if(await gear.getAttribute('aria-expanded')!=='true')await gear.click({timeout:3000});if(!await isOpen())await list.locator('> summary').click({timeout:3000});}
  catch(error){if(tries===4)throw error;}
 }
}
const launchOf=async target=>new URLSearchParams(await target.evaluate(()=>document.documentElement.dataset.launch??'').catch(()=>null)??'');
// Nexo sells used guns: their price follows the state of today's unit, so the
// counter is checked against the saved wallet instead of a fixed figure.
async function assertMarketBalance(target){
 const balance=await target.evaluate(()=>JSON.parse(localStorage.getItem('tactical-shadowops:economy:v1')).balance);
 assert.ok(Number.isSafeInteger(balance)&&balance>=0);assert.match(await target.locator('#market-status').textContent(),new RegExp('(?:^|\\D)'+balance+' €'));
}
async function waitForLaunch(target,predicate,timeout=60000){
 const end=Date.now()+timeout;
 for(;;){
  const params=await target.evaluate(()=>document.documentElement.dataset.launch).catch(()=>undefined);
  if(params!==undefined&&predicate({searchParams:new URLSearchParams(params)}))return;
  if(Date.now()>end)throw new Error('navigation state never matched');
  await target.waitForTimeout(100);
 }
}
// Screenshots are diagnostic, not validation. Full evidence remains the PR/local default.
const evidence=createBrowserEvidence(process.env.TACTICAL_BROWSER_EVIDENCE);
const capture=evidence.capture;
// Use the same verified room image across all Nexo evidence pages.
// Keep this independent of gameplay and the explicit outage/fallback test.
let nexoRoomArt=null;
async function routeNexoEvidenceArt(page){
 if(!nexoRoomArt)return;
 await page.route('**/market-bg.webp',route=>route.fulfill({status:200,contentType:'image/webp',body:nexoRoomArt}));
}
async function captureNexo(page,name,artSource){
 try{
  const dialog=page.locator('#fixer-market');
  await page.waitForFunction(()=>['ready','fallback'].includes(document.querySelector('#fixer-market')?.dataset.artState),{},{timeout:5000}).catch(()=>{});
  const ready=(await dialog.getAttribute('data-art-state'))==='ready';
  const source=ready?(artSource??(nexoRoomArt?'r2':'loaded')):'fallback';
  // Wait only for visible merchandise, not every hidden catalogue image.
  const merchandise=dialog.locator('.weapon-family-art:visible');
  await page.waitForFunction(()=>[...document.querySelectorAll('#fixer-market .weapon-family-art[data-art-state="loading"]')].every(e=>e.getClientRects().length===0),{},{timeout:4000}).catch(()=>{});
  const states=await merchandise.evaluateAll(cards=>cards.map(card=>({state:card.dataset.artState,asset:card.querySelector('img')?.src?.split('/').pop()??null})));
  console.log('Nexo visual evidence',name,source,JSON.stringify(states));
  await capture(page,{path:'artifacts/nexo-'+name+'-'+source+'.png'});
 }catch(error){console.warn('Nexo visual evidence skipped:',name,String(error.message).split('\n')[0]);}
}
// Distinguish intentional outage fixtures from failures on the live fetch path.
const fixtureAborts=new WeakSet();
let fixtureAbortCount=0;
function abortArtworkFixture(route){
 fixtureAborts.add(route.request());
 fixtureAbortCount++;
 return route.abort();
}
const reportedArtworkFailures=new Set();
function reportArtworkFailure(request){
 const url=request.url(),error=request.failure()?.errorText;
 if(!url.endsWith('.webp')||fixtureAborts.has(request))return;
 const key=JSON.stringify([url,error]);
 if(reportedArtworkFailures.has(key))return;
 reportedArtworkFailures.add(key);
 console.log('Unexpected WebP request failure:',url,error);
}
const selectedShard=process.env.TACTICAL_BROWSER_SHARD??'all';
const shards=['field','maps','stock','scenarios','contracts'];
if(selectedShard!=='all'&&!shards.includes(selectedShard))throw Error('Unknown TACTICAL_BROWSER_SHARD: '+selectedShard);
const runShard=name=>selectedShard==='all'||selectedShard===name;
const shardStarted=Date.now();
let nexoArtChecked=false;
async function ensureNexoRoomArt(){
 if(nexoArtChecked)return nexoRoomArt;
 nexoArtChecked=true;
 try{
  const response=await fetch(DEFAULT_MARKET_ART,{signal:AbortSignal.timeout(6000)});
  if(response.ok&&response.headers.get('content-type')?.startsWith('image/webp')){
   const data=Buffer.from(await response.arrayBuffer());
   if(data.length<=8*1024*1024&&data.subarray(0,4).toString()==='RIFF'&&data.subarray(8,12).toString()==='WEBP')nexoRoomArt=data;
  }else await response.body?.cancel();
 }catch(error){console.warn('Nexo real art unavailable:',error.name);}
 return nexoRoomArt;
}
const url='http://127.0.0.1:'+(process.env.TACTICAL_BROWSER_PORT??'4173');
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port',process.env.TACTICAL_BROWSER_PORT??'4173','--strictPort'],{stdio:'inherit'});
let browser;
try{
 for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break;}catch{}if(i===59)throw Error('Preview unavailable');await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 // browser.newPage internally calls newContext. Create the real first-visit
 // page BEFORE patching either one with the returning-player init script.
 const firstVisitPage=runShard('field')?await browser.newPage({viewport:{width:1280,height:1000}}):null;
 // Only this first page meets the title screen; every other page and
 // context opens straight into the game, as a returning player in a tab.
 const skipMainMenu=()=>{try{sessionStorage.setItem('tactical-shadowops.reliable-ammo.v1','1');sessionStorage.setItem('tactical-shadowops.van-scenes.v1','off');}catch{}if(sessionStorage.getItem('tactical-shadowops.main-menu.v1')===null)sessionStorage.setItem('tactical-shadowops.main-menu.v1','seen');};
 const nativeNewPage=browser.newPage.bind(browser),nativeNewContext=browser.newContext.bind(browser);
 browser.newPage=async(...args)=>{const next=await nativeNewPage(...args);await next.addInitScript(skipMainMenu);return next;};
 browser.newContext=async(...args)=>{const next=await nativeNewContext(...args);await next.addInitScript(skipMainMenu);return next;};
 // These scenario fixtures cover the explicit full-HUD workflow. The first
 // deployment above the specialized scenarios exercises the actual default.
 const fullHudPage=async options=>{
  const subject=await browser.newPage(options);
  await subject.addInitScript(()=>{if(sessionStorage.getItem('tactical-shadowops.desktop-hud.v1')===null)sessionStorage.setItem('tactical-shadowops.desktop-hud.v1','visible');});
  return subject;
 };
 const errors=[];
 await mkdir('artifacts',{recursive:true});
 // The common deterministic fixture does not depend on a gameplay page.
 const fixturePage=await nativeNewPage();
 let png;
 try{
 png=await fixturePage.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=1254;const ctx=c.getContext('2d');for(let i=0;i<16;i++){ctx.fillStyle=i%2?'#519caa':'#ce9362';ctx.fillRect((i%4)*313+80,Math.floor(i/4)*313+85,140,140);}return c.toDataURL('image/png').split(',')[1];});
 }finally{await fixturePage.close();}
 // On a wide screen a rack weapon goes to the bench first and is inspected there.
 async function inspectFromRack(target,unit){await unit.click();const look=target.locator('.depot-bench-actions button').first();if(await look.isVisible())await look.click();}
 async function prepare(target){if(await target.locator('#briefing-prepare').isVisible())await target.locator('#briefing-prepare').click();}
 // A crew that has run out of rounds is asked first; checks about the map say yes.
 async function deployAnyway(target){await target.locator('#deploy-squad').click();const yes=target.locator('[data-unarmed="deploy"]');if(await yes.count())await yes.click();}
 async function returnToBriefing(target){if(await target.locator('#briefing-mission-return').isVisible())await target.locator('#briefing-mission-return').click();}
 async function assertPreparationFits(target,ids,cta,description){
  const fit=await target.evaluate(({ids,cta})=>{
   const rect=id=>document.getElementById(id).getBoundingClientRect(),screen=document.getElementById('mission-briefing'),footer=rect(cta),actions=screen.querySelector('.briefing-actions').getBoundingClientRect();
   return {outerOverflow:document.scrollingElement.scrollHeight-document.scrollingElement.clientHeight,innerOverflow:screen.scrollHeight-screen.clientHeight,height:innerHeight,width:innerWidth,footer:footer.bottom,ctaTop:actions.top,contentBottom:Math.max(...ids.map(id=>rect(id).bottom))};
  },{ids,cta});
  assert.ok(fit.outerOverflow<=2&&fit.innerOverflow<=2&&fit.footer<=fit.height+1&&fit.contentBottom<=fit.ctaTop+1,description+' fits '+JSON.stringify(fit));
 }
 if(runShard('field')){
  let page=firstVisitPage;
 // Automation never meets random jams: the smoke checks flows, not luck.
 // Documents without storage (opaque origins) simply skip it.
 await page.addInitScript(()=>{try{sessionStorage.setItem('tactical-shadowops.reliable-ammo.v1','1');}catch{}});
 await page.addInitScript(()=>{
  const NativeAudioContext=window.AudioContext;
  window.AudioContext=class extends NativeAudioContext{
   constructor(...args){super(...args);window.smokeGameAudio=this;}
  };
 });
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='warning'&&m.text().includes('[sprites]'))console.log(m.text());});
 page.on('requestfailed',reportArtworkFailure);
 // Probe the public endpoint independently of browser CORS enforcement.
 const artwork=new Map();
 const probes=Object.keys(SHEETS).map(key=>[DEFAULT_SPRITE_BASE,key]);
 await Promise.all(probes.map(async ([base,key])=>{
  const target=spriteUrl(base,key);
  try{const res=await fetch(target,{headers:{Origin:url},signal:AbortSignal.timeout(6000)});
   console.log('R2 HTTP',target,res.status,'type',res.headers.get('content-type'),'ACAO',res.headers.get('access-control-allow-origin'));if(res.ok&&res.headers.get('content-type')?.startsWith('image/webp')){const data=Buffer.from(await res.arrayBuffer());if(data.length<=2*1024*1024&&data.subarray(0,4).toString()==='RIFF'&&data.subarray(8,12).toString()==='WEBP')artwork.set(target,data);}else await res.body?.cancel();
  }catch(e){console.log('R2 HTTP',target,e.name,e.cause?.code||e.message);}
 }));
 const expectedRelease=process.env.GITHUB_SHA;
 const testRelease=/^[a-f0-9]{40}$/.test(expectedRelease||'');
 const publishedRelease=expectedRelease==='f'.repeat(40)?'e'.repeat(40):'f'.repeat(40);
 if(testRelease){
  const notes={schema:1,source_sha:publishedRelease,entries:[
   {id:'smoke-first-note',kind:'new',text:'Novedad de prueba para la escuadra.'},
   {id:'smoke-second-note',kind:'fix',text:'Corrección de prueba para la escuadra.'},
   {id:'smoke-third-note',kind:'improvement',text:'Mejora de prueba para la escuadra.'},
   {id:'smoke-fourth-note',kind:'fix',text:'Detalle adicional de prueba.'},
   PLAYER_RELEASE_JOURNAL[0]
  ]};
  const body=JSON.stringify(notes);
  await page.route('**/release-notes.json',route=>route.fulfill({contentType:'application/json',body}));
  await page.route('**/release.json',route=>route.fulfill({json:{source_sha:publishedRelease,files:{
   'release-notes.json':{bytes:Buffer.byteLength(body),sha256:createHash('sha256').update(body).digest('hex')}
  }}}));
 }
 // Deterministic image fixture: the optional hideout does not depend on live R2.
 await page.route('**/hideout-crew.webp',route=>route.fulfill({status:200,contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR1sAAAAASUVORK5CYII=','base64')}));
 await page.goto(url,{waitUntil:'domcontentloaded'});
 // A fresh visit opens on the title screen; a brand-new squad has nothing to wipe.
 await page.locator('#main-menu').waitFor({state:'visible',timeout:60000});
 assert.match(await page.locator('#main-menu').textContent(),/Escuadra nueva/);
 assert.equal(await page.locator('#main-menu [data-menu-action="new-game"]').count(),0);
 if(testRelease){
  // The title screen is a modal dialog: a new release must still show above it, and be usable.
  await page.locator('#main-menu #release-notice').waitFor({state:'visible',timeout:20000});
  assert.ok(await page.locator('#release-notice').evaluate(n=>{const r=n.getBoundingClientRect();return n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}),'the release notice is on top of the title screen');
  const updateNotice=page.locator('#release-notice');
  await updateNotice.getByText('Novedad de prueba para la escuadra.',{exact:true}).waitFor();
  assert.equal(await updateNotice.locator('.release-changes > ul li').count(),3);
  assert.equal(await updateNotice.getByText(PLAYER_RELEASE_JOURNAL[0].text,{exact:true}).count(),0,'do not repeat a change already in the current build');
  assert.ok(await updateNotice.getByText('Más novedades (1)',{exact:true}).isVisible());
  await updateNotice.getByText('Más novedades (1)',{exact:true}).click();
  assert.ok(await updateNotice.getByText('Detalle adicional de prueba.',{exact:true}).isVisible());
  await updateNotice.getByText('Más novedades (1)',{exact:true}).click();
  await page.setViewportSize({width:360,height:800});
  assert.ok(await updateNotice.evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight;}),'release notes fit a mobile viewport');
  const refreshButton=updateNotice.getByRole('button',{name:'Recargar ahora'});
  await refreshButton.scrollIntoViewIfNeeded();
  assert.ok(await refreshButton.evaluate(n=>{const r=n.getBoundingClientRect();return n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}),'update button remains reachable on mobile');
  await page.setViewportSize({width:1280,height:1000});

 }
 await page.locator('#main-menu [data-menu-action="continue"]').click();
 // Nobody starts without a past: one card each, the good with the bad.
 await page.locator('#trait-picker').waitFor();assert.ok(await page.locator('[data-traits-done]').isDisabled());
 assert.ok(await page.locator('.trait-card').evaluateAll(n=>n.length===10&&n.every(c=>c.querySelector('.trait-pro').textContent&&c.querySelector('.trait-con').textContent)));
 assert.ok(await page.locator('#trait-picker').evaluate(d=>d.scrollHeight<=d.clientHeight+1),'the pasts fit without scrolling');
 await page.locator('[data-trait=lynx]').click();await page.locator('[data-trait=tough]').click();await page.locator('[data-traits-done]').click();
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('tactical-shadowops:career:v1')).operatives.Echo.trait),'tough');
 assert.equal(await page.locator('#main-menu').count(),0,'continuing removes the title screen');
 // The rest of this page's reloads exercise the game, not the title screen.
 await page.evaluate(()=>sessionStorage.setItem('tactical-shadowops.main-menu.v1','seen'));await page.evaluate(()=>sessionStorage.setItem('tactical-shadowops.van-scenes.v1','off'));
 if(testRelease){
  await page.locator('#release-notice').waitFor({state:'visible',timeout:20000});
  assert.equal(await page.locator('body > #release-notice').count(),1,'closing the title screen keeps the notice');
  assert.equal(await page.locator('html').getAttribute('data-source-sha'),expectedRelease,'bundle identifies the exact build SHA');
  assert.match(await page.locator('#release-notice').textContent(),/Nueva versión disponible/);
  // The field shows it too, tighter, with both choices at hand.
  const announced=page.locator('#release-notice');
  await announced.evaluate(node=>{
   const body=node.ownerDocument.body,phase=body.getAttribute('data-deployment');
   body.dataset.deployment='deployed';
   const box=node.getBoundingClientRect(),buttons=[...node.querySelectorAll('button')].filter(b=>b.getBoundingClientRect().height>0).map(b=>b.textContent);
   if(phase===null)body.removeAttribute('data-deployment');else body.dataset.deployment=phase;
   if(!(box.width>0&&box.width<=340))throw Error('release notice in the field: width '+box.width);
   for(const label of ['Recargar ahora','Después'])if(!buttons.includes(label))throw Error('release notice in the field lacks '+label);
  });
  assert.ok(await announced.isVisible());
  const oldUrl=page.url();
  await announced.getByRole('button',{name:'Después'}).click();
  assert.ok(await page.locator('#release-notice').isHidden());
  assert.equal(page.url(),oldUrl,'deferring never reloads');
  await page.unroute('**/release.json');
  await page.unroute('**/release-notes.json');
 }
 let canvas=page.locator('#game canvas');
 await canvas.waitFor({state:'attached',timeout:20000});await page.waitForFunction(()=>document.querySelector('#game')?.dataset.environment==='static-v8');assert.ok(await page.locator('#mission-selection').isVisible());await page.locator('#hideout-scene').waitFor({state:'visible'});assert.equal(await page.locator('#hideout-scene').getAttribute('data-art-variant'),'crew');assert.equal(await page.locator('#hub-hideout-panel').getAttribute('data-comms-state'),'quiet');assert.ok(await page.locator('#hideout-comms-status').isHidden());assert.ok(await page.locator('#story-dossier').isHidden());assert.ok(await page.locator('#hub-hideout-panel').isVisible());await page.locator('#hideout-scene [data-hideout-target="story-dossier"]').click();assert.ok(await page.locator('#hub-hideout-panel').isHidden());assert.ok(await page.locator('#story-dossier').isVisible());assert.ok(await page.locator('#open-contract-board').isHidden(),'jobs have a single door, the operations table');assert.equal(await page.locator('#free-operations').evaluate(e=>e.open),false);assert.ok(await canvas.isHidden());assert.ok(await page.locator('#deploy-squad').isHidden());
 async function assertNoTacticalView(){
  assert.ok(await canvas.isHidden());assert.ok(await page.locator('#squad-hud').isHidden());assert.ok(await page.locator('#bar').isHidden());
  assert.equal(await page.locator('.ops-shell').getAttribute('aria-hidden'),'true');assert.ok(await page.locator('.ops-shell').evaluate(e=>e.inert));
  assert.equal(await page.locator('#game canvas').evaluate(e=>getComputedStyle(e).visibility),'hidden');
  assert.equal(await page.locator('#game canvas').evaluate(e=>getComputedStyle(e).pointerEvents),'none');
 }
 // A reload that starts over: drop the mission the page saves on the way out
 // (a plain reload resumes it; see the Ctrl+R check at the end).
 async function freshReload(){await page.evaluate(()=>{const drop=()=>{try{localStorage.removeItem('tactical-shadowops.mission.v1');}catch{}};addEventListener('pagehide',drop);document.addEventListener('visibilitychange',drop);addEventListener('unload',drop);});await page.reload({waitUntil:'domcontentloaded'});}
 // The preceding real click unlocks Web Audio. Change the volume without
 // dispatching an extra key or pointer gesture that could hide a stuck context.
 const gameAudioState=state=>page.waitForFunction(expected=>window.smokeGameAudio?.state===expected,state,{timeout:5000});
 const setVolume=async(id,value)=>page.locator('#'+id+'-volume').evaluate((slider,n)=>{
  slider.value=String(n);
  slider.dispatchEvent(new Event('input',{bubbles:true}));
 },value);
 await gameAudioState('running');
 await setVolume('music',0);
 await setVolume('effects',0);
 await gameAudioState('suspended');
 await setVolume('effects',100);
 await gameAudioState('running');
 await setVolume('music',40);
 async function enterBriefing(){await openFreeOperations(page);await page.locator('#open-briefing').click();assert.ok(await page.locator('#mission-briefing').isVisible());await assertNoTacticalView();}
 async function deploy(){if(await page.locator('#mission-selection').isVisible())await enterBriefing();await prepare(page);if(await page.locator('#deploy-squad').isVisible()){await prepare(page);await page.locator('#deploy-squad').click();await canvas.waitFor({state:'visible'});assert.equal(await page.locator('.ops-shell').getAttribute('aria-hidden'),'false');assert.equal(await page.locator('.ops-shell').evaluate(e=>e.inert),false);}}
 await assertNoTacticalView();
 // The private channel holds the plot alone; paid work is on the table's map.
 for(const [width,height] of [[1728,850],[1366,768],[1024,640]]){
  await page.setViewportSize({width,height});
  const layout=await page.evaluate(()=>{
   const rect=id=>document.getElementById(id).getBoundingClientRect();
   const story=rect('story-dossier'),jobs=rect('open-contract-board');
   return {storyLeft:story.left,storyRight:story.right,storyBottom:story.bottom,jobsBottom:jobs.bottom,width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth};
  });
  assert.ok(layout.storyLeft>=0&&layout.storyRight<=width,'the plot fits across');
  assert.ok(layout.storyBottom<=height&&layout.jobsBottom<=height,'the radio in viewport '+JSON.stringify(layout));
  assert.ok(layout.scrollWidth<=width,'headquarters fits viewport');
  assert.ok(await page.locator('#open-briefing').isHidden(),'sandbox action hidden until requested');
  assert.ok(await page.locator('#campaign-start').isHidden());assert.doesNotMatch(await page.locator('#mission-selection').innerText(),/Helix|Black Ledger|Requiere/i,'nothing announces a plot nobody has offered');
 }
 for(const [width,height] of [[360,800],[390,844],[430,932]]){
  await page.setViewportSize({width,height});
  assert.ok(await page.locator('#story-dossier').isVisible());
  assert.ok(await page.locator('#campaign-start').isHidden());
  assert.ok(await page.locator('#open-briefing').isHidden());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'mobile headquarters fits viewport');
  assert.ok(await page.locator('#hub-contracts').evaluate(e=>e.getBoundingClientRect().top>=document.querySelector('#story-dossier').getBoundingClientRect().bottom),'mobile story precedes jobs');
 }
 await capture(page,{path:'artifacts/headquarters-mobile.png',fullPage:true});
 await page.setViewportSize({width:1280,height:1000});
 await capture(page,{path:'artifacts/headquarters-desktop.png',fullPage:true});
 // Escape closes the top modal without navigating its underlying screen.
 await page.locator('#open-contract-board').evaluate(b=>b.click());
 assert.ok(await page.locator('#fixer-market').isVisible());
 await page.keyboard.press('Escape');
 assert.ok(await page.locator('#fixer-market').isHidden());
 assert.ok(await page.locator('#hub-operations-panel').isVisible());
 await page.keyboard.press('Escape');
 await page.locator('#hideout-scene').waitFor({state:'visible'});
 assert.ok(await page.locator('#hub-operations-panel').isHidden());
 assert.equal(await page.evaluate(()=>document.activeElement?.dataset.hideoutTarget),'story-dossier');
 const hideoutUrl=page.url();
 await page.keyboard.press('Escape');
 assert.ok(await page.locator('#hub-hideout-panel').isVisible());
 assert.equal(page.url(),hideoutUrl,'Escape at the root stays in the game');
 assert.equal(await page.locator('#hideout-scene [data-hideout-target]').count(),7);
 const tableHotspot=page.locator('#hideout-scene [data-hideout-target="story-dossier"]');
 for(const leave of [()=>page.keyboard.press('Escape'),()=>page.locator('#hub-return-hideout').click()]){
  await tableHotspot.press('Enter');
  assert.ok(await page.locator('#hub-operations-panel').isVisible());
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'story-dossier');
  await leave();
  assert.ok(await page.locator('#hub-operations-panel').isHidden());
  assert.ok(await tableHotspot.evaluate(button=>document.activeElement===button),'return focus to the room hotspot that opened the table');
 }
 await tableHotspot.press('Enter');
 await page.locator('#hideout-scene').evaluate(scene=>{scene.hidden=true;});
 await page.keyboard.press('Escape');
 assert.equal(await page.evaluate(()=>document.activeElement?.id),'hub-open-operations','unavailable scene falls back to the direct shortcut');
 await page.locator('#hideout-scene').evaluate(scene=>{scene.hidden=false;});
 for(const [width,height] of [[1693,830],[1440,810],[1024,640]]){
  await page.setViewportSize({width,height});
  const room=await page.evaluate(()=>{
   const scene=document.querySelector('#hideout-scene'),r=scene.getBoundingClientRect(),scroll=document.querySelector('.mission-selection-scroll'),nav=document.querySelector('.hideout-direct-access').getBoundingClientRect();
   return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,navBottom:nav.bottom,scrollHeight:scroll.scrollHeight,clientHeight:scroll.clientHeight,oldBackdrop:getComputedStyle(document.body,'::before').display};
  });
  assert.ok(room.left<=1&&room.top<=1&&room.right>=width-1&&room.bottom>=height-1,'hideout fills viewport '+JSON.stringify(room));
  assert.equal(room.oldBackdrop,'none','no second room behind hideout');
  assert.ok(room.navBottom<=height&&room.scrollHeight<=room.clientHeight+2,'default home fits without scroll '+JSON.stringify(room));
 }
 await page.setViewportSize({width:1280,height:1000});
 const crewPositions=await page.locator('#hideout-scene').evaluate(scene=>{
  const bounds=scene.getBoundingClientRect(),at=name=>{const r=scene.querySelector('[data-hideout-target="hub-'+name+'"]').getBoundingClientRect();return (r.left+r.width/2-bounds.left)/bounds.width;};
  return {echo:at('echo'),vega:at('vega')};
 });
 assert.ok(crewPositions.echo<.45&&crewPositions.vega>.7,'approved crew arrangement');
 const zones=page.locator('#hideout-scene .hideout-hotspot:not([hidden])');
 assert.ok(await zones.evaluateAll(nodes=>nodes.every(node=>{const r=node.getBoundingClientRect();return r.width>=44&&r.height>=44&&getComputedStyle(node).backgroundColor==='rgba(0, 0, 0, 0)';})),'desktop scene uses generous transparent object hit regions');
 await zones.first().focus();
 await page.keyboard.press('Tab');await page.keyboard.press('Shift+Tab');
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('#hideout-scene .hideout-hotspot .hideout-object-label')).opacity==='1');

 for(const width of [360,390,430]){await page.setViewportSize({width,height:844});assert.ok(await page.locator('#hideout-scene').isVisible());assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'hideout fits mobile '+width);}
 await page.setViewportSize({width:1280,height:1000});
 await capture(page,{path:'artifacts/hideout-home.png',fullPage:true});
 for(const name of ['Vega','Echo']){
  await page.locator('#hideout-scene [data-hideout-target="hub-'+name.toLowerCase()+'"]').click();
  assert.ok(await page.locator('#operative-dossier').isVisible());
  assert.equal(await page.locator('#operative-dossier').getAttribute('data-origin'),'hideout');
  assert.equal(await page.locator('#dossier-name').textContent(),name);
  assert.ok(await page.locator('#dossier-file').isVisible());
  assert.match(await page.locator('.file-rank').textContent(),/Recluta|Agente|Especialista|Veterano|Élite/);
  assert.match(await page.locator('.file-xp').textContent(),/XP/);
  assert.equal(await page.locator('.file-aptitude').count(),11);assert.ok(await page.evaluate(async()=>{const d=document.querySelector('#operative-dossier');return innerWidth<900||innerHeight<620||d.scrollHeight<=d.clientHeight+1;}),'the file fits without scrolling');
  assert.ok(await page.locator('#dossier-shots').isHidden());
  await page.getByRole('button',{name:'Cerrar ficha'}).click();
 }
 await page.locator('#hideout-scene [data-hideout-target="open-fixer-selection"]').click();
 assert.ok(await page.locator('#fixer-market').isVisible());
 await page.locator('#fixer-market').evaluate(dialog=>dialog.close());
 await page.locator('#hideout-scene [data-hideout-target="open-stock-selection"]').click();
 assert.ok(await page.locator('#squad-stock').isVisible());
 await page.locator('#squad-stock').evaluate(dialog=>dialog.close());
 await page.locator('#hideout-scene [data-hideout-target="open-clinic-selection"]').click();
 assert.ok(await page.locator('#mercenary-clinic').isVisible());
 await page.locator('#mercenary-clinic').evaluate(dialog=>dialog.close());
 await page.locator('#hideout-scene [data-hideout-target="story-dossier"]').click();
 assert.equal(await page.evaluate(()=>document.activeElement?.id),'story-dossier');


 await enterBriefing();
 await prepare(page);await page.locator('#briefing-0').click();
 assert.ok(await page.locator('#operative-dossier').isVisible());
 await page.keyboard.press('Escape');
 assert.ok(await page.locator('#operative-dossier').isHidden());
 assert.ok(await page.locator('#mission-briefing').isVisible());
 await page.keyboard.press('Escape');
 assert.ok(await page.locator('#briefing-prepare').isVisible());assert.ok(await page.locator('#briefing-0').isHidden());
 await page.keyboard.press('Escape');
 assert.ok(await page.locator('#mission-selection').isVisible());await assertNoTacticalView();await enterBriefing();
 await page.keyboard.press('KeyC');await page.keyboard.press('KeyO');assert.equal(await page.locator('#unit-ap-0').textContent(),'6/6 AP');assert.equal(await page.locator('#unit-state-0').textContent(),'Listo');
 // Each collapsed preparation view fits the desktop, including the complete
 // mission dossier (not just the map) and the equipment/logistics desk.
 for(const [width,height] of [[1280,720],[1440,800],[1728,830],[1920,1080]]){
  await page.setViewportSize({width,height});
  await returnToBriefing(page);
  await assertPreparationFits(page,['briefing-map','briefing-contract-short','briefing-contract-details'],'briefing-prepare','mission briefing');
  await page.waitForFunction(()=>{const c=document.getElementById('briefing-map');return c.dataset.planLayout==='recon-sheet'&&Math.abs(c.width/c.height-c.clientWidth/c.clientHeight)<.015;});
  assert.ok(await page.locator('#briefing-map').evaluate(c=>{const [x,y,w,h]=c.dataset.planBounds.split(',').map(Number);return x>=0&&y>=0&&x+w<=c.clientWidth+2&&y+h<=c.clientHeight+2;}),'actual plan fits its canvas');
  assert.ok(await page.locator('#briefing-0').isHidden());assert.ok(await page.locator('#deploy-squad').isHidden());
  await prepare(page);
  await assertPreparationFits(page,['briefing-0','briefing-1','briefing-logistics'],'deploy-squad','equipment desk');
  assert.ok(await page.locator('#briefing-map').isHidden());
 }
 await returnToBriefing(page);
 await page.setViewportSize({width:1280,height:1000});
 await mkdir('artifacts',{recursive:true});await capture(page,{path:'artifacts/predeployment-briefing.png'});
 assert.equal(await page.locator('#game').getAttribute('data-environment'),'static-v8');
 assert.equal(await page.locator('#game').getAttribute('data-environment-render'),'texture','static environment is baked into one texture');
 assert.equal(await page.locator('#game').getAttribute('data-environment-materials'),'atlas-v1','approved local material atlas is actually baked');
 assert.equal(await page.locator('#game').getAttribute('data-thin-walls'),'16');
 assert.equal(await page.locator('#game').getAttribute('data-interior-props'),'17');
 assert.equal(await page.locator('#game').getAttribute('data-fitted-furniture'),'10');
 await page.waitForFunction(()=>document.querySelector('#mission-phase')?.textContent==='BRIEFING');assert.ok(await page.locator('#briefing-prepare').isVisible());assert.ok(await page.locator('#end-turn-top').isDisabled());assert.ok((await page.locator('#briefing-objective').textContent()).includes('Dirección'));assert.ok(await page.locator('#briefing-optional').isHidden());assert.ok(await page.locator('#briefing-advice').isHidden());assert.ok(await page.locator('#briefing-contract-name').isVisible());assert.match(await page.locator('#briefing-contract-name').textContent(),/Sin disparos|Todos en pie|Sin bajas|Inteligencia discreta/);assert.ok(await page.locator('#briefing-contract').isHidden());assert.ok(await page.locator('#difficulty-options').isHidden());await page.locator('#briefing-contract-details > summary').click();assert.match(await page.locator('#briefing-contract').textContent(),/Historial: 0\/0 cumplidos · 0\/4 tipos/);await page.locator('#briefing-contract-details > summary').click();await page.locator('#briefing-settings-details > summary').click();assert.ok(await page.locator('#difficulty-options').isVisible());await page.locator('#difficulty-timed-extraction').check();assert.match(await page.locator('#briefing-intel').textContent(),/24 rondas/);await page.locator('#difficulty-high-alert').check();await page.locator('#difficulty-scarce-resources').check();assert.match(await page.locator('#briefing-intel').textContent(),/Alerta elevada.*Recursos escasos.*Extracción contrarreloj/);assert.match(await page.locator('#briefing-kit-0').textContent(),/Reserva al desplegar:/);assert.equal(await page.locator('#game').getAttribute('data-difficulty'),'high-alert,scarce-resources,timed-extraction');assert.equal((await launchOf(page)).get('difficulty'),'high-alert,scarce-resources,timed-extraction');await page.locator('#difficulty-high-alert').uncheck();await page.locator('#difficulty-timed-extraction').uncheck();assert.equal((await launchOf(page)).get('difficulty'),'scarce-resources');await page.locator('#difficulty-scarce-resources').uncheck();assert.equal((await launchOf(page)).get('difficulty'),null);await page.locator('#briefing-settings-details > summary').click();assert.ok(await page.locator('#difficulty-options').isHidden());
 assert.equal(await page.locator('body').getAttribute('data-mode'),'turns');
 assert.equal(await page.locator('#mode-realtime').count(),0);
 // Allow the initial scene frame to paint before testing canvas input.
 await page.waitForFunction(()=>document.querySelector('#game').dataset.spriteState!=='loading',{},{timeout:15000});
 const assetState=await page.locator('#game').getAttribute('data-sprite-state');
 console.log('Live R2 sprite status:',assetState,await page.locator('#game').getAttribute('data-sprite-sheets'));
 await mkdir('artifacts',{recursive:true});
 // The briefing loads each weapon round by round: the Ravens take the crew's junk rounds.
 await prepare(page);
 const vegaLoader=page.locator('[data-loader-agent="0"]'),vegaJunk=vegaLoader.locator('.magazine-pip[data-quality="surplus"]');
 assert.equal(await vegaJunk.count(),7,'the Raven loads seven junk rounds');
 assert.match(await vegaLoader.locator('.magazine-status').textContent(),/de repuesto para recargar/);
 await vegaLoader.locator('[data-loader-action="0:eject-0"]').click();assert.equal(await vegaJunk.count(),6,'taking the top round off');
 await vegaLoader.locator('[data-loader-action="0:push-surplus"]').click();assert.equal(await vegaJunk.count(),7,'pressing one back on top');
 assert.equal(await vegaLoader.locator('[data-loader-action="0:whole-surplus"]').getAttribute('aria-pressed'),'true','a magazine all of one kind shows as such');
 assert.match(await page.locator('#briefing-rounds').textContent(),/\.25 ACP 28\/28/);
 await page.waitForTimeout(350);await deploy();
 // In the field, each squad card names the round that fires next.
 await page.waitForFunction(()=>document.getElementById('unit-ammo-0')?.dataset.round==='surplus',null,{timeout:10000});
 assert.equal(await page.locator('#unit-ammo-0').getAttribute('data-round-name'),'EXC');assert.doesNotMatch(await page.locator('#unit-ammo-0').textContent(),/EXC/,'the count text stays plain');
 assert.match(await page.locator('#unit-ammo-0').getAttribute('title'),/Siguiente: Excedente/);
 await capture(page,{path:'artifacts/black-envelope-live-'+assetState+'.png'});
 const defaultHud=page.locator('#desktop-hud-toggle');
 assert.equal(await defaultHud.getAttribute('aria-pressed'),'true','a fresh desktop deployment starts immersive');
 for(const id of ['#unit-health-0','#unit-ap-0','#unit-health-1','#unit-ap-1','#pause','#mobile-known-map'])assert.ok(await page.locator(id).isVisible(),id+' remains available in the default HUD');
 assert.ok(await page.locator('#unit-ammo-0').isHidden(),'routine ammo is not permanently overlaid');
 await capture(page,{path:'artifacts/desktop-default-minimal-hud.png'});
 await defaultHud.click();
 assert.equal(await defaultHud.getAttribute('aria-pressed'),'false','full HUD remains one click away');
 assert.equal(await page.evaluate(()=>sessionStorage.getItem('tactical-shadowops.desktop-hud.v1')),'visible');
 const fieldHelp=page.locator('#controls-help');
 await fieldHelp.locator(':scope > summary').click();
 const guide=fieldHelp.getByRole('region',{name:'Guía de controles'});
 assert.ok(await guide.locator('#touch-camera-help').isHidden());
 assert.ok(await guide.locator('#pointer-actions-help').isVisible());
 assert.match(await guide.locator('#actions-help').textContent(),/el material depende del vigilante; recogerlo cuesta 1 AP/);

 assert.ok(await guide.isVisible());
 assert.ok(await guide.evaluate(el=>{
  const paragraphs=[...el.querySelectorAll('p')].filter(p=>!p.hidden).map(p=>p.getBoundingClientRect());
  return paragraphs.length>1&&paragraphs.slice(1).every((p,i)=>p.top>=paragraphs[i].bottom);
 }),'desktop help paragraphs do not overlap');
 assert.match(await guide.textContent(),/R\/L: recargar/);
 assert.match(await guide.locator('#turn-help').textContent(),/puedes seleccionar al otro.*Cada uno gasta sus AP.*destino distinto/);
 await fieldHelp.locator(':scope > summary').click();
 assert.ok(await guide.isHidden());
 // Capture the actual artwork even when public CORS is broken. The route override is test-only.
 const pattern='**/*.webp';
 if(artwork.size===4&&assetState!=='premium'){
  await page.route(pattern,route=>{const data=artwork.get(route.request().url());return data?route.fulfill({status:200,contentType:'image/webp',headers:{'access-control-allow-origin':'*'},body:data}):abortArtworkFixture(route);});
  await freshReload();
  await page.waitForFunction(()=>document.querySelector('#game')?.dataset.spriteState==='premium',{}, {timeout:15000});
  await page.waitForFunction(()=>Number(document.querySelector('#game')?.dataset.spriteActors)>=2,{}, {timeout:10000});
  await page.waitForTimeout(350);await deploy();await capture(page,{path:'artifacts/black-envelope-real-art-cors-test.png'});
  console.log('Real artwork rendered through test-only CORS override');await page.unroute(pattern);
 }
 // Test texture loading/rendering independently of external network and CORS.
 // A synthetic PNG is deliberately used only as a fixture, never as game art.
 await page.route(pattern,route=>route.fulfill({status:200,contentType:'image/png',headers:{'access-control-allow-origin':'*'},body:Buffer.from(png,'base64')}));
 await freshReload();
 await page.waitForFunction(()=>document.querySelector('#game')?.dataset.spriteState==='premium',{}, {timeout:15000});
 await page.waitForFunction(()=>Number(document.querySelector('#game')?.dataset.spriteActors)>=2,{}, {timeout:10000});
 await page.waitForTimeout(350);
 assert.ok(Number(await page.locator('#game').getAttribute('data-visible-guards'))<4,'initial contact does not reveal the whole guard roster');
 // Wide mode is the default; use nearly all horizontal space on real desktop widths.
 await page.locator('#open-stock-selection').click();assert.ok(await page.locator('#squad-stock').isVisible());assert.equal(await page.locator('#stock-list [data-stock-item="kyonshang"]').count(),1);const starterStock=page.locator('#stock-list [data-stock-item="kyonshang"]');
 assert.equal(await page.locator('#depot-shelf-weapons').getAttribute('data-inspection-mode'),'idle','rack is the default inventory, not duplicate tiles');
 if((page.viewportSize()?.width??0)>=900)assert.ok(await page.locator('#squad-stock').evaluate(node=>node.scrollHeight<=node.clientHeight+1),'the whole store room fits the window');
 assert.ok(await starterStock.isHidden());
 await page.locator('.depot-list-toggle').click();
 assert.ok(await starterStock.isVisible());
 assert.equal(await starterStock.locator('.depot-count').textContent(),'×2');
 assert.equal(await starterStock.locator('.depot-count').getAttribute('aria-label'),'2 unidades');
 assert.equal(await starterStock.locator('details.depot-item').getAttribute('open'),null);
 assert.ok(await starterStock.locator('.depot-record').isHidden());
 assert.ok(await starterStock.locator('figcaption').isHidden());
 await starterStock.locator('summary.depot-item-face').click();
 assert.ok(await starterStock.locator('.depot-record').isVisible());
 assert.match(await starterStock.locator('.depot-record').textContent(),/#1 · 66\/100 · Usado/);
 assert.match(await starterStock.locator('.depot-record').textContent(),/#2 · 58\/100 · Usado/);
 await starterStock.locator('summary.depot-item-face').click();
 await page.locator('.depot-list-toggle').click();
 const stockViewport=page.viewportSize();
 if(stockViewport&&stockViewport.width>=900&&stockViewport.height>=620){
  const roomGeometry=await page.locator('#squad-stock').evaluate(d=>({w:d.getBoundingClientRect().width,h:d.getBoundingClientRect().height,viewportW:innerWidth,viewportH:innerHeight}));
  assert.ok(roomGeometry.w>=roomGeometry.viewportW-2&&roomGeometry.h>=roomGeometry.viewportH-2,'desktop depot fills the viewport '+JSON.stringify(roomGeometry));
 }
 for(const width of [360,390,430]){
  await page.setViewportSize({width,height:844});
  assert.equal(await page.locator('#squad-stock').evaluate(e=>e.scrollWidth>e.clientWidth+1),false,'depot horizontal overflow '+width);
  const mobilePicker=page.locator('.depot-rack-picker');
  assert.ok(await mobilePicker.isVisible());
  assert.ok(await starterStock.isHidden());
  const pickerBox=await mobilePicker.boundingBox();
  assert.ok(pickerBox&&pickerBox.height>=44,'touch-friendly weapon picker at '+width);
  await mobilePicker.selectOption({value:'1'});
  assert.equal(await page.locator('#depot-shelf-weapons').getAttribute('data-inspection-mode'),'single');
  assert.ok(await starterStock.locator('[data-stock-serial="2"]').isVisible());
  assert.ok(await starterStock.locator('[data-stock-serial="1"]').isHidden());
  assert.ok(await starterStock.locator('.depot-item-art').isHidden(),'exact serial inspection does not duplicate its image');
  assert.ok(await starterStock.locator('[data-stock-serial="2"] .depot-individual-preview').isVisible());
  const listBox=await page.locator('.depot-list-toggle').boundingBox(),closeBox=await page.locator('.depot-inspection-clear').boundingBox();
  assert.ok(listBox&&closeBox&&Math.abs(listBox.y-closeBox.y)<2&&listBox.height>=44&&closeBox.height>=44,'compact accessible inspection actions at '+width);
  assert.equal(await page.locator('#squad-stock').evaluate(e=>e.scrollWidth>e.clientWidth+1),false,'inspection horizontal overflow '+width);
  if(width===390)await capture(page,{path:'artifacts/squad-depot-inspection-mobile-390.png'});
  await page.locator('.depot-inspection-clear').click();
  assert.ok(await starterStock.isHidden());
  assert.ok(await mobilePicker.evaluate(node=>node===document.activeElement),'closing mobile inspection returns focus to picker');
  if(width===390)await capture(page,{path:'artifacts/squad-depot-mobile-390.png'});
 }
 if(stockViewport)await page.setViewportSize(stockViewport);
 const liveRack=page.locator('.depot-live-rack');
 assert.equal(await liveRack.locator('[data-rack-item="kyonshang"]').count(),2,'two physical starter weapons, not one model tile');
 assert.deepEqual(await liveRack.locator('[data-rack-serial]').evaluateAll(nodes=>nodes.map(node=>node.dataset.rackSerial)),['1','2']);
 assert.deepEqual(await liveRack.locator('.depot-rack-sprite').evaluateAll(nodes=>nodes.map(node=>node.dataset.visibleModel)),['kyonshang','kyonshang']);
 await page.waitForFunction(()=>[...document.querySelectorAll('.depot-live-rack .depot-rack-sprite')].every(node=>['individual','model'].includes(node.dataset.artState)));
 const mountedArt=await liveRack.locator('.depot-rack-sprite').evaluateAll(nodes=>nodes.map(node=>({filter:getComputedStyle(node).filter,background:getComputedStyle(node).backgroundImage,loaded:node.querySelector(node.dataset.artState==='model'?'.depot-rack-cutout':'.depot-individual-art')?.naturalWidth>0})));
 assert.ok(mountedArt.every(art=>art.loaded&&art.background==='none'&&art.filter.includes('drop-shadow')),'mounted model art uses its own silhouette and lighting without ghost fallback');
 assert.deepEqual(await liveRack.locator('.depot-rack-model-name').allTextContents(),['Raven MP-25','Raven MP-25']);
 const rackCount=page.locator('#stock-list .depot-rack-controls .depot-rack-count');
 assert.equal(await rackCount.textContent(),'2 armas');
 assert.equal(await rackCount.isVisible(),false,'the station plaque replaces the extra desktop editor button');
 await liveRack.locator('[data-rack-serial="2"]').click();
 if((page.viewportSize()?.width??0)>=900){
  const table=page.locator('.depot-bench');assert.equal(await table.getAttribute('data-bench-serial'),'2','one click lays the weapon on the bench');assert.ok(await starterStock.isHidden(),'and opens nothing else');
  await liveRack.locator('[data-rack-serial="1"]').hover();assert.equal(await table.getAttribute('data-bench-serial'),'2','passing over another weapon does not swap it');
  await table.getByRole('button',{name:/^Inspeccionar/}).click();
 }
 assert.ok(await starterStock.locator('[data-stock-serial="2"]').isVisible(),'rack opens the matching serial record');
 assert.ok(await starterStock.locator('[data-stock-serial="1"]').isHidden(),'other serials do not duplicate inspection');
 assert.ok(await starterStock.locator('.depot-item-art').isHidden(),'individual dossier retains only the selected specimen art');
 assert.ok(await starterStock.locator('[data-stock-serial="2"] .depot-individual-preview').isVisible());
 assert.ok((await starterStock.locator('summary.depot-item-face').boundingBox()).height<80,'single model heading no longer reserves catalog thumbnail height');
 assert.equal(await page.locator('#depot-shelf-weapons').getAttribute('data-inspection-mode'),'single');
 assert.match(await page.locator('.depot-inspection-serial').textContent(),/#2/);
 const inspection=page.locator('.depot-rack-scene #depot-shelf-weapons');
 assert.ok(await inspection.isVisible(),'main serial inspection stays inside the rack scene');
 assert.match(await starterStock.locator('[data-stock-serial="2"] .depot-rack-facts').textContent(),/Conservación.*Daño.*Alcance.*Capacidad/);
 if((await page.viewportSize()).width>=901){
  const ib=await inspection.boundingBox(),rb=await liveRack.boundingBox();
  assert.ok(ib.x>=rb.x+rb.width&&ib.y<rb.y+rb.height,'inspection is right of rack, not below');
 }
 assert.equal(await liveRack.locator('[data-rack-serial="2"]').getAttribute('aria-pressed'),'true','rack marks the exact inspected serial');
 assert.equal(await starterStock.locator('[data-stock-serial="2"].depot-service-selected').count(),1,'service record highlights the same serial');
 assert.ok(await starterStock.locator('summary.depot-item-face').evaluate(node=>node===document.activeElement),'inspection restores keyboard focus');
 await starterStock.locator('summary.depot-item-face').click({position:{x:14,y:14}});
 assert.ok(await starterStock.locator('[data-stock-serial="2"]').isVisible(),'single inspection cannot collapse into a dead-end tile');
 const pendingWallet=await page.evaluate(()=>{const w=JSON.parse(localStorage.getItem('tactical-shadowops:economy:v1'));return w.issued!==w.settled;});
 assert.equal(await starterStock.locator('[data-rename-serial="2"]').isDisabled(),pendingWallet);
 await capture(page,{path:'artifacts/squad-depot-inspection-desktop.png'});
 await page.keyboard.press('Escape');
 assert.ok(await page.locator('#squad-stock').isVisible(),'Escape leaves the inspection, not the store room');
 assert.ok(await starterStock.isHidden());
 assert.ok(await liveRack.locator('[data-rack-serial="2"]').evaluate(node=>node===document.activeElement),'closing inspection returns focus to its physical rack unit');
 await liveRack.scrollIntoViewIfNeeded();
 await capture(page,{path:'artifacts/squad-depot-desktop.png'});assert.equal(await page.locator('#stock-list [data-stock-item="mp5"]').count(),0);assert.equal(await page.locator('#stock-list [data-maintain-serial]').count(),2,'both worn starting pistols can be repaired');assert.equal(await page.locator('#stock-list [data-identify-serial]').count(),0);assert.equal(await page.locator('#stock-list [data-rename-serial]').count(),2);
 assert.equal(await page.locator('button[data-depot-station="weapons"]').getAttribute('aria-pressed'),'true');
 // The crew's ammunition tag sits on the shelf, over the centre of its station button.
 await page.locator('button[data-depot-station="ammo"]').press('Enter');
 assert.ok(await page.locator('#depot-shelf-ammo').isVisible());
 assert.ok(await page.locator('#depot-shelf-weapons').isHidden());
 await capture(page,{path:'artifacts/squad-depot-ammo-desktop.png'});
 if((page.viewportSize()?.width??0)>=900){await page.keyboard.press('Escape');assert.ok(await page.locator('#depot-shelf-ammo').isHidden(),'Escape puts the ammunition box away');assert.ok(await page.locator('#squad-stock').isVisible());}
 await page.locator('button[data-depot-station="accessories"]').click({position:{x:30,y:30}});
 assert.ok(await page.locator('#depot-shelf-accessories').isVisible());
 assert.ok(await page.locator('#depot-shelf-ammo').isHidden());
 if((page.viewportSize()?.width??0)>=900)await page.locator('#depot-shelf-accessories .depot-crate-close').click();
 await page.locator('button[data-depot-station="weapons"] .depot-station-label').click();
 assert.ok(await page.locator('.depot-inline-editor').isVisible(),'clicking the actual station plaque opens editing');
 await page.locator('.depot-inline-editor').getByRole('button',{name:'Terminar edición',exact:true}).click();
 assert.ok(await page.locator('button[data-depot-station="weapons"]').evaluate(node=>node===document.activeElement));
 assert.equal(await page.locator('#depot-shelf-weapons').getAttribute('data-inspection-mode'),'idle');await page.getByRole('button',{name:'Cerrar almacén'}).click();
 await enterBriefing();await prepare(page);assert.ok(await page.locator('#briefing-0').isVisible());assert.ok(await page.locator('#briefing-1').isVisible());assert.ok(await page.locator('#squad-hud').isHidden());for(const i of [0,1]){await page.locator('#briefing-'+i+' .op-badge canvas').waitFor({state:'visible'});await page.waitForFunction(i=>document.querySelector('#briefing-'+i+' .op-badge canvas')?.dataset.portraitArt==='illustrated',i);assert.equal(await page.locator('#portrait-'+i).getAttribute('data-portrait-art'),'illustrated');assert.match(await page.locator('#briefing-kit-'+i).textContent(),/Botiquines: 1/);}
 await prepare(page);await page.locator('#briefing-0').click();await page.locator('#dossier-tab-stats').click();
 assert.ok(await page.locator('#operative-dossier').isVisible());assert.equal(await page.locator('#operative-dossier').getAttribute('data-panel'),'stats');assert.ok(await page.locator('#dossier-character-stats').isVisible());assert.ok(await page.locator('#dossier-magazine').isHidden());
 assert.equal(await page.locator('#dossier-name').textContent(),'Vega');assert.equal(await page.locator('#dossier-portrait').getAttribute('data-portrait-art'),'illustrated');
 assert.equal(await page.locator('#dossier-health').textContent(),'100/100');assert.equal(await page.locator('#dossier-shots').textContent(),'0');assert.equal(await page.locator('#dossier-neutralizations').textContent(),'0');assert.equal(await page.locator('#dossier-rank').textContent(),'Recluta');assert.equal(await page.locator('#dossier-specialization').textContent(),'Generalista');assert.equal(await page.locator('#dossier-decorations').textContent(),'Sin condecoraciones');assert.equal(await page.locator('#dossier-journal-list li').count(),0);assert.match(await page.locator('#dossier-journal-empty').textContent(),/Sin operaciones/);for(const id of ['takedowns','revives','extractions','hacks','withdrawals','withdrawal-casualties'])assert.equal(await page.locator('#dossier-service-'+id).textContent(),'0');assert.equal(await page.locator('#dossier-xp').textContent(),'0 XP · 100 XP para Agente · Próximo perk: Recarga rápida');assert.equal(await page.locator('#dossier-skill-resistance').textContent(),'50 · 100 HP máx.');assert.match(await page.locator('#dossier-skill-intelligence').textContent(),/50 · 3 AP o 2\.40 s/);assert.match(await page.locator('#dossier-skill-medicine').textContent(),/30 HP botiquín · 35 HP reanimación/);
 assert.equal(await page.locator('#dossier-ap').textContent(),'6/6 AP');assert.equal(await page.locator('#dossier-damage').textContent(),'20');await page.locator('#dossier-tab-inventory').click();assert.ok(await page.locator('#dossier-character-stats').isHidden());assert.ok(await page.locator('#dossier-magazine').isVisible());assert.equal(await page.locator('#dossier-magazine').textContent(),'7/7');assert.equal(await page.locator('#dossier-secondary').textContent(),'Sin arma asignada');assert.equal(await page.locator('#inventory-primary').getAttribute('data-active'),'true');assert.equal(await page.locator('#inventory-secondary').getAttribute('data-empty'),'true');assert.ok(await page.locator('#dossier-primary-meter').isVisible());assert.ok(await page.locator('#dossier-secondary-meter').isHidden());assert.ok(await page.locator('#equip-secondary').isDisabled());assert.ok(await page.locator('#dossier-reload').isDisabled());assert.equal(await page.locator('#dossier-medkits').textContent(),'1');assert.ok(await page.locator('#dossier-medkit').isDisabled());assert.equal(await page.locator('#dossier-medkit-status').textContent(),'Salud completa');
 const kitInBriefing=page.locator('#inventory-container-organizer [data-grid-object^="consumable:medkit:"]').first();await kitInBriefing.click();assert.ok(await page.locator('[data-use-field-medkit]').isDisabled());await kitInBriefing.click();
 // Mobile field kit must not waste a screen on an empty weapon slot.
 for(const width of [360,390,430]){
  await page.setViewportSize({width,height:844});
  const geometry=await page.locator('#operative-dossier').evaluate(d=>{
   const worn=d.querySelector('.field-worn-equipment').getBoundingClientRect(),empty=d.querySelector('#inventory-secondary').getBoundingClientRect();
   return {worn:worn.height,empty:empty.height,overflow:d.scrollWidth>d.clientWidth+1};
  });
  assert.ok(!geometry.overflow&&geometry.empty<=100&&geometry.worn<=360,'compact field kit '+width+' '+JSON.stringify(geometry));
  if(width===390)await capture(page,{path:'artifacts/field-kit-mobile-390.png'});
 }
 await page.setViewportSize({width:1280,height:1000});
 const selectMarketItem=async(id)=>{
  const card=page.locator('#market-list [data-market-weapon="'+id+'"]');
  assert.ok(await card.isVisible());await card.scrollIntoViewIfNeeded();
 };
 // The loadout board: pick an item up from the shelf, then point at its place.
 const shelfItem=async model=>{const item=page.locator('.pack-good[data-item-model="'+model+'"]').first();await page.locator('[data-pack-tab="weapon"]').click();while(!await item.isVisible()){const next=page.locator('.pack-pages').getByRole('button',{name:'Página siguiente'});assert.ok(await next.isVisible()&&await next.isEnabled(),model+' is on the shelf');await next.click();}return item;};
 const equipFrom=async(model,slot)=>{await (await shelfItem(model)).click();const place=page.locator('.pack-slot[data-slot="'+slot+'"]');assert.equal(await place.getAttribute('data-fits'),'true');await place.click();assert.equal(await place.getAttribute('data-item-model'),model);};
 const visitMarket=async(index,fn)=>{if(index!==null)await page.getByRole('button',{name:'Cerrar ficha'}).click();await prepare(page);await page.locator('#open-fixer-market').click();assert.ok(await page.locator('#fixer-market').isVisible());assert.ok(await page.locator('#operative-dossier').isHidden());assert.equal(await page.locator('#market-list [data-weapon]').count(),0);await fn();await page.getByRole('button',{name:'Cerrar mercado'}).click();assert.ok(await page.locator('#fixer-market').isHidden());if(index!==null)await page.locator('#briefing-'+index).click();};
 await page.locator('#dossier-tab-armory').click();assert.ok(await page.locator('#dossier-armory').isVisible());assert.ok(await page.locator('#armory-list').isHidden());assert.equal(await page.locator('.pack-slot[data-slot="primary"]').getAttribute('data-item-model'),'kyonshang');assert.equal(await page.locator('#loadout-board [data-trade]').count(),0);assert.ok(await page.locator('#fixer-market').isHidden());
 await visitMarket(0,async()=>{assert.equal(await page.locator('#market-list .armory-item').count(),1,'one worn Makarov, and no 9 × 19 mm, for a nobody');assert.doesNotMatch(await page.locator('#market-list').textContent(),/no lo vende|agotado/i);await page.locator('[data-market-side="owned"]').click();assert.ok(await page.locator('#market-list [data-sell-unit="kyonshang"]').isVisible(),'selling shows what the crew owns');assert.equal(await page.locator('#market-list [data-buy-unit]').count(),0);await page.locator('[data-market-side="all"]').click();assert.equal(await page.locator('#market-list .armory-item:visible').count(),1);assert.equal(await page.locator('#market-list .nexo-showcase-nav').count(),0);assert.equal(await page.locator('[data-market-category="pistols"]').getAttribute('aria-pressed'),'true');assert.ok(await page.locator('.fixer-terminal').isVisible());assert.equal(await page.locator('#fixer-funds').textContent(),'100 €');assert.equal(await page.locator('#market-list [data-trade]:enabled').count(),0);assert.equal(await page.locator('#market-list [data-market-price="glock17"]').count(),0,'no Glock for a nobody');assert.equal(await page.locator('#market-list [data-market-price="service"]').count(),0);assert.equal(await page.locator('#market-list [data-market-price="sidearm"]').count(),0);assert.doesNotMatch(await page.locator('#market-list').textContent(),/Te faltan/);if(await page.locator('#market-filter').isHidden())await page.locator('.nexo-filters-toggle').click();await page.locator('#market-filter').selectOption('affordable');assert.equal(await page.locator('#market-list .armory-item').count(),0);
 // Fund only this transaction fixture after verifying the genuine starting balance.
 // Exactly today's price of the two guns bought below, so the funds run out.
 const nexoFunds=nexoUsedUnit({settled:0},'mp5').price+nexoUsedUnit({settled:0},'p226').price;
 await page.evaluate(funds=>{const key='tactical-shadowops:economy:v1',wallet=JSON.parse(localStorage.getItem(key));if(!wallet||wallet.version!==1)throw Error('Missing initialized wallet');const fullNexoFixture={weapons:Object.fromEntries(['service','sidearm','glock17','p226','usp','mp5','uzi','p90','mp7'].map(id=>[id,3])),accessories:{suppressor:3,optic:3,'extended-mag':3},ammo:{'9mm-surplus':8,'9mm-standard':8,'9mm-premium':8}};localStorage.setItem(key,JSON.stringify({...wallet,balance:funds,ammoStock:{...wallet.ammoStock,'9mm-standard':200},vendorStock:fullNexoFixture,nexoReputation:{version:1,wins:0,recent:[],legacy:true}}));},nexoFunds);
 await page.locator('#market-filter').selectOption('all');assert.equal(await page.locator('#fixer-funds').textContent(),nexoFunds+' €');await page.locator('#market-filter').selectOption('owned');assert.equal(await page.locator('#market-list .armory-item').count(),1);await page.locator('[data-market-category="smgs"]').click();assert.equal(await page.locator('#market-list .armory-item').count(),0);assert.match(await page.locator('#market-list').textContent(),/No tienes nada de esto/);await page.locator('#market-filter').selectOption('affordable');assert.equal(await page.locator('#market-list .armory-item').count(),4);await page.locator('[data-market-category="pistols"]').click();assert.equal(await page.locator('#market-list .armory-item').count(),5);await page.locator('#market-filter').selectOption('all');assert.equal(await page.locator('#market-list .nexo-stat-overlay dd').count(),35);assert.equal(await page.locator('#market-list meter').count(),0);await page.locator('[data-market-category="smgs"]').click();await selectMarketItem('mp5');await page.locator('#market-list [data-trade="mp5"]').click();await assertMarketBalance(page);assert.equal(await page.evaluate(()=>document.activeElement?.dataset.sellUnit),'mp5','focus moves to the remaining enabled transaction');});
 await page.getByRole('button',{name:'Cerrar ficha'}).click();await prepare(page);await page.locator('#open-stock-briefing').click();await page.locator('.depot-list-toggle').click();assert.ok(await page.locator('#stock-list [data-stock-item="mp5"]').isVisible());assert.equal(await page.locator('#stock-list [data-stock-item="mp5"]').count(),1);assert.ok(await page.locator('#operative-dossier').isHidden());await page.getByRole('button',{name:'Cerrar almacén'}).click();await prepare(page);await page.locator('#briefing-0').click();
 await (await shelfItem('mp5')).click();assert.equal(await page.locator('.pack-slot[data-slot="secondary"]').getAttribute('data-fits'),'false','a long gun does not hang from the hip');await page.keyboard.press('Escape');assert.ok(await page.locator('#operative-dossier').isVisible(),'Escape first lets go of the item');await equipFrom('mp5','primary');await page.locator('#dossier-tab-inventory').click();assert.equal(await page.locator('#dossier-weapon').textContent(),'HK MP5');assert.ok((await page.locator('#dossier-secondary').textContent()).includes('Raven Arms MP-25'));
 await visitMarket(0,async()=>{assert.ok(await page.locator('#market-list [data-trade="mp5"]').isDisabled());assert.ok(await page.locator('#market-list [data-buy-unit="mp5"]').isDisabled());assert.ok(await page.locator('#market-list [data-sell-unit="mp5"]').isDisabled());await page.locator('[data-market-category="pistols"]').click();await selectMarketItem('p226');await page.locator('#market-list [data-trade="p226"]').click();await assertMarketBalance(page);});
 await equipFrom('p226','primary');await page.locator('#dossier-tab-inventory').click();assert.equal(await page.locator('#dossier-weapon').textContent(),'SIG Sauer P226');assert.equal(await page.locator('#dossier-magazine').textContent(),'8/8');
 await visitMarket(0,async()=>{assert.ok(await page.locator('#market-list [data-trade="p226"]').isDisabled());});
 assert.equal(await page.locator('#loadout-board [data-item-model="service"]').count(),0);await equipFrom('kyonshang','primary');
 await visitMarket(0,async()=>{await selectMarketItem('p226');await page.locator('#market-list [data-trade="p226"]').click();await assertMarketBalance(page);assert.ok(await page.locator('#market-list [data-trade="p226"]').isDisabled());assert.equal(await page.evaluate(()=>document.activeElement?.dataset.marketWeapon),'p226','focus returns to the same weapon card when no transaction survives');});await page.locator('#dossier-tab-inventory').click();assert.equal(await page.locator('#dossier-magazine').textContent(),'7/7');
 await page.keyboard.press('KeyR');
 assert.equal(await page.locator('#operative-dossier').isVisible(),true);
 assert.equal(await page.locator('#mission-phase').textContent(),'BRIEFING');
 await page.keyboard.press('Escape');
 assert.ok(await page.locator('#operative-dossier').isHidden());
 await prepare(page);await page.locator('#briefing-1').focus();await page.keyboard.press('Enter');await page.locator('#dossier-tab-inventory').click();
 assert.equal(await page.locator('#dossier-name').textContent(),'Echo');assert.equal(await page.locator('#operative-dossier').getAttribute('data-panel'),'inventory');
 await page.locator('#dossier-tab-armory').click();await equipFrom('mp5','primary');await visitMarket(1,async()=>{await page.locator('[data-market-category="pistols"]').click();await selectMarketItem('sidearm');await page.locator('#market-list [data-trade="sidearm"]').click();await assertMarketBalance(page);});await equipFrom('sidearm','secondary');await page.getByRole('button',{name:'Cerrar ficha'}).click();await prepare(page);await page.locator('#deploy-squad').click();
 assert.equal(await page.locator('#desktop-hud-toggle').getAttribute('aria-pressed'),'false','explicit full HUD persists across later deployments');
 await page.getByRole('button',{name:'Inventario de Echo'}).click();assert.ok(await page.locator('#dossier-tab-armory').isHidden());await page.locator('#equip-secondary').click();await page.waitForFunction(()=>document.querySelector('#dossier-ap').textContent==='5/6 AP'&&document.querySelector('#equip-primary').disabled===false);assert.equal(await page.locator('#dossier-magazine').textContent(),'8/8');assert.equal(await page.locator('#inventory-secondary').getAttribute('data-active'),'true');assert.equal(await page.locator('#inventory-primary').getAttribute('data-active'),'false');assert.equal(await page.locator('#unit-ammo-1').textContent(),'8/8 · 0','a gun fresh from the market brings only the magazine inside');await page.getByRole('button',{name:'Cerrar ficha'}).click();await page.locator('#restart').click();await prepare(page);await page.locator('#briefing-1').click();await page.locator('#dossier-tab-inventory').click();assert.equal(await page.locator('#dossier-weapon').textContent(),'HK MP5');assert.ok((await page.locator('#dossier-secondary').textContent()).includes('Beretta 92'));assert.equal(await page.locator('#dossier-magazine').textContent(),'18/18');await page.getByRole('button',{name:'Cerrar ficha'}).click();await page.reload({waitUntil:'domcontentloaded'});await page.locator('#game canvas').waitFor({state:'attached'});await enterBriefing();await prepare(page);await page.locator('#briefing-1').click();await page.locator('#dossier-tab-inventory').click();assert.equal(await page.locator('#dossier-weapon').textContent(),'HK MP5');assert.ok((await page.locator('#dossier-secondary').textContent()).includes('Beretta 92'));await page.locator('#dossier-tab-armory').click();await equipFrom('kyonshang','primary');await page.locator('#dossier-tab-inventory').click();assert.equal(await page.locator('#dossier-weapon').textContent(),'Raven Arms MP-25');assert.equal(await page.locator('#dossier-secondary').textContent(),'Sin arma asignada');await page.evaluate(()=>{const key='tactical-shadowops:economy:v1',wallet=JSON.parse(localStorage.getItem(key));localStorage.setItem(key,JSON.stringify({...wallet,balance:wallet.balance+500,vendorStock:{weapons:{service:3,sidearm:3,mp5:3}},nexoReputation:{version:1,wins:0,recent:[],legacy:true}}));});await visitMarket(1,async()=>{await page.locator('[data-market-category="smgs"]').click();await selectMarketItem('mp5');await page.locator('#market-list [data-trade="mp5"]').click();await page.locator('[data-market-category="pistols"]').click();await selectMarketItem('sidearm');await page.locator('#market-list [data-trade="sidearm"]').click();await assertMarketBalance(page);await selectMarketItem('service');await page.locator('#market-list [data-trade="service"]').click();await assertMarketBalance(page);});await equipFrom('service','primary');await page.getByRole('button',{name:'Cerrar ficha'}).click();await prepare(page);await page.locator('#briefing-0').click();assert.equal(await page.locator('#operative-dossier').getAttribute('data-panel'),'armory');const taken=await shelfItem('service');assert.equal(await taken.getAttribute('data-taken'),'true');assert.match(await taken.textContent(),/Echo/,'the shelf says who carries it');await page.evaluate(()=>{const key='tactical-shadowops:economy:v1',wallet=JSON.parse(localStorage.getItem(key));localStorage.setItem(key,JSON.stringify({...wallet,balance:wallet.balance+1500}));});await visitMarket(0,async()=>{await page.locator('[data-market-category="pistols"]').click();await selectMarketItem('service');await page.locator('#market-list [data-buy-unit="service"]').click();await assertMarketBalance(page);assert.match(await page.locator('#market-list [data-weapon-stock="service"]').textContent(),/2 en propiedad/);});assert.equal(await (await shelfItem('service')).getAttribute('data-taken'),'false','the free one comes first');await equipFrom('service','primary');await page.getByRole('button',{name:'Cerrar ficha'}).click();await prepare(page);await page.locator('#deploy-squad').click();
 assert.equal(await page.locator('.operative-card').count(),2);for(const name of ['Vega','Echo']){assert.ok(await page.getByRole('button',{name:'Inventario de '+name}).isVisible());assert.ok(await page.getByRole('button',{name:'Ficha y estadísticas de '+name}).isVisible());}assert.ok(await page.locator('#predeployment-screen').isHidden());
 // Immersive desktop battlefield: overview retains the complete map without scrolling.
 // Panoramic displays expand the logical camera and fill both axes without distortion.
 const railFits=()=>{const orders=document.querySelector('#bar>.deck-section:not(.command-section)').getBoundingClientRect(),footer=document.querySelector('.operation-footer').getBoundingClientRect(),help=document.querySelector('#controls-help').getBoundingClientRect();const field=document.querySelector('#game').getBoundingClientRect();const separate=orders.left>=field.right-1;return orders.height>0&&(separate?orders.bottom<=innerHeight+1:orders.bottom<=footer.top+1)&&footer.bottom<=help.top+1&&help.bottom<=innerHeight+1;};
 const boardFits=()=>{const f=document.querySelector('#game').getBoundingClientRect(),c=document.querySelector('#game canvas').getBoundingClientRect(),frame=document.querySelector('.field-frame').getBoundingClientRect(),root=document.documentElement;const game=document.querySelector('#game'),[vw,vh]=(game.dataset.cameraViewport||'0,0').split(',').map(Number),panoramic=matchMedia('(min-width:1350px) and (min-aspect-ratio:19/10) and (pointer:fine)').matches;return root.scrollHeight<=innerHeight+1&&root.scrollWidth<=innerWidth&&vw>=20*48&&vh>=13*48&&Math.abs(c.width/c.height-vw/vh)<.02&&Math.abs(c.width-f.width)<4&&Math.abs(c.height-f.height)<4&&(panoramic?(Math.abs(f.width-frame.width)<3&&Math.abs(f.height-frame.height)<3):(Math.abs(f.width-frame.width)<3||Math.abs(f.height-frame.height)<3))&&c.bottom<=innerHeight&&c.top>=0;};
 for(const [width,height] of [[1366,768],[1747,864],[1913,942],[1920,1080],[2560,1440],[1280,900],[1280,1000]]){
  await page.setViewportSize({width,height});
  try{await page.waitForFunction(boardFits);}
  catch(error){console.log('Board layout diagnostics',width,height,await page.evaluate(()=>({scroll:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],frame:document.querySelector('.field-frame').getBoundingClientRect().toJSON(),field:document.querySelector('#game').getBoundingClientRect().toJSON(),canvas:document.querySelector('#game canvas').getBoundingClientRect().toJSON()})),errors);throw error;}
  assert.ok(await page.evaluate(()=>{const b=document.querySelector('#pause').getBoundingClientRect();return b.height>0&&b.top>=0&&b.bottom<=innerHeight;}),'end turn visible '+width);
  assert.ok(await page.evaluate(()=>{const b=document.querySelector('#squad-hud').getBoundingClientRect();return b.left>=0&&b.top>=0&&b.height>100&&b.width<300&&b.right<=document.querySelector('#game').getBoundingClientRect().left;}),'vertical squad beside the board '+width);
  assert.ok(await page.evaluate(railFits),'orders, mode/settings footer and help do not overlap '+width+'x'+height);
  assert.ok(await page.evaluate(()=>{const p=document.querySelector('#bar>.deck-section:not(.command-section)'),g=document.querySelector('#game').getBoundingClientRect(),r=p.getBoundingClientRect();return p.scrollWidth<=p.clientWidth+1&&r.height>=36&&r.right<=g.left+1;}), 'usable orders without horizontal scrollbar '+width+'x'+height);
  if(width===1747){
   await page.locator('#fit').click();
   await page.waitForFunction(boardFits);
   const overview=await page.evaluate(()=>{const g=document.querySelector('#game'),r=g.getBoundingClientRect(),frame=document.querySelector('.field-frame').getBoundingClientRect(),[w,h]=g.dataset.cameraViewport.split(',').map(Number),[x,y]=g.dataset.cameraCenter.split(',').map(Number);return {right:r.right,height:r.height,windowWidth:innerWidth,windowHeight:innerHeight,frameWidth:frame.width,frameHeight:frame.height,fieldWidth:r.width,viewportWidth:w,viewportHeight:h,x,y,zoom:Number(g.dataset.cameraZoom),mapRatio:Number(getComputedStyle(document.documentElement).getPropertyValue('--map-ratio'))};});
   assert.ok(overview.right>=overview.windowWidth-6&&overview.height>=overview.windowHeight-10&&overview.viewportWidth>20*48&&overview.viewportHeight===13*48&&Math.abs(overview.x-20*48/2)<.1&&Math.abs(overview.y-13*48/2)<.1&&overview.zoom===1,'panoramic camera fills viewport while preserving complete overview '+JSON.stringify(overview));
   await capture(page,{path:'artifacts/panoramic-desktop-1747.png'});
  }
  if(width===1920)await capture(page,{path:'artifacts/wide-desktop-1920.png'});
 }
 // Briefing-known objectives are annotated on the playable desktop map.
 await page.waitForFunction(()=>document.querySelector('#game').dataset.knownObjectiveLabels==='objective,exit');
 // Desktop focus mode can be restored after explicitly choosing the full HUD.
 await page.locator('#a0').click();
 await page.locator('#desktop-hud-toggle').click();
 await page.waitForFunction(()=>{const g=document.querySelector('#game'),r=g.getBoundingClientRect(),[w,h]=g.dataset.cameraViewport.split(',').map(Number);return document.body.dataset.desktopHud==='hidden'&&r.width>=innerWidth-10&&r.height>=innerHeight-10&&Math.abs(r.width/r.height-w/h)<.02;});
 // The rail is gone, but compact live squad and mission overlays remain.
 assert.ok(await page.locator('#squad-hud').isVisible());
 assert.ok(await page.locator('#mission-objective').isVisible());
 assert.ok(await page.locator('#unit-health-0').isVisible());
 assert.ok(await page.locator('#unit-ap-0').isVisible());
 assert.ok(await page.locator('#unit-ammo-0').isHidden());
 assert.ok(await page.locator('#dossier-0').isHidden());
 assert.ok(await page.locator('#bar .actions').isHidden());
 await page.locator('#a1').click();
 assert.equal(await page.locator('#a1').getAttribute('aria-pressed'),'true');
 assert.equal(await page.locator('#a0').getAttribute('aria-pressed'),'false');
 await page.locator('#a0').click();
 assert.equal(await page.locator('#a0').getAttribute('aria-pressed'),'true');
 assert.ok(await page.evaluate(()=>{const g=document.querySelector('#game').getBoundingClientRect(),s=document.querySelector('#squad-hud').getBoundingClientRect(),m=document.querySelector('.mission-intel').getBoundingClientRect(),f=document.querySelector('.field-hud').getBoundingClientRect();return s.left>=g.left&&m.right<=g.right&&s.right<=f.left&&m.left>=f.right;}),'immersive overlays remain at the board edges without covering central feedback');
 assert.ok(await page.locator('#pause').isVisible());
 assert.ok(await page.locator('#fit').isVisible());
 assert.equal(await page.locator('#desktop-hud-toggle').getAttribute('aria-pressed'),'true');
 assert.equal(await page.locator('#game').getAttribute('data-known-objective-labels'),'objective,exit');
 await capture(page,{path:'artifacts/desktop-immersive-hud.png'});
 // Reconnaissance is read-only and available in either desktop layout.
 async function checkDesktopKnownMap(){
  const mapAP=await page.locator('#unit-ap-0').textContent(),mapZoom=await page.locator('#zoom-level').textContent();
  const mapButton=page.locator('#mobile-known-map'),mapDialog=page.locator('#known-map-dialog');
  assert.ok(await mapButton.isVisible());
  assert.ok(await page.evaluate(()=>{const a=document.querySelector('#mobile-known-map').getBoundingClientRect(),b=document.querySelector('#desktop-hud-toggle').getBoundingClientRect();return a.right<=b.left&&a.top>=0&&a.left>=0;}),'desktop plan does not overlap HUD toggle');
  await mapButton.click();
  await mapDialog.waitFor({state:'visible'});
  assert.ok(await mapDialog.locator('canvas').isVisible());
  await page.keyboard.press('Escape');
  await mapDialog.waitFor({state:'hidden'});
  assert.equal(await page.locator('#unit-ap-0').textContent(),mapAP);
  assert.equal(await page.locator('#zoom-level').textContent(),mapZoom);
  // Only an explicit camera command may change the view; never AP or selection.
  await mapButton.click();
  await mapDialog.waitFor({state:'visible'});
  assert.ok(await mapDialog.locator('#known-map-focus-objective').isVisible());
  await mapDialog.locator('#known-map-focus-exit').click();
  await mapDialog.waitFor({state:'hidden'});
  assert.ok(Number(await page.locator('#game').getAttribute('data-camera-zoom'))>=1.75);
  assert.equal(await page.locator('#unit-ap-0').textContent(),mapAP);
  assert.equal(await page.locator('#a0').getAttribute('aria-pressed'),'true');
  await page.locator('#fit').click();
  await mapButton.click();
  await mapDialog.waitFor({state:'visible'});
  // Locate the exact visible-terrain color in the rendered plan, not an
  // assumed mission coordinate or the letterboxed element dimensions.
  const planPoint=await mapDialog.locator('canvas').evaluate(c=>{
   const r=c.getBoundingClientRect(),ctx=c.getContext('2d'),image=ctx.getImageData(0,0,c.width,c.height),scale=Math.min(r.width/c.width,r.height/c.height);
   for(let y=2;y<c.height-2;y+=3)for(let x=2;x<c.width-2;x+=3){
    const i=(y*c.width+x)*4;
    if(image.data[i]===49&&image.data[i+1]===89&&image.data[i+2]===83)return {x:r.left+(r.width-c.width*scale)/2+x*scale,y:r.top+(r.height-c.height*scale)/2+y*scale};
   }
   return null;
  });
  assert.ok(planPoint,'visible terrain is present on the known map');
  await page.mouse.click(planPoint.x,planPoint.y);
  await mapDialog.waitFor({state:'hidden'});
  assert.ok(Number(await page.locator('#game').getAttribute('data-camera-zoom'))>=1.75);
  assert.equal(await page.locator('#unit-ap-0').textContent(),mapAP);
  assert.equal(await page.locator('#a0').getAttribute('aria-pressed'),'true');
  await page.locator('#fit').click();
 }
 await checkDesktopKnownMap();
 // Explicit camera focus changes only the view, never selection or AP.
 async function checkOperativeFocus(){
  await page.locator('#fit').click();
  const ap=await page.locator('#unit-ap-0').textContent();
  await page.locator('#focus-operative').click();
  assert.ok(Number(await page.locator('#game').getAttribute('data-camera-zoom'))>=1.75);
  assert.equal(await page.locator('#a0').getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('#unit-ap-0').textContent(),ap);
  await page.locator('#fit').click();
  await page.locator('#game').focus();
  await page.keyboard.press('KeyJ');
  assert.ok(Number(await page.locator('#game').getAttribute('data-camera-zoom'))>=1.75);
  await page.locator('#fit').click();
 }
 await checkOperativeFocus();
 // Close immersive view reuses the existing operative label, not a new HUD.
 await page.locator('#focus-operative').click();
 await page.waitForFunction(()=>{const g=document.querySelector('#game'),ap=document.querySelector('#unit-ap-0').textContent.split('/')[0],hp=document.querySelector('#unit-health-0').textContent;return g.dataset.selectedNameplate?.endsWith(ap+' AP · '+hp);});
 await capture(page,{path:'artifacts/desktop-immersive-operative-readout.png'});
 await page.locator('#fit').click();
 await page.waitForFunction(()=>!document.querySelector('#game').dataset.selectedNameplate?.includes(' AP · '));
 // Categorized desktop wheel: use the actual world transform, not the old fitted aspect.
 await page.locator('#fit').click();
 const focusAP=await page.locator('#unit-ap-0').textContent();
 const focusPoint=await page.evaluate(()=>{const g=document.querySelector('#game'),r=g.querySelector('canvas').getBoundingClientRect(),[w,h]=g.dataset.cameraViewport.split(',').map(Number),[cx,cy]=g.dataset.cameraCenter.split(',').map(Number),z=Number(g.dataset.cameraZoom);return {x:r.left+r.width*(w/2+(4*48-cx)*z)/w,y:r.top+r.height*(h/2+(1.5*48-cy)*z)/h};});
 await page.mouse.click(focusPoint.x,focusPoint.y,{button:'right'});
 await page.locator('#fire-menu.order-card[open]').waitFor();
 assert.ok(await page.locator('#fire-menu [data-action="move"]').isVisible());
 assert.equal(await page.locator('#unit-ap-0').textContent(),focusAP);
 assert.ok(await page.locator('#fire-menu [data-action="smoke"]').isVisible());
 assert.equal(await page.locator('#unit-ap-0').textContent(),focusAP);
 await capture(page,{path:'artifacts/desktop-immersive-radial.png'});
 await page.keyboard.press('Escape');
 await page.locator('#fire-menu').waitFor({state:'hidden'});
 await page.locator('#game').focus();
 await page.keyboard.press('KeyM');
 await page.waitForFunction(boardFits);
 assert.ok(await page.locator('#squad-hud').isVisible());
 assert.equal(await page.locator('#desktop-hud-toggle').getAttribute('aria-pressed'),'false');
 await checkDesktopKnownMap();
 await checkOperativeFocus();
 // A world click must use the live camera, not the original overview.
 async function worldScreen(x,y){
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  await page.waitForFunction(()=>document.querySelector('#game').dataset.combatCameraMoving!=='true');
  return page.evaluate(({x,y})=>{
   const game=document.querySelector('#game'),r=game.querySelector('canvas').getBoundingClientRect();
   const [w,h]=game.dataset.cameraViewport.split(',').map(Number),[cx,cy]=game.dataset.cameraCenter.split(',').map(Number),z=Number(game.dataset.cameraZoom);
   return {x:r.left+r.width*(w/2+(x*48-cx)*z)/w,y:r.top+r.height*(h/2+(y*48-cy)*z)/h};
  },{x,y});
 }
 async function clickWorld(x,y,options){const p=await worldScreen(x,y);await page.mouse.click(p.x,p.y,options);}
 
 assert.equal(await page.locator('body').getAttribute('data-mode'),'turns');
 assert.equal(await page.locator('#mode-realtime').count(),0);
 assert.equal(await page.locator('#unit-pips-0 i:not(.spent):not([hidden])').count(),6);
 assert.equal(await page.locator('#unit-reserve-0').isHidden(),true);
 for(const i of [0,1]){assert.equal(await page.locator('#portrait-'+i).isVisible(),true);assert.equal(await page.locator('#portrait-'+i).getAttribute('width'),'112');assert.ok(await page.locator('#portrait-'+i).evaluate(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,n)=>n%4===3&&v>0)),'portrait contains actual rendered source pixels');}
 await page.locator('#a1').click();
 assert.equal(await page.evaluate(()=>document.activeElement?.id),'game','pointer selection returns focus to game');
 assert.equal(await page.locator('#a1').getAttribute('aria-pressed'),'true');
 await page.keyboard.press('Space');
 try{await page.waitForFunction(()=>document.querySelector('#mission-phase').textContent==='TURNO 2 · ESCUADRA');}
 catch(error){console.log('Space diagnostics',await page.evaluate(()=>({focus:document.activeElement?.id,mode:document.body.dataset.mode,phase:document.querySelector('#mission-phase')?.textContent,status:document.querySelector('#status')?.textContent})),errors);throw error;}
 assert.equal(await page.locator('body').getAttribute('data-mode'),'turns');
 assert.equal(await page.locator('#mode-realtime').count(),0);
 assert.match(await page.locator('#end-turn-top').textContent(),/ACABAR TURNO/);
 assert.equal(await page.locator('#pause-label').textContent(),'ACABAR TURNO');
 // On desktop the single end-turn control is the rail button (#end-turn-top serves mobile).
 assert.ok(await page.evaluate(()=>document.querySelector('#pause').getBoundingClientRect().bottom<=innerHeight));
 await page.locator('#pause').click();
 await page.waitForFunction(()=>document.querySelector('#mission-phase').textContent==='TURNO 3 · ESCUADRA');
 // A fresh turn has nothing to undo; the button is there but disabled.
 assert.equal(await page.locator('#undo').isVisible(),true);assert.equal(await page.locator('#undo').isDisabled(),true);
 assert.equal(await page.locator('#end-turn-top').isEnabled(),true);
 // The only playable mode is turn-based; retain shared camera/layout coverage.
 await page.locator('#restart').click();
 // Nexo sells used guns and wear now costs damage: the combat checks below
 // measure nominal figures, so the squad fires sound ones from here on, with
 // the usual spare magazines a crew from before magazines were counted gets.
 await page.evaluate(()=>{const key='tactical-shadowops:economy:v1',wallet=JSON.parse(localStorage.getItem(key));for(const item of wallet.weaponInstances.items)item.condition=100;delete wallet.magazines;localStorage.setItem(key,JSON.stringify(wallet));});
 await deploy();
 assert.equal(await page.locator('body').getAttribute('data-mode'),'turns');
 assert.equal(await page.locator('#mode-realtime').count(),0);
 assert.equal(await page.locator('#unit-hp-0').getAttribute('max'),'100');
 assert.equal(await page.locator('#unit-health-0').textContent(),'100%');
 assert.ok(await page.evaluate(()=>{const g=document.querySelector('#game').getBoundingClientRect();return ['#bar .actions','#pause'].every(q=>{const r=document.querySelector(q).getBoundingClientRect();return r.right<=g.left+1||r.left>=g.right-1||r.top>=g.bottom-1;});}),'orders and end turn never cover the board');
 assert.ok(await page.evaluate(()=>{const q=document.querySelector('#squad-hud').getBoundingClientRect(),g=document.querySelector('#game').getBoundingClientRect();return q.bottom<=g.top||q.right<=g.left;}),'squad never covers the board');
 assert.equal(await page.locator('#operation-settings').getAttribute('open'),null);
 await clickWorld(3.5,2.5);
 assert.equal(await page.locator('#a1').getAttribute('aria-pressed'),'true');
 await page.locator('#zoom-in').click();await page.locator('#zoom-in').click();
 assert.equal(await page.locator('#zoom-level').textContent(),'150%');
 await page.locator('#pan').click();
 {const b=await canvas.boundingBox();await page.mouse.move(b.x+b.width*.5,b.y+b.height*.5);await page.mouse.down();await page.mouse.move(b.x+b.width*.7,b.y+b.height*.65,{steps:5});await page.mouse.up();}
 assert.equal(await page.locator('#a1').getAttribute('aria-pressed'),'true');
 await page.locator('#pan').click();
 await page.locator('#fit').click();assert.equal(await page.locator('#zoom-level').textContent(),'100%');
 await clickWorld(2.5,1.5);assert.equal(await page.locator('#a0').getAttribute('aria-pressed'),'true');
 await page.locator('#quiet').click();await page.waitForFunction(()=>document.querySelector('#unit-state-0').textContent==='Sigilo');
 await page.locator('#restart').click();await deploy();
 await mkdir('artifacts',{recursive:true});await capture(page,{path:'artifacts/fixture-desktop.png'});
 await page.waitForFunction(()=>document.querySelector('#mission-phase').textContent.includes('TURNO 1'));
 assert.equal(await page.locator('#unit-ap-0').textContent(),'6/6 AP');assert.equal(await page.locator('#both').isHidden(),true);
 assert.equal(await page.locator('#reach-panel').count(),0);
 assert.equal(await page.locator('#game').getAttribute('data-reach-state'),null);
 assert.equal(await page.locator('#move-preview').isHidden(),true);
 await capture(page,{path:'artifacts/fixture-clean-field.png'});
 // A short laptop viewport must keep the complete field and turn control reachable
 // without scrolling, both idle and with an AP preview open.
 for(const [width,height] of [[1280,720],[1366,768],[1440,900]]){
  await page.setViewportSize({width,height});
  await page.evaluate(()=>{window.scrollTo(0,0);});
  await page.waitForFunction(()=>{const game=document.querySelector('#game').getBoundingClientRect(),c=document.querySelector('#game canvas').getBoundingClientRect();return Math.abs(c.width/c.height-20/13)<.02&&c.width<=game.width+1&&c.height<=game.height+1;});
  const box=await canvas.boundingBox();
  await page.mouse.move(0,0);
  await page.mouse.move(box.x+box.width*4/20,box.y+box.height*1.5/13,{steps:3});
  try{await page.waitForFunction(()=>document.querySelector('#move-preview').textContent.includes('AP restantes'));}
  catch(error){console.log('Laptop preview diagnostics',width,height,await page.evaluate(()=>({phase:document.querySelector('#mission-phase').textContent,cursor:document.querySelector('#game').dataset.cursor,preview:document.querySelector('#move-preview').textContent,canvas:document.querySelector('#game canvas').getBoundingClientRect().toJSON(),field:document.querySelector('#game').getBoundingClientRect().toJSON(),scrollY})),errors);throw error;}
  assert.ok(await page.evaluate(()=>{const map=document.querySelector('#game canvas').getBoundingClientRect(),end=document.querySelector('#pause').getBoundingClientRect();return map.top>=0&&map.bottom<=innerHeight&&end.bottom<=innerHeight&&end.top>=0&&(end.top>=map.bottom-1||end.left>=map.right-1||end.right<=map.left+1);}),'full field and turn control fit '+width+'x'+height);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'desktop horizontal overflow '+width);
  assert.ok(await page.evaluate(railFits),'short laptop rail does not overlap '+width+'x'+height);
  assert.ok(await page.evaluate(()=>{const p=document.querySelector('#move-preview'),r=p.getBoundingClientRect(),f=document.querySelector('.field-frame').getBoundingClientRect();return !p.hidden&&getComputedStyle(p).whiteSpace==='normal'&&p.scrollWidth<=p.clientWidth+1&&p.scrollHeight<=p.clientHeight+1&&r.left>=f.left-1&&r.right<=f.right+1;}),'tactical preview remains readable without clipping '+width+'x'+height);
  if(width===1366)await capture(page,{path:'artifacts/laptop-tactical-fit.png'});
  await page.mouse.move(0,0);
  await page.waitForFunction(()=>document.querySelector('#move-preview').hidden);
 }
 await page.setViewportSize({width:1280,height:1000});
 await page.evaluate(()=>window.scrollTo(0,0));
 await page.waitForFunction(()=>{const game=document.querySelector('#game').getBoundingClientRect(),c=document.querySelector('#game canvas').getBoundingClientRect();return Math.abs(c.width/c.height-20/13)<.02&&Math.abs(c.width-Math.min(game.width,game.height*20/13))<4;});
 await page.mouse.move(0,0);
 const previewBox=await canvas.boundingBox();await page.mouse.move(previewBox.x+previewBox.width*4/20,previewBox.y+previewBox.height*1.5/13,{steps:3});await page.waitForFunction(()=>document.querySelector('#move-preview').textContent.includes('AP restantes')&&document.querySelector('#move-preview').textContent.includes('Amenazas observadas:'));assert.equal(await page.locator('#unit-ap-0').textContent(),'6/6 AP');await page.waitForFunction(v=>document.querySelector('#game').dataset.cursor===v,'move');assert.match(await page.locator('#move-preview').textContent(),/^\d+ AP/);await capture(page,{path:'artifacts/fixture-ap-preview.png'});
 // End a quick pointer sweep on a different AP cost; no further movement should be necessary.
 await page.mouse.move(previewBox.x+previewBox.width*5/20,previewBox.y+previewBox.height*1.5/13);
 await page.mouse.move(previewBox.x+previewBox.width*2.5/20,previewBox.y+previewBox.height*4.5/13);
 await page.waitForFunction(()=>/^2 AP ·/.test(document.querySelector('#move-preview').textContent));
 assert.equal(await page.locator('#unit-ap-0').textContent(),'6/6 AP');
 await clickWorld(4,1.5);await page.waitForFunction(()=>document.querySelector('#mission-phase').textContent.includes('ESCUADRA')&&document.querySelector('#unit-ap-0').textContent!=='6/6 AP');
 assert.equal(await page.locator('#unit-ap-1').textContent(),'6/6 AP');
 assert.equal(await page.locator('#unit-pips-0 i.spent').count(),6-Number((await page.locator('#unit-ap-0').textContent()).split('/')[0]));
 await capture(page,{path:'artifacts/fixture-turns.png'});await page.locator('#pause').click();await page.waitForFunction(()=>document.querySelector('#mission-phase').textContent.includes('TURNO 2 · ESCUADRA'));
 assert.equal(await page.locator('#unit-ap-0').textContent(),'6/6 AP');
 await page.locator('#restart').click();await deploy();
 await canvas.scrollIntoViewIfNeeded();
 async function hoverWorld(x,y){const p=await worldScreen(x,y);await page.mouse.move(p.x,p.y);}
 await hoverWorld(5.5,4.5);await page.waitForFunction(()=>!document.querySelector('#move-preview').hidden&&document.querySelector('#move-preview').textContent.length>0);const initialGuardPreview=await page.locator('#move-preview').textContent();if(initialGuardPreview.startsWith('Ataque'))assert.match(initialGuardPreview,/Visión bloqueada/);else assert.doesNotMatch(initialGuardPreview,/Vigilante en la ruta|Salud 100/);assert.equal(await page.locator('#unit-ap-0').textContent(),'6/6 AP');
 await clickWorld(2.5,4.5);await page.waitForFunction(()=>document.querySelector('#mission-phase').textContent.includes('ESCUADRA')&&document.querySelector('#unit-ap-0').textContent==='4/6 AP');
 await hoverWorld(5.5,4.5);await page.waitForFunction(()=>{const n=document.querySelector('#move-preview');return !n.hidden&&n.textContent.includes('% acierto · Hasta 50 daño si acierta')&&n.textContent.includes('Sin cobertura');});assert.equal(await page.locator('#unit-ap-0').textContent(),'4/6 AP');await capture(page,{path:'artifacts/fixture-attack-preview.png'});
 await clickWorld(5.5,4.5,{button:'right'});
 await page.locator('#fire-menu.order-card[open]').waitFor();
 assert.equal(await page.locator('#desktop-hud-toggle').getAttribute('aria-pressed'),'false');
 const wheelAP=await page.locator('#unit-ap-0').textContent();
 const blockedReload=page.locator('#fire-menu-actions [data-action="reload"]');
 assert.ok(await blockedReload.isDisabled());assert.match(await blockedReload.textContent(),/Cargador lleno/);
 await blockedReload.focus();assert.ok(await blockedReload.evaluate(b=>document.activeElement===b));
 assert.match(await page.locator('#fire-menu-weapon').textContent(),/Cargador lleno/);
 await page.keyboard.press('Enter');assert.ok(await page.locator('#fire-menu').isVisible());
 assert.deepEqual(await page.locator('#fire-menu [data-mode]').evaluateAll(options=>options.map(option=>option.dataset.mode).sort()),['aim','auto','burst','single'],'localized attack adds a fourth option without replacing basic fire');
 assert.ok((await page.locator('[data-mode="burst"]').textContent()).includes('3 AP · 3 balas · Hasta 66 daño si acierta'));
 assert.ok(await page.locator('[data-mode="aim"]').count()===1,'localized attack is offered separately from basic fire');
 assert.match(await page.locator('[data-mode="aim"]').textContent(),/3 AP · 1 bala/);
 assert.ok(await page.evaluate(()=>{const close=document.querySelector('#fire-menu-close').getBoundingClientRect();return [...document.querySelectorAll('#fire-menu .context-action')].every(b=>{const r=b.getBoundingClientRect();return r.right<=close.left||r.left>=close.right||r.bottom<=close.top||r.top>=close.bottom;});}),'order card close does not overlap any command');
 assert.equal(await page.locator('#unit-ap-0').textContent(),wheelAP);
 assert.equal(await page.locator('#unit-ammo-0').textContent(),'12/12 · 36');
 await capture(page,{path:'artifacts/desktop-expanded-radial.png'});
 await page.keyboard.press('Escape');assert.ok(await page.locator('#fire-menu').isHidden());
 await clickWorld(5.5,4.5,{button:'right'});
 await page.locator('#fire-menu [data-mode="aim"]').click();
 const aimPicker=page.getByRole('dialog',{name:'Disparo localizado'});
 await aimPicker.waitFor({state:'visible'});
 const aimZones=aimPicker.locator('[data-aim-zone]');
 assert.equal(await aimZones.count(),4);
 for(const quote of await aimZones.allTextContents())assert.match(quote,/\d+ %/);
 assert.match(await aimPicker.locator('[data-aim-target]').textContent(),/100 HP · A 3 casillas · Sin cobertura/);
 // Pointing at the figure measures the shot; only a click fires.
 const figure=await aimPicker.locator('.aim-figure').boundingBox();
 const pointAt=(x,y)=>page.mouse.move(figure.x+figure.width*x,figure.y+figure.height*y);
 await pointAt(.5,.9);assert.equal(await aimPicker.locator('[data-aim-zone="legs"]').getAttribute('aria-pressed'),'true');
 await pointAt(.5,.35);
 assert.equal(await aimPicker.locator('[data-aim-zone="torso"]').getAttribute('aria-pressed'),'true');
 assert.match(await aimPicker.locator('[data-aim-summary]').textContent(),/50 de daño · 75 si es crítico/);
 assert.match(await aimPicker.locator('[data-aim-caption]').textContent(),/3 AP, te quedan 1/);
 assert.match(await aimPicker.locator('[data-aim-effect]').textContent(),/Crítico no letal: desestabiliza durante 1 fase enemiga/);
 const displayed=(await aimPicker.locator('[data-aim-outcomes]').getAttribute('aria-label')).match(/(\d+)% fallo · (\d+)% impacto · (\d+)% crítico/);
 assert.ok(displayed);assert.equal(displayed.slice(1).map(Number).reduce((a,b)=>a+b,0),100);
 assert.equal(100-Number(displayed[1]),Number((await aimPicker.locator('[data-aim-zone="torso"]').textContent()).match(/(\d+) %/)[1]));
 await pointAt(.5,.06);
 assert.equal(await aimPicker.locator('[data-aim-zone="torso"]').getAttribute('aria-pressed'),'false');
 assert.equal(await aimPicker.locator('[data-aim-zone="head"]').getAttribute('aria-pressed'),'true');
 assert.equal(await page.locator('#unit-ap-0').textContent(),wheelAP,'selecting and switching zones does not spend AP');
 assert.equal(await page.locator('#unit-ammo-0').textContent(),'12/12 · 36');
 await capture(page,{path:'artifacts/aimed-shot-selection.png'});
 await aimPicker.getByRole('button',{name:'Cancelar apuntado'}).click();
 await aimPicker.waitFor({state:'hidden'});
 assert.equal(await page.locator('#unit-ap-0').textContent(),wheelAP,'cancelling aim spends no AP');
 assert.equal(await page.locator('#unit-ammo-0').textContent(),'12/12 · 36','cancelling aim spends no ammunition');
 await clickWorld(5.5,4.5);await page.waitForFunction(()=>document.querySelector('#mission-phase').textContent.includes('ESCUADRA')&&document.querySelector('#unit-ap-0').textContent==='2/6 AP');
 await page.waitForFunction(()=>Number(document.querySelector('#game').dataset.cameraZoom)>1&&document.querySelector('#game').dataset.combatCameraMoving!=='true');
 await page.waitForFunction(()=>document.querySelector('#game').dataset.combatShade==='true');
 await capture(page,{path:'artifacts/fixture-combat-camera.png'});
 const focusedSamples=await sampleCombatCamera(page);
 assertStableCombatCamera(focusedSamples,{focused:true});
 console.log('COMBAT_CAMERA_BOT focused',JSON.stringify(focusedSamples.at(-1)));
 // Returning to the overview is a real player action, not a simulation mutation.
 await page.locator('#fit').click();
 const manualSamples=await sampleCombatCamera(page);
 assertStableCombatCamera(manualSamples,{focused:false});
 console.log('COMBAT_CAMERA_BOT manual',JSON.stringify(manualSamples.at(-1)));
 await capture(page,{path:'artifacts/fixture-combat-camera-manual.png'});
 await hoverWorld(5.5,4.5);await page.waitForFunction(()=>document.querySelector('#move-preview').textContent.includes('% acierto · Hasta 50 daño si acierta'));
 assert.equal(await page.locator('#unit-ammo-0').textContent(),'11/12 · 36');assert.equal(await page.locator('#unit-ammo-1').textContent(),'12/12 · 36');assert.ok(await page.locator('#reload-weapon').isEnabled());
 assert.ok(await page.locator('#loot-body').isVisible());assert.ok(await page.locator('#loot-body').isDisabled());await page.keyboard.press('KeyI');assert.equal(await page.locator('#operative-dossier').getAttribute('data-panel'),'inventory');assert.match(await page.locator('#dossier-carried-loot').textContent(),/Sin material recuperado/);assert.ok(await page.locator('.inventory-anatomy svg').isVisible());assert.ok(await page.locator('.field-equipment-layout #inventory-container-organizer').isVisible());assert.ok(await page.locator('.field-worn-equipment #inventory-primary').isVisible());assert.ok(await page.locator('#inventory-primary').isVisible());assert.ok(await page.locator('#inventory-secondary').isVisible());await page.keyboard.press('KeyI');assert.ok(await page.locator('#operative-dossier').isHidden());
 await page.locator('#dossier-0').click();assert.equal(await page.locator('#dossier-magazine').textContent(),'11/12');assert.equal(await page.locator('#dossier-reserve').textContent(),'36');assert.ok(await page.locator('#dossier-reload').isEnabled());assert.ok(await page.locator('#dossier-tab-armory').isHidden());await page.locator('#dossier-tab-stats').click();assert.equal(await page.locator('#dossier-shots').textContent(),'1');assert.equal(await page.locator('#dossier-dealt').textContent(),'50');assert.equal(await page.locator('#dossier-neutralizations').textContent(),'0');await page.keyboard.press('Escape');
 await page.locator('#overwatch').click();assert.equal(await page.locator('#unit-ap-0').textContent(),'0/6 AP');assert.equal(await page.locator('#overwatch').getAttribute('aria-pressed'),'true');assert.equal(await page.locator('#unit-state-0').textContent(),'Overwatch');assert.equal(await page.locator('#unit-pips-0 i.reserved').count(),2);assert.equal(await page.locator('#unit-reserve-0').isVisible(),true);
 await page.locator('#overwatch').click();assert.equal(await page.locator('#unit-ap-0').textContent(),'2/6 AP');assert.equal(await page.locator('#unit-pips-0 i.reserved').count(),0);assert.equal(await page.locator('#unit-reserve-0').isHidden(),true);await page.locator('#overwatch').click();await capture(page,{path:'artifacts/fixture-overwatch.png'});
 await page.locator('#pause').click();await page.waitForFunction(()=>document.querySelector('#mission-phase').textContent.includes('TURNO 2 · ESCUADRA'));assert.equal(await page.locator('#unit-ap-0').textContent(),'6/6 AP');assert.equal(await page.locator('#overwatch').getAttribute('aria-pressed'),'false');
 const beforeReload=await page.locator('#unit-ammo-0').textContent();assert.ok(/^1[01]\/12 · 36$/.test(beforeReload));await page.keyboard.press('KeyR');await page.waitForFunction(()=>document.querySelector('#mission-phase').textContent.includes('ESCUADRA')&&document.querySelector('#unit-ammo-0').textContent.startsWith('12/12'));assert.equal(await page.locator('#unit-ap-0').textContent(),'4/6 AP');assert.equal(await page.locator('#unit-ammo-0').textContent(),'12/12 · '+(36-(12-Number(beforeReload.split('/')[0]))));assert.ok(await page.locator('#reload-weapon').isDisabled());
 console.log('COMBAT_CAMERA_BOT completed turn change and reload');
 await page.locator('#restart').click();await deploy();await canvas.scrollIntoViewIfNeeded();await clickWorld(2.5,4.5);await page.waitForFunction(()=>document.querySelector('#mission-phase').textContent.includes('ESCUADRA')&&document.querySelector('#unit-ap-0').textContent==='4/6 AP');
 await clickWorld(5.5,4.5,{button:'right'});
 await page.locator('#fire-menu [data-mode="aim"]').click();
 await aimPicker.waitFor({state:'visible'});
 assert.equal(await aimPicker.locator('[data-aim-zone="torso"]').getAttribute('aria-pressed'),'true','new aim starts on the torso, not on a stale zone');
 await aimPicker.locator('[data-aim-zone="torso"]').click();
 await aimPicker.waitFor({state:'hidden'});
 await page.waitForFunction(()=>document.querySelector('#mission-phase').textContent.includes('ESCUADRA')&&document.querySelector('#unit-ap-0').textContent==='1/6 AP');
 assert.equal(await page.locator('#unit-ammo-0').textContent(),'11/12 · 36','confirmed aim spends exactly one round');
 await page.waitForFunction(()=>Number(document.querySelector('#game').dataset.cameraZoom)>1&&document.querySelector('#game').dataset.combatCameraMoving!=='true'&&document.querySelector('#game').dataset.combatShade==='true');
 assertStableCombatCamera(await sampleCombatCamera(page),{focused:true});
 console.log('COMBAT_CAMERA_BOT new mission focus recovered');
 assert.match(await page.locator('#status').textContent(),/Disparo localizado fallido|1 impacto · \d+ daño · torso/);
 await page.locator('#dossier-0').click();await page.locator('#dossier-tab-stats').click();
 assert.equal(await page.locator('#dossier-shots').textContent(),'1');
 await page.keyboard.press('Escape');
 await page.locator('#restart').click();await deploy();await canvas.scrollIntoViewIfNeeded();await clickWorld(2.5,4.5);await page.waitForFunction(()=>document.querySelector('#mission-phase').textContent.includes('ESCUADRA')&&document.querySelector('#unit-ap-0').textContent==='4/6 AP');
 await clickWorld(5.5,4.5,{button:'right'});
 await page.locator('#fire-menu [data-mode="burst"]').click();await page.waitForFunction(()=>document.querySelector('#mission-phase').textContent.includes('ESCUADRA')&&document.querySelector('#unit-ap-0').textContent==='1/6 AP');assert.equal(await page.locator('#unit-ammo-0').textContent(),'9/12 · 36');
 // Right-click on empty floor opens the wheel too.
 await clickWorld(6.5,4.5,{button:'right'});
 await page.locator('#fire-menu').waitFor({state:'visible'});assert.ok(await page.locator('#fire-menu [data-action="move"]').isVisible());await page.keyboard.press('Escape');assert.ok(await page.locator('#fire-menu').isHidden());
 // Right-click away from enemies: an actions-only menu (reload here, short on AP).
 await clickWorld(2.5,4.5,{button:'right'});
 await page.locator('#fire-menu').waitFor({state:'visible'});assert.equal(await page.locator('#fire-menu [data-mode]').count(),0);
 {const r=page.locator('#fire-menu-actions [data-action="reload"]');assert.ok(await r.isDisabled());assert.ok((await r.textContent()).includes('AP insuficientes'));}await page.keyboard.press('Escape');assert.ok(await page.locator('#fire-menu').isHidden());
 await page.locator('#restart').click();await deploy();await page.waitForFunction(()=>document.body.dataset.mode==='turns'&&document.querySelector('#mission-phase').textContent.includes('TURNO 1'));
 assert.equal(await page.locator('#reach-panel').count(),0);assert.equal(await page.locator('#overwatch').isHidden(),false);
 for(const width of [360,390,430]){await page.setViewportSize({width,height:844});await page.waitForTimeout(250);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'mobile horizontal overflow '+width);assert.equal(await page.locator('#controls-help').getAttribute('open'),null);assert.ok(await page.evaluate(()=>[...document.querySelectorAll('#bar button, #squad-hud button, #end-turn-top')].filter(b=>!b.closest('[hidden]')&&b.getClientRects().length>0).every(b=>{const r=b.getBoundingClientRect();return r.width>0&&r.left>=0&&r.right<=innerWidth})));assert.equal(await page.locator('#reach-panel').count(),0);}
 await page.setViewportSize({width:390,height:844});
 await page.waitForTimeout(250);
 assert.ok(await page.locator('#mobile-presentation').isHidden(),'narrow desktop remains unchanged');
 assert.ok(await page.locator('#touch-orders').isHidden(),'desktop has no touch orders button');
 assert.ok(await page.locator('#mobile-map-zoom').isHidden(),'desktop has no mobile map zoom');
 assert.equal(await page.locator('#bar .actions').evaluate(e=>getComputedStyle(e).display),'flex','narrow desktop retains original action palette');
 await capture(page,{path:'artifacts/fixture-mobile.png',fullPage:true});
 await page.unroute(pattern);
 await page.route(pattern,abortArtworkFixture);
 // Use a real touch context: temporary CDP emulation can be reset by Playwright
 // screenshot/viewport operations. Preserve the desktop context for later checks.
 const desktopPage=page;
 const desktopUrl=page.url();
 const touchState=await page.context().storageState();
 // Release the original Phaser canvas before opening another software GL scene.
 await desktopPage.goto('about:blank');
 const touchContext=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,storageState:touchState});
 page=await touchContext.newPage();canvas=page.locator('#game canvas');
 page.on('pageerror',e=>errors.push(e.message));
 await page.route(pattern,abortArtworkFixture);
 await page.addInitScript(()=>{try{localStorage.removeItem('tactical-shadowops.mission.v1');}catch{}});
 await page.goto(desktopUrl,{waitUntil:'domcontentloaded'});
 const cdp=await touchContext.newCDPSession(page);
 assert.ok(await page.evaluate(()=>navigator.maxTouchPoints>0&&matchMedia('(pointer:coarse)').matches),'touch context at boot');
 await page.waitForFunction(()=>document.querySelector('#game')?.dataset.spriteState==='fallback',{}, {timeout:15000});
 await assertNoTacticalView();assert.ok(await page.locator('#mobile-presentation').isHidden(),'presentation controls hidden before deployment');await deploy();
 assert.ok(await page.locator('#mobile-presentation').isVisible());
 const touchHelp=page.locator('#controls-help');
 await touchHelp.locator(':scope > summary').click();
 assert.ok(await touchHelp.locator('#touch-camera-help').isVisible());
 assert.match(await touchHelp.locator('#touch-camera-help').textContent(),/dos dedos.*Centrar.*Plano/);
 assert.ok(await touchHelp.locator('#touch-actions-help').isVisible());
 assert.ok(await touchHelp.locator('#pointer-actions-help').isHidden());
 await touchHelp.locator(':scope > summary').click();

 assert.equal(await page.locator('#mobile-rotate-hint').count(),0,'no redundant permanent rotation hint');
 assert.ok(await page.locator('#mobile-landscape').isVisible(),'explicit landscape button in portrait');
 assert.equal(await page.locator('#mobile-fullscreen').isVisible(),await page.evaluate(()=>document.fullscreenEnabled!==false&&typeof document.documentElement.requestFullscreen==='function'&&typeof document.exitFullscreen==='function'));
 for(const i of [0,1]){assert.ok(await page.locator('#initial-'+i).isVisible()||await page.locator('#portrait-'+i).isVisible(),'portrait operative identity remains visible');assert.ok(await page.locator('#dossier-'+i).isVisible());assert.ok(await page.locator('#stats-'+i).isHidden());}
 // Avoid full-page screenshot emulation changes until all touch assertions finish.
 // CDP dispatches actual touch events within the persistent touch context.
 assert.ok(await page.locator('#restart').isHidden(),'secondary actions start collapsed');
 await page.locator('#operation-settings summary').click();
 assert.ok(await page.locator('#restart').isVisible(),'restart is reachable through operation settings');
 await page.locator('#restart').click();
 await deploy();
 await page.waitForFunction(()=>document.querySelector('#mission-phase').textContent.includes('TURNO 1'));
 // Room-first by default. Existing coordinate-based smoke below deliberately
 // uses the overview so its authored world targets remain unchanged.
 assert.ok(parseInt(await page.locator('#zoom-level').textContent(),10)>100,'mobile deployment defaults to room framing');
 assert.equal(await page.locator('#mobile-map-zoom').getAttribute('aria-pressed'),'true');
 assert.equal(await page.locator('#unit-ap-0').textContent(),'6/6 AP','automatic framing spends no AP');
 const knownMap=page.locator('#known-map-dialog'),roomZoom=await page.locator('#zoom-level').textContent();
 await page.locator('#mobile-known-map').click();
 assert.ok(await knownMap.isVisible());assert.ok(await knownMap.locator('canvas').isVisible());
 const mapLegend=knownMap.getByRole('list',{name:'Leyenda del mapa'});
 assert.deepEqual(await mapLegend.getByRole('listitem').allTextContents(),['A la vista','Explorado','Sin reconocer','Objetivo','Extracción','Escuadra','Contacto visible','Rescate','Cuerpo visible']);
 assert.equal(await knownMap.locator('p').textContent(),'Consultar el plano no gasta AP ni acaba el turno. Pulsa una zona reconocida para centrar la cámara.');
 assert.ok(await mapLegend.evaluate(list=>{const d=list.closest('dialog');return d.scrollWidth<=d.clientWidth+1;}),'known map legend wraps without horizontal overflow');
 await knownMap.getByRole('button',{name:'Volver'}).click();
 assert.ok(await knownMap.isHidden());
 assert.equal(await page.locator('#zoom-level').textContent(),roomZoom,'known plan preserves room camera');
 assert.equal(await page.locator('#unit-ap-0').textContent(),'6/6 AP','known plan spends no AP');
 const mapRoomCenter=await page.locator('#game').getAttribute('data-camera-center');
 await page.locator('#mobile-known-map').tap();
 // The native close event is queued. A reopened plan must survive the old
 // event; its camera actions and redraw belong to the new opening.
 await knownMap.evaluate(dialog=>new Promise(resolve=>{
  dialog.addEventListener('close',()=>resolve(),{once:true});
  dialog.close();
  document.querySelector('#mobile-known-map').click();
 }));
 assert.ok(await knownMap.isVisible(),'rapid reopen leaves the new plan visible');
 const planObjective=knownMap.getByRole('button',{name:'Centrar objetivo'});
 assert.ok((await planObjective.boundingBox()).height>=44,'known objective focus is touch sized');
 await planObjective.tap();
 assert.ok(await knownMap.isHidden());
 assert.notEqual(await page.locator('#game').getAttribute('data-camera-center'),mapRoomCenter,'focus pans the camera only on request');
 assert.equal(await page.locator('#mobile-map-zoom').textContent(),'Centrar');
 assert.equal(await page.locator('#unit-ap-0').textContent(),'6/6 AP','objective focus spends no AP');
 assert.equal(await page.locator('#a0').getAttribute('aria-pressed'),'true');
 await page.locator('#mobile-map-zoom').tap();
 assert.equal(await page.locator('#game').getAttribute('data-camera-center'),mapRoomCenter,'recenter restores room tracking after map focus');
 // A real tap on the letterboxed landscape plan uses the drawn map, not the canvas box.
 await page.setViewportSize({width:744,height:360});
 await page.locator('#mobile-known-map').tap();
 const mapCanvas=knownMap.locator('canvas');
 await mapCanvas.waitFor({state:'visible'});
 const landscapeCenter=await page.locator('#game').getAttribute('data-camera-center');
 const planTaps=await mapCanvas.evaluate(c=>{
  const r=c.getBoundingClientRect(),scale=Math.min(r.width/c.width,r.height/c.height);
  const x0=(r.width-c.width*scale)/2,y0=(r.height-c.height*scale)/2;
  const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
  const point=([red,green,blue])=>{
   for(let y=2;y<c.height-2;y+=3)for(let x=2;x<c.width-2;x+=3){
    const i=(y*c.width+x)*4;
    if(pixels[i]===red&&pixels[i+1]===green&&pixels[i+2]===blue)return {x:x0+x*scale,y:y0+y*scale};
   }
   return null;
  };
  return {known:point([49,89,83]),unknown:point([13,36,48]),gutter:x0>4?{x:x0/2,y:r.height/2}:null};
 });
 assert.ok(planTaps.gutter&&planTaps.unknown&&planTaps.known,'landscape plan contains padding and both fog states');
 for(const position of [planTaps.gutter,planTaps.unknown]){
  await mapCanvas.tap({position});
  assert.ok(await knownMap.isVisible(),'padding and unknown map taps do not focus the camera');
  assert.equal(await page.locator('#game').getAttribute('data-camera-center'),landscapeCenter);
 }
 await mapCanvas.tap({position:planTaps.known});
 await knownMap.waitFor({state:'hidden'});
 assert.equal(await page.locator('#mobile-map-zoom').textContent(),'Centrar');
 assert.equal(await page.locator('#unit-ap-0').textContent(),'6/6 AP');
 assert.equal(await page.locator('#a0').getAttribute('aria-pressed'),'true');
 await page.locator('#mobile-map-zoom').tap();
 assert.equal(await page.locator('#game').getAttribute('data-camera-center'),landscapeCenter);
 await page.setViewportSize({width:390,height:844});
 await canvas.scrollIntoViewIfNeeded();
 const swipeBox=await canvas.boundingBox(),centerBefore=await page.locator('#game').getAttribute('data-camera-center');
 assert.ok(swipeBox);
 const sx=swipeBox.x+swipeBox.width*.65,sy=swipeBox.y+swipeBox.height*.52;
 // One burst, so a loaded runner cannot turn the swipe into a hold.
 await Promise.all([cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:sx,y:sy,id:1}]}),
  cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:sx-swipeBox.width*.25,y:sy,id:1}]}),
  cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})]);
 // The camera follows the drag on the next frame, so wait for it instead of
 // reading it in the same tick as the touch events.
 await page.waitForFunction(before=>document.querySelector('#game')?.dataset.cameraCenter!==before,centerBefore,{timeout:5000}).catch(()=>{});
 assert.notEqual(await page.locator('#game').getAttribute('data-camera-center'),centerBefore,'swipe moves the camera');
 assert.equal(await page.locator('#unit-ap-0').textContent(),'6/6 AP','swipe spends no AP');
 assert.ok(await page.locator('#fire-menu').isHidden(),'swipe never opens the radial');
 assert.equal(await page.locator('#mobile-map-zoom').textContent(),'Centrar');
 await page.locator('#mobile-map-zoom').click();
 await page.waitForFunction(before=>document.querySelector('#game')?.dataset.cameraCenter===before,centerBefore,{timeout:5000}).catch(()=>{});
 assert.equal(await page.locator('#game').getAttribute('data-camera-center'),centerBefore,'recenter restores room tracking');
 await page.locator('#mobile-map-zoom').click();
 assert.equal(await page.locator('#zoom-level').textContent(),'100%','overview is explicit');
 await canvas.scrollIntoViewIfNeeded();
 {
  const box=await canvas.boundingBox();assert.ok(box);
  const x=box.x+box.width/2,y=box.y+box.height/2;
  const state=()=>page.evaluate(()=>{
   const {agents,selected,turn}=JSON.parse(localStorage.getItem('tactical-shadowops.mission.v1')).sim.state;
   return {agents:agents.map(a=>[a.x,a.y,a.ap]),selected,turn};
  });
  const before=await state();
  const fingers=d=>[{x:x-d,y,id:1},{x:x+d,y,id:2}];
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:fingers(35)});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:fingers(65)});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  assert.ok(Number(await page.locator('#game').getAttribute('data-camera-zoom'))>1.5,'pinch enlarges the field');
  assert.equal(await page.locator('#mobile-map-zoom').textContent(),'Centrar');
  assert.deepEqual(await state(),before,'pinching changes neither operatives nor AP nor turn');
  assert.ok(await page.locator('#fire-menu').isHidden());
  await page.locator('#mobile-map-zoom').click();
  assert.equal(await page.locator('#mobile-map-zoom').textContent(),'Mapa','recenter restores room view');
  await page.locator('#mobile-map-zoom').click();
  assert.equal(await page.locator('#zoom-level').textContent(),'100%','overview unchanged after pinch');
 }
 const touchBox=await canvas.boundingBox();assert.ok(touchBox);
 // Overview uses a real tall viewport, with the fixed world centered.
 const worldTap=(b,x,y)=>[b.x+b.width*x/20,b.y+b.height/2+b.width*(y-6.5)/20];
 const [tx,ty]=worldTap(touchBox,4,1.5);
 assert.ok(touchBox.height>touchBox.width,'portrait camera is genuinely tall');
 try{
  assert.ok(await page.evaluate(()=>navigator.maxTouchPoints>0&&matchMedia('(pointer:coarse)').matches),'touch capability before dispatch');
  // One browser-owned native touch gesture keeps a short tap separate from
  // the genuine long hold below. Even concurrent dispatchTouchEvent calls
  // can be processed separately on a loaded runner (#1004, #1024).
  async function tap(x=tx,y=ty){await cdp.send('Input.synthesizeTapGesture',{x,y,duration:50,tapCount:1,gestureSourceType:'touch'});}
  assert.ok(await page.locator('#touch-orders').isVisible());
  assert.ok(await page.locator('#bar .actions').isHidden(),'permanent palette is hidden only on touch');
  await page.locator('#touch-orders').click();
  assert.equal(await page.locator('#touch-orders').getAttribute('aria-pressed'),'true');
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
  assert.equal(await page.locator('#touch-orders').getAttribute('aria-pressed'),'false','switching away cancels armed orders');
  await page.locator('#touch-orders').click();
  await canvas.scrollIntoViewIfNeeded();
  const contextBox=await canvas.boundingBox();assert.ok(contextBox);
  {
   const [x,y]=worldTap(contextBox,4,1.5);
   await Promise.all([cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]}),cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]})]);
   assert.ok(await page.locator('#fire-menu').isHidden(),'cancelling an armed touch never opens orders');
   assert.equal(await page.locator('#touch-orders').getAttribute('aria-pressed'),'false');
   await page.locator('#touch-orders').click();
  }
  {
   const [x,y]=worldTap(contextBox,4,1.5);
   const first={x,y,id:1},second={x:x+28,y:y+20,id:2};
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[first]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[first,second]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   assert.ok(await page.locator('#fire-menu').isHidden(),'two contacts never confirm the armed order');
   assert.equal(await page.locator('#touch-orders').getAttribute('aria-pressed'),'false','two contacts disarm the targeting mode');
   assert.equal(await page.locator('#unit-ap-0').textContent(),'6/6 AP');
   await page.locator('#touch-orders').click();
  }
  await tap(...worldTap(contextBox,4,1.5));
  await page.locator('#fire-menu').waitFor({state:'visible'});
  assert.equal(await page.locator('#touch-orders').getAttribute('aria-pressed'),'false');
  assert.equal(await page.locator('#unit-ap-0').textContent(),'6/6 AP','opening orders spends no AP');
  const radial=page.locator('#fire-menu');
  async function assertWheel(){
   const g=await radial.evaluate(e=>{
    const d=e.getBoundingClientRect(),buttons=[...e.querySelectorAll('#fire-menu-actions button,#fire-menu-close')].map(b=>b.getBoundingClientRect());
    const overlap=(a,b)=>a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1;
    return {circle:Math.abs(d.width-d.height)<2,inside:d.left>=0&&d.top>=0&&d.right<=innerWidth+1&&d.bottom<=innerHeight+1,targets:buttons.every(b=>b.width>=44&&b.height>=44&&b.left>=0&&b.top>=0&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1),separate:buttons.every((a,i)=>buttons.slice(i+1).every(b=>!overlap(a,b)))};
   });
   assert.ok(Object.values(g).every(Boolean),'mobile radial geometry '+JSON.stringify(g)+' viewport '+JSON.stringify(page.viewportSize()));
  }
  await assertWheel();
  await radial.locator('[data-context-group="attack"]').click();
  for(const id of ['smoke','lure','overwatch'])assert.ok(await radial.locator('[data-action="'+id+'"]').isVisible(),'attack includes '+id);
  assert.equal(await radial.locator('[data-action="suppress"]').count(),0,'do not advertise unsupported empty-tile fire');
  assert.equal(await page.locator('#unit-ap-0').textContent(),'6/6 AP','entering attack is not a command');
  await assertWheel();
  // Assert on the first layout after each resize, without waiting for a JS resize event.
  for(const [width,height] of [[730,280],[360,640],[844,390],[390,844],[730,280]]){
   await page.setViewportSize({width,height});await assertWheel();
  }
  await radial.locator('#fire-menu-close').click();
  await assertWheel();
  await page.setViewportSize({width:390,height:844});await assertWheel();
  await radial.locator('[data-context-group="move"]').click();
  assert.ok(await radial.locator('[data-action="move"]').isVisible());
  assert.equal(await radial.locator('[data-action="move"]').evaluate(e=>getComputedStyle(e).position),'absolute','touch orders are radial');
  await radial.locator('#fire-menu-close').click();
  await radial.locator('#fire-menu-close').click();
  assert.ok(await radial.isHidden());
  await canvas.scrollIntoViewIfNeeded();
  const normalBox=await canvas.boundingBox();assert.ok(normalBox);
  await tap(...worldTap(normalBox,4,1.5));
  await page.waitForFunction(()=>document.querySelector('#move-preview').textContent.includes('Toca de nuevo'),{},{timeout:8000});
  assert.match(await page.locator('#move-preview .readout-cost').textContent(),/^\d+ AP$/);
  assert.equal(await page.locator('#move-preview .readout-hint').textContent(),'Toca de nuevo para confirmar');
  assert.equal(await page.locator('#unit-ap-0').textContent(),'6/6 AP');
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
  assert.ok(await page.locator('#move-preview').isHidden(),'switching away clears the previous movement preview');
  // Blur clears the preview and may change the layout. Use the actual canvas
  // after layout/ResizeObserver have settled rather than old screen coordinates.
  await canvas.scrollIntoViewIfNeeded();
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const returnedBox=await canvas.boundingBox();assert.ok(returnedBox);
  const returnedPoint=worldTap(returnedBox,4,1.5);
  const returnedHit=await page.evaluate(([x,y])=>{const node=document.elementFromPoint(x,y);return {canvas:node===document.querySelector('#game canvas'),tag:node?.tagName,id:node?.id,dialogs:[...document.querySelectorAll('dialog[open]')].map(d=>d.id)};},returnedPoint);
  assert.ok(returnedHit.canvas,'return tap must hit the field: '+JSON.stringify(returnedHit));
  await tap(...returnedPoint);
  await page.waitForFunction(()=>document.querySelector('#move-preview').textContent.includes('Toca de nuevo'),{},{timeout:8000});
  assert.equal(await page.locator('#unit-ap-0').textContent(),'6/6 AP','first tap after returning only previews');
  // Holding a previously previewed destination must not commit the second tap.
  const holdBox=await canvas.boundingBox();assert.ok(holdBox);
  const [holdX,holdY]=worldTap(holdBox,4,1.5);
  const ammoBeforeHold=await page.locator('#unit-ammo-0').textContent();
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:holdX,y:holdY,id:1}]});
  await page.locator('#fire-menu').waitFor({state:'visible',timeout:3000});
  assert.equal(await page.locator('#unit-ap-0').textContent(),'6/6 AP','hold never confirms the previous preview');
  assert.ok(await page.locator('[data-context-group="move"]').isVisible());
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await page.locator('[data-context-group="move"]').click();
  assert.ok(await page.locator('#fire-menu-actions [data-action="move"]').isVisible());
  assert.equal(await page.locator('#unit-ammo-0').textContent(),ammoBeforeHold);
  assert.equal(await page.locator('#unit-ap-0').textContent(),'6/6 AP');
  assert.ok(await page.locator('#fire-menu').isVisible(),'release leaves context menu open');
  await page.locator('#fire-menu-close').click();
  await page.locator('#fire-menu-close').click();
  await canvas.scrollIntoViewIfNeeded();
  const tapBox=await canvas.boundingBox();
  await tap(...worldTap(tapBox,4,1.5));
  await page.waitForFunction(()=>document.querySelector('#move-preview').textContent.includes('Toca de nuevo'),{},{timeout:8000});
  assert.equal(await page.locator('#reach-panel').count(),0);assert.ok(await page.evaluate(()=>[...document.querySelectorAll('#bar button, #squad-hud button, #end-turn-top')].filter(b=>!b.closest('[hidden]')&&b.getClientRects().length>0).every(b=>{const r=b.getBoundingClientRect();return r.width>0&&r.left>=0&&r.right<=innerWidth})));
  // The dialog has opened and closed since normalBox was measured. Confirm
  // the same world point against the current canvas, not the old layout.
  const confirmBox=await canvas.boundingBox();assert.ok(confirmBox);
  const confirmPoint=worldTap(confirmBox,4,1.5);
  const confirmHit=await page.evaluate(([x,y])=>document.elementFromPoint(x,y)===document.querySelector('#game canvas'),confirmPoint);
  assert.ok(confirmHit,'second tap must hit the field');
  await tap(...confirmPoint);
  try{
   await page.waitForFunction(()=>document.querySelector('#mission-phase').textContent.includes('ESCUADRA')&&document.querySelector('#unit-ap-0').textContent!=='6/6 AP',{},{timeout:10000});
  }catch(error){
   // Capture only visible game state; never retry the tap or soften the assertion.
   const observed=await page.evaluate(([x,y])=>{
    const preview=document.querySelector('#move-preview'),field=document.querySelector('#game canvas');
    const hits=document.elementFromPoint(x,y),rect=field?.getBoundingClientRect();
    return {phase:document.querySelector('#mission-phase')?.textContent,
     ap:document.querySelector('#unit-ap-0')?.textContent,preview:preview?.textContent,previewHidden:preview?.hidden,
     fieldAtPoint:hits===field,fieldRect:rect&&{x:rect.x,y:rect.y,width:rect.width,height:rect.height},
     dialogs:[...document.querySelectorAll('dialog[open]')].map(node=>node.id)};
   },confirmPoint).catch(()=>null);
   console.error('Mobile move confirmation timeout:',JSON.stringify({confirmPoint,observed}));
   throw error;
  }
  // Rotating the same running touch scene must keep mission/AP and aspect ratio.
  const beforeRotation=await page.locator('#unit-ap-0').textContent();
  for(const [width,height] of [[800,360],[844,390],[932,430],[390,844]]){
   await page.setViewportSize({width,height});
   await page.waitForTimeout(250);
   // The landscape button follows an orientation media-query event, which can
   // land after the fixed pause on a busy runner: wait for it to settle.
   await page.waitForFunction(portrait=>{const b=document.getElementById('mobile-landscape');if(!b)return false;const r=b.getBoundingClientRect(),shown=r.width>0&&r.height>0&&getComputedStyle(b).visibility!=='hidden';return shown===portrait;},width<height,{timeout:5000}).catch(()=>{});
   const layout=await page.evaluate(()=>{
    const rect=id=>document.getElementById(id).getBoundingClientRect();
    const board=rect('game'),bar=rect('bar'),end=rect('pause'),camera=rect('camera-bar');
    const orders=document.querySelector('#bar>.deck-section:not(.command-section)'),actions=document.querySelector('#bar .actions');
    return {board:{width:board.width,height:board.height,left:board.left,right:board.right},barLeft:bar.left,endRight:end.right,endWidth:end.width,endBottom:end.bottom,cameraBottom:camera.bottom,orderHeight:orders.clientHeight,orderOverflow:getComputedStyle(orders).overflowY,columns:getComputedStyle(actions).gridTemplateColumns.split(' ').length,topHidden:document.getElementById('end-turn-top').getClientRects().length===0,scroll:document.documentElement.scrollWidth};
   });
   assert.ok(layout.board.width>0&&layout.board.height>0&&(width>height?Math.abs(layout.board.width/layout.board.height-width/height)<.12:layout.board.height>layout.board.width),'viewport adapts to orientation '+JSON.stringify(layout));
   assert.ok(await page.evaluate(()=>matchMedia('(pointer:coarse)').matches),'rotation retains coarse pointer');
   assert.equal(await page.locator('#mobile-rotate-hint').count(),0,'rotation does not introduce a redundant hint');
   assert.equal(await page.locator('#mobile-landscape').isVisible(),width<height,'landscape affordance follows orientation');
   assert.ok(layout.scroll<=width+1&&layout.endRight<=width+1&&layout.endWidth>0&&layout.topHidden,'mobile controls fit '+JSON.stringify(layout));
   if(width>height){
    assert.ok(await page.locator('#move-preview').evaluate(host=>{
     const wasHidden=host.hidden,children=[...host.childNodes];
     const warning=document.createElement('span');
     warning.className='readout-danger';
     warning.textContent='Amenazas observadas: 1 en visión, 1 bajo cobertura parcial, 1 fuera de alcance';
     try{
      host.hidden=false;host.replaceChildren(warning);
      return host.clientWidth>0&&host.scrollWidth<=host.clientWidth+1&&getComputedStyle(warning).whiteSpace==='normal';
     }finally{host.replaceChildren(...children);host.hidden=wasHidden;}
    }),'long movement warnings wrap without horizontal scrolling');
    const field=await page.locator('.field-frame').boundingBox();
    assert.ok(field.width>=width-20,'floating HUD uses the full field width '+JSON.stringify(field));
    assert.ok(layout.board.width>=width-20&&layout.barLeft>width*.65,'native wide battlefield with edge controls '+JSON.stringify(layout));
    const wideCanvas=await canvas.boundingBox();assert.ok(wideCanvas.width>=width-22&&wideCanvas.height>=height-16,'actual canvas fills landscape, not just its wrapper');
    for(const id of ['mobile-known-map','mobile-map-zoom','mobile-mission-details']){const b=page.locator('#'+id);assert.ok(await b.getAttribute('aria-label'));const r=await b.boundingBox();assert.ok(r.width>=44&&r.height>=44,'accessible map control');}
    assert.ok(await page.evaluate(()=>{const r=document.getElementById('game').getBoundingClientRect();return !!document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('#game');}),'center of battlefield receives input');
    assert.ok(layout.endBottom<=height+1&&layout.cameraBottom<=height+1,'turn and camera controls within landscape viewport '+JSON.stringify(layout));
    assert.equal(layout.orderHeight,0,'landscape uses context instead of permanent palette');
    const details=page.locator('#mobile-mission-details');
    const missionExit=page.locator('#mission-exit');
    assert.equal(await details.getAttribute('aria-expanded'),'false');
    assert.ok(await missionExit.isHidden(),'routine extraction detail starts collapsed');
    assert.ok(await page.locator('#mobile-field-feedback').isVisible(),'action feedback stays on field');
    assert.ok(await page.locator('#mobile-field-detection').textContent(),'live detection is retained');
    await details.click();assert.equal(await details.getAttribute('aria-expanded'),'true');
    assert.ok(await missionExit.isVisible(),'full extraction detail is reachable');
    await details.click();assert.ok(await missionExit.isHidden());
    assert.ok(await page.locator('#mission-phase').isVisible(),'phase is never collapsed');
    for(const n of [0,1]){
     const unit=page.locator('#a'+n),portrait=unit.locator('.unit-mark');
     const p=await portrait.boundingBox();assert.ok(p.width>=40&&p.height>=44,'portrait-led operative');
     assert.ok(await unit.locator('progress').isVisible(),'actual health bar retained');
     assert.ok(await page.locator('#unit-ap-'+n).isVisible(),'actual AP retained');
     assert.ok(await page.locator('#unit-ammo-'+n).isVisible(),'actual ammo retained');
     const inventory=await page.locator('#dossier-'+n).boundingBox();assert.ok(inventory.width>=44&&inventory.height>=44,'inventory touch target retained');
     const state=unit.locator('.unit-state');
     if(await unit.getAttribute('data-routine')==='true'&&await unit.getAttribute('data-watched')!=='true')assert.equal(await state.evaluate(e=>getComputedStyle(e).clipPath),'inset(50%)','routine status visually suppressed');
     else assert.equal(await state.evaluate(e=>getComputedStyle(e).clipPath),'none','meaningful status stays visible');
     const watchedLayout=await unit.evaluate(card=>{
      const routine=card.getAttribute('data-routine'),watched=card.getAttribute('data-watched');
      try{
       card.dataset.routine='true';card.dataset.watched='true';
       const status=card.querySelector('.unit-state');
       return {clip:getComputedStyle(status).clipPath,width:status.getBoundingClientRect().width};
      }finally{
       for(const [name,value] of [['data-routine',routine],['data-watched',watched]]){
        if(value===null)card.removeAttribute(name);else card.setAttribute(name,value);
       }
      }
     });
     assert.ok(watchedLayout.clip==='none'&&watchedLayout.width>1,'sight warning overrides routine clipping in landscape '+JSON.stringify(watchedLayout));
    }
    const squad=await page.locator('#squad-hud').boundingBox();
    const turn=await page.locator('#pause').boundingBox();
    assert.ok(squad.y+squad.height<=turn.y+2,'squad instruments do not overlap turn controls');
   }else{assert.equal(layout.orderHeight,0,'portrait uses context instead of permanent palette');assert.ok(await page.locator('#mobile-mission-details').isHidden());assert.ok(await page.locator('#mission-exit').isVisible(),'portrait retains mission details');}
   const withdraw=page.locator('#abort-mission');
   assert.ok(await withdraw.evaluate(button=>{const r=button.getBoundingClientRect();return button.parentElement.matches('.field-frame')&&r.width>=44&&r.height>=44&&r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1&&button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}),'withdrawal is a visible touch target without opening settings');
   assert.equal(await page.locator('#unit-ap-0').textContent(),beforeRotation,'rotation preserves AP');
   assert.match(await page.locator('#mission-phase').textContent(),/TURNO 1/);
  }
  // Physical phone regression: the old flex hint collapsed into a few pixels
  // and made the header taller than the entire battlefield.
  for(const width of [320,360,390,430]){
   await page.setViewportSize({width,height:740});await page.waitForTimeout(100);
   const portraitLayout=await page.evaluate(()=>{
    const rect=id=>document.querySelector(id).getBoundingClientRect();
    const header=rect('.mission-header'),board=rect('.field-frame'),panel=rect('#mobile-presentation');
    return {header:header.height,boardTop:board.top,panel:panel.height,buttons:[...document.querySelectorAll('#mobile-presentation button:not([hidden])')].map(e=>{const r=e.getBoundingClientRect();return {width:r.width,height:r.height,right:r.right};}),scroll:document.documentElement.scrollWidth};
   });
   assert.ok(portraitLayout.header<=190&&portraitLayout.boardTop<=260&&portraitLayout.panel<=100,'compact portrait header '+width+' '+JSON.stringify(portraitLayout));
   assert.ok(portraitLayout.buttons.every(b=>b.width>=44&&b.height>=44&&b.right<=width+1)&&portraitLayout.scroll<=width+1,'portrait touch controls fit '+JSON.stringify(portraitLayout));
  }
  // Match the physical phone with browser bars visible, not just tall emulators.
  await page.setViewportSize({width:360,height:600});await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(150);
  const compactHud=await page.evaluate(()=>{
   const rect=s=>document.querySelector(s).getBoundingClientRect();
   return {squad:rect('.squad-hud').height,header:rect('.mission-header').height,mapTop:rect('.field-frame').top,turnBottom:rect('#pause').bottom,actionsHeight:rect('#bar .actions').height,cameraBottom:rect('#camera-bar').bottom,scroll:document.documentElement.scrollWidth};
  });
  assert.ok(compactHud.squad<=78&&compactHud.header<=135&&compactHud.mapTop<=175,'portrait HUD stays compact '+JSON.stringify(compactHud));
  assert.ok(compactHud.turnBottom<=600&&compactHud.actionsHeight===0&&compactHud.cameraBottom<=600&&Math.abs(compactHud.turnBottom-compactHud.cameraBottom)<=4&&compactHud.scroll<=360,'critical combat controls fit real phone viewport '+JSON.stringify(compactHud));
  await page.locator('#dossier-0').click();
  assert.ok(await page.locator('#dossier-tab-stats').isVisible(),'stats remain reachable from compact inventory button');
  await page.locator('#dossier-tab-stats').click();
  assert.equal(await page.locator('#operative-dossier').getAttribute('data-panel'),'stats');
  await page.getByRole('button',{name:'Cerrar ficha'}).click();
  await page.setViewportSize({width:360,height:740});
  const fallback=page.locator('#mobile-fullscreen-status');
  await fallback.evaluate(e=>{e.textContent='Activa la rotación automática del móvil y gíralo para jugar en apaisado.';e.hidden=false;});
  assert.ok(await fallback.evaluate(e=>{const r=e.getBoundingClientRect(),p=e.parentElement.getBoundingClientRect();return r.width>=p.width-1&&r.height<=90;}),'manual fallback takes a full row, never a squeezed column');
  await fallback.evaluate(e=>{e.hidden=true;});
  // Match a short landscape browser viewport (navigation bars still visible).
  await page.setViewportSize({width:730,height:280});await page.waitForTimeout(250);
  const expanded=page.locator('#mobile-map-zoom');
  assert.ok(await expanded.isVisible());
  await expanded.click();
  assert.ok(parseInt(await page.locator('#zoom-level').textContent(),10)>100,'room view enlarges tactical area');
  assert.equal(await expanded.getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('#unit-ap-0').textContent(),beforeRotation,'camera zoom does not spend AP');
  await expanded.click();
  assert.equal(await page.locator('#zoom-level').textContent(),'100%');
  assert.equal(await expanded.getAttribute('aria-pressed'),'false');
  assert.ok(await page.evaluate(()=>document.querySelector('.field-frame').getBoundingClientRect().height>=innerHeight-12),'map uses almost all short viewport height');
  assert.ok(await page.locator('#bar').evaluate(e=>getComputedStyle(e).overflowY==='auto'),'short viewport has scrollable console');
  await page.locator('#touch-orders').scrollIntoViewIfNeeded();
  assert.ok(await page.locator('#touch-orders').evaluate(e=>{const r=e.getBoundingClientRect(),b=document.querySelector('#bar').getBoundingClientRect();return r.height>=44&&r.top>=b.top-1&&r.bottom<=b.bottom+1;}),'short console orders reachable');
  // Small split-screen / browser-chrome constrained viewport: even with the
  // wrapped legend scrolled to the bottom, return must remain a real hit target.
  // Run after camera-position assertions so the resize cannot perturb their baseline.
  await page.setViewportSize({width:360,height:280});await page.waitForTimeout(250);
  await page.locator('#mobile-known-map').tap();
  await knownMap.evaluate(dialog=>{dialog.scrollTop=dialog.scrollHeight;});
  const back=knownMap.getByRole('button',{name:'Volver'});
  assert.ok(await back.evaluate(button=>{
   const r=button.getBoundingClientRect(),d=button.closest('dialog').getBoundingClientRect();
   return r.top>=d.top&&r.bottom<=d.bottom&&button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  }),'known map return remains reachable after scrolling in a short viewport');
  await back.tap();
  assert.ok(await knownMap.isHidden());
  assert.equal(await page.locator('#unit-ap-0').textContent(),beforeRotation,'closing short plan spends no AP');
  await page.setViewportSize({width:390,height:844});await page.waitForTimeout(250);
  console.log('Touch confirmation, rotation, tactical zoom and short landscape passed');
  await capture(page,{path:'artifacts/touch-ap-confirmed.png'});
  await page.setViewportSize({width:844,height:390});
  await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await capture(page,{path:'artifacts/touch-landscape.png'});
  const withdraw=page.locator('#abort-mission');
  let withdrawalPrompt='';
  page.once('dialog',async d=>{withdrawalPrompt=d.message();await d.dismiss();});
  await withdraw.tap();
  assert.match(withdrawalPrompt,/Abandonar misión/);
  assert.ok(await withdraw.isVisible(),'cancelled withdrawal leaves mission active');
  assert.equal(await page.locator('#unit-ap-0').textContent(),beforeRotation,'cancelled withdrawal preserves AP');
  page.once('dialog',d=>d.accept());await withdraw.tap();
  await page.locator('#report').waitFor({state:'visible'});
  assert.ok(await withdraw.isHidden(),'settled withdrawal removes the action');
 }catch(error){console.log('Touch diagnostics',await page.evaluate(()=>({phase:document.querySelector('#mission-phase')?.textContent,preview:document.querySelector('#move-preview')?.textContent,ap:document.querySelector('#unit-ap-0')?.textContent,touchPoints:navigator.maxTouchPoints,hit:document.elementFromPoint(0,0)?.tagName})));await capture(page,{path:'artifacts/touch-failure.png',fullPage:true},true);throw error;}finally{await cdp.detach();await touchContext.close();page=desktopPage;canvas=page.locator('#game canvas');}
 await page.goto(desktopUrl,{waitUntil:'domcontentloaded'});
 await canvas.waitFor({state:'attached'});
 await page.waitForFunction(()=>document.querySelector('#game')?.dataset.spriteState==='fallback',{}, {timeout:15000});
 await deploy();
 await page.locator('#restart').click();await returnToBriefing(page);await page.locator('#briefing-back').click();
 await openFreeOperations(page);
 assert.ok(await page.locator('#operation-settings summary').isVisible());
 await page.locator('#operation-settings summary').click();
 await page.locator('#new-op').click();
 const code=await page.locator('#game').getAttribute('data-operation');
 assert.ok(Number(code)>=1000&&Number(code)<=9999);
 assert.equal((await launchOf(page)).get('op'),code);
 assert.equal(await page.locator('#op-label').textContent(),'Operación BE-'+code);
 assert.equal(await page.locator('body').getAttribute('data-mode'),'turns');
 assert.equal(await page.locator('#mode-realtime').count(),0);
 await enterBriefing();await deploy();await page.locator('#restart').click();
 assert.equal(await page.locator('#game').getAttribute('data-operation'),code);
 await deploy();
 assert.equal(await page.locator('#game').getAttribute('data-operation'),code);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'operation controls fit mobile');
 await freshReload();
 await page.waitForFunction(code=>document.querySelector('#game')?.dataset.operation===code&&document.body.dataset.mode==='turns',code);
 assert.equal(await page.locator('body').getAttribute('data-mode'),'turns');
 assert.equal(await page.locator('#mode-realtime').count(),0);
 assert.equal(await page.locator('#operation-settings').getAttribute('open'),null);
 await openFreeOperations(page);
 await page.locator('#operation-settings summary').click();
 await page.locator('#classic-op').click();
 assert.equal(await page.locator('#game').getAttribute('data-operation'),'0');
 assert.equal((await launchOf(page)).has('op'),false);
 await page.locator('#op-code').fill('BE-0000');
 await page.locator('#op-form button').click();
 assert.equal(await page.locator('#op-code').getAttribute('aria-invalid'),'true');
 assert.equal(await page.locator('#game').getAttribute('data-operation'),'0');
 await page.locator('#op-code').fill('BE-4821');
 await page.locator('#op-code').press('Enter');
 await page.waitForFunction(()=>document.querySelector('#game')?.dataset.operation==='4821');
 assert.equal((await launchOf(page)).get('op'),'4821');
 assert.equal(await page.locator('#op-code').getAttribute('aria-invalid'),null);
 assert.ok((await page.locator('#mission-secondary').textContent()).includes('INTEL OPCIONAL'));await enterBriefing();assert.ok(await page.locator('#briefing-optional').isVisible());assert.ok((await page.locator('#briefing-optional').textContent()).includes('hay más papeles'));
 await returnToBriefing(page);await page.locator('#briefing-back').click();
 const oldExit=await page.locator('#game').getAttribute('data-exit');
 await page.locator('#extraction-select').selectOption('alternate');
 assert.equal(await page.locator('#game').getAttribute('data-extraction'),'alternate');
 assert.notEqual(await page.locator('#game').getAttribute('data-exit'),oldExit);
 assert.equal((await launchOf(page)).get('ex'),'alt');
 const altExit=await page.locator('#game').getAttribute('data-exit');
 await deploy();await page.locator('#restart').click();await returnToBriefing(page);await page.locator('#briefing-back').click();
 assert.equal(await page.locator('#game').getAttribute('data-exit'),altExit);
 await page.locator('#security-select').selectOption('reinforced');
 assert.equal(await page.locator('#game').getAttribute('data-security'),'reinforced');
 assert.equal(await page.locator('#game').getAttribute('data-guard-count'),'5');
 assert.equal(await page.locator('#game').getAttribute('data-exit'),altExit);
 assert.equal((await launchOf(page)).get('sec'),'high');
 await deploy();await page.locator('#restart').click();await returnToBriefing(page);await page.locator('#briefing-back').click();
 assert.equal(await page.locator('#game').getAttribute('data-guard-count'),'5');
 await page.locator('#classic-op').click();
 assert.equal(await page.locator('#game').getAttribute('data-guard-count'),'4');
 assert.equal((await launchOf(page)).has('sec'),false);
 assert.equal(await page.locator('#game').getAttribute('data-exit'),oldExit);
 assert.equal((await launchOf(page)).has('ex'),false);
 assert.equal(await page.locator('#mission-secondary').evaluate(e=>e.hidden),true);
 {const layout=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('#predeployment-screen *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>innerWidth+1}).slice(0,12).map(e=>({id:e.id,tag:e.tagName,right:Math.round(e.getBoundingClientRect().right)}))}));assert.ok(layout.scroll<=layout.width,'code form fits mobile '+JSON.stringify(layout));}
 // Actual scenario selection rebuilds the scene instead of retaining the old baked map.
 await assertNoTacticalView();await openFreeOperations(page);await page.locator('#select-warehouse').click();
 await waitForLaunch(page,u=>u.searchParams.get('scenario')==='warehouse-v1');
 await page.waitForFunction(()=>document.querySelector('#game')?.dataset.scenario==='warehouse-v1'&&document.querySelector('#game').dataset.fittedFurniture==='25');
 assert.equal(await page.locator('#scenario-name').textContent(),'ALMACÉN INDUSTRIAL');
 assert.equal(await page.locator('#game').getAttribute('data-interior-props'),'25');
 assert.equal(await page.locator('#game').getAttribute('data-thin-walls'),'0');await assertNoTacticalView();
 await deploy();
 const withdrawalCount=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('tactical-shadowops:career:v1')||'{}').operatives?.Vega?.missions||0);
 const attemptsBefore=await withdrawalCount();page.once('dialog',d=>d.dismiss());await page.locator('#return-missions').click();
 assert.ok(await page.locator('#abort-mission').isVisible());assert.equal(await withdrawalCount(),attemptsBefore);
 page.once('dialog',d=>d.accept());await page.locator('#return-missions').click();await page.locator('#mission-selection').waitFor({state:'visible'});
 assert.equal(await withdrawalCount(),attemptsBefore+1);assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('tactical-shadowops:career:v1')).operatives.Vega.journal[0].aborted),true);
 await enterBriefing();await prepare(page);await page.locator('#briefing-0').click();await page.locator('#dossier-tab-stats').click();
 const withdrawalTotals=await page.evaluate(()=>JSON.parse(localStorage.getItem('tactical-shadowops:career:v1')).operatives.Vega);
 assert.equal(await page.locator('#dossier-service-withdrawals').textContent(),String(withdrawalTotals.withdrawals));
 assert.equal(await page.locator('#dossier-service-withdrawal-casualties').textContent(),String(withdrawalTotals.withdrawalCasualties));
 assert.match(await page.locator('#dossier-journal-list li').first().textContent(),/Retirada · Superviviente/);
 await page.getByRole('button',{name:'Cerrar ficha'}).click();await returnToBriefing(page);await page.locator('#briefing-back').click();
 await assertNoTacticalView();
 assert.equal(await page.locator('#select-warehouse').getAttribute('aria-pressed'),'true');
 assert.equal(await page.evaluate(()=>localStorage.getItem('tactical-shadowops.mission.v1')),null);
 // A squad without renown cannot pick a corporate site for a free operation.
 assert.equal(await page.locator('#select-lab').isDisabled(),true,'corporate sites wait for street reputation');
 assert.ok(await page.locator('#select-lab').isHidden(),'and nothing on the board gives them away');
 for(const id of ['#select-new-lab','#select-new-datacenter'])assert.equal(await page.locator(id).isDisabled(),true,id+' waits for street reputation');
 assert.equal(await page.locator('#select-new-warehouse').isDisabled(),false,'underworld sites stay open');
 const economyKey='tactical-shadowops:economy:v1';
 // From here on the squad has its street reputation, as later corporate steps need.
 await page.evaluate(key=>{const wallet=JSON.parse(localStorage.getItem(key));wallet.mercenary={...(wallet.mercenary??{}),reputation:Math.max(15,wallet.mercenary?.reputation??0)};localStorage.setItem(key,JSON.stringify(wallet));},economyKey);
 await freshReload();await page.locator('#mission-selection').waitFor({state:'visible',timeout:30000});
 await openFreeOperations(page);
 assert.equal(await page.locator('#select-lab').isDisabled(),false,'street reputation opens corporate sites');
 await page.locator('#select-lab').click();await waitForLaunch(page,u=>u.searchParams.get('scenario')==='lab-v1');
 await page.waitForFunction(()=>document.querySelector('#game')?.dataset.scenario==='lab-v1'&&document.querySelector('#game').dataset.fittedFurniture==='23');
 await openFreeOperations(page);await page.locator('#select-warehouse').click();await waitForLaunch(page,u=>u.searchParams.get('scenario')==='warehouse-v1');
 await page.waitForFunction(()=>document.querySelector('#game')?.dataset.scenario==='warehouse-v1'&&document.querySelector('#game').dataset.fittedFurniture==='25');
 await deploy();await page.locator('#restart').click();
 assert.equal(await page.locator('#game').getAttribute('data-scenario'),'warehouse-v1');
 await deploy();assert.equal(await page.locator('#game').getAttribute('data-scenario'),'warehouse-v1');
 await capture(page,{path:'artifacts/warehouse-scenario.png',fullPage:true});
 await page.locator('#operation-settings summary').click();
 assert.equal(await page.locator('#new-op').isDisabled(),true);
 if(await page.locator('#abort-mission').isVisible())page.once('dialog',d=>d.accept());
 await page.locator('#scenario-select').selectOption('lab-v1');
 await waitForLaunch(page,u=>u.searchParams.get('scenario')==='lab-v1');
 await page.waitForFunction(()=>document.querySelector('#game')?.dataset.scenario==='lab-v1'&&document.querySelector('#game').dataset.fittedFurniture==='23');
 assert.equal(await page.locator('#scenario-name').textContent(),'LABORATORIO HELIX');
 await capture(page,{path:'artifacts/lab-scenario.png',fullPage:true});
 await page.locator('#operation-settings summary').click().catch(()=>{});
 await page.locator('#scenario-select').selectOption('black-envelope');
 await waitForLaunch(page,u=>!u.searchParams.has('scenario'));
 await page.waitForFunction(()=>document.querySelector('#game')?.dataset.scenario==='black-envelope'&&document.querySelector('#game').dataset.fittedFurniture==='10');
 assert.equal(await page.locator('#game').getAttribute('data-interior-props'),'17');
 // Ctrl+R: a deployed mission resumes exactly where it was, even if armory preferences changed.
 await enterBriefing();if(!await page.locator('#difficulty-options').isVisible())await page.locator('#briefing-settings-details > summary').click();await page.locator('#difficulty-scarce-resources').check();await page.locator('#difficulty-timed-extraction').check();await deploy();assert.match(await page.locator('#mission-deadline').textContent(),/24 RONDAS/);await page.keyboard.press('Digit1');await clickWorld(2.5,4.5);
 await page.waitForFunction(()=>document.querySelector('#mission-phase').textContent.includes('ESCUADRA')&&document.querySelector('#unit-ap-0').textContent!=='6/6 AP');
 const apBefore=await page.locator('#unit-ap-0').textContent(),phaseBefore=await page.locator('#mission-phase').textContent(),ammoBefore=await page.locator('#unit-ammo-0').textContent();
 await page.evaluate(()=>{const key='tactical-shadowops:deployment:v1',data=JSON.parse(localStorage.getItem(key)||'{"version":1,"choices":{}}');data.choices.Vega={primary:data.choices.Vega?.primary==='p90'?'p226':'p90',secondary:null};localStorage.setItem(key,JSON.stringify(data));});
 const resumeViewport=page.viewportSize();
 await page.setViewportSize({width:1280,height:900});
 const resumeHud=page.locator('#desktop-hud-toggle');
 await resumeHud.click();
 await page.waitForFunction(()=>document.querySelector('#desktop-hud-toggle').getAttribute('aria-pressed')==='true');
 await page.reload({waitUntil:'domcontentloaded'});await page.locator('#pause').waitFor({state:'visible',timeout:20000});
 assert.equal(await resumeHud.getAttribute('aria-pressed'),'true','immersive preference survives a reload in the same tab');
 await resumeHud.click();
 assert.equal(await resumeHud.getAttribute('aria-pressed'),'false');
 await page.setViewportSize(resumeViewport);
 assert.equal(await page.locator('#deploy-squad').isVisible(),false,'resumed without the briefing');
 assert.equal(await page.locator('#unit-ap-0').textContent(),apBefore);assert.equal(await page.locator('#mission-phase').textContent(),phaseBefore);assert.equal(await page.locator('#unit-ammo-0').textContent(),ammoBefore);assert.equal(await page.locator('#game').getAttribute('data-difficulty'),'scarce-resources,timed-extraction');assert.match(await page.locator('#mission-deadline').textContent(),/24 RONDAS/);
 // Reuse the initialized Chromium page and its deterministic fallback artwork.
 // Explicitly discard the ordinary mission before starting the campaign.
 // Black Ledger does not hire nobodies: give the squad its street reputation first.
 await page.evaluate(()=>{const key='tactical-shadowops:economy:v1',wallet=JSON.parse(localStorage.getItem(key)||'null')??{version:1,starterWalletRepaired:true,balance:100,issued:0,settled:0};wallet.mercenary={...(wallet.mercenary??{}),reputation:Math.max(15,wallet.mercenary?.reputation??0)};localStorage.setItem(key,JSON.stringify(wallet));});
 await freshReload();await page.locator('#mission-selection').waitFor({state:'visible',timeout:30000});
 await page.locator('#hub-open-comms').click();
 // Now there is a name on the other end, and a way in at every size.
 {const before=page.viewportSize();
  for(const [width,height] of [[1728,850],[1366,768],[1024,640],[360,800],[390,844],[430,932]]){
   await page.setViewportSize({width,height});assert.ok(await page.locator('#campaign-start').isVisible());
   if(width>=1024)assert.ok(await page.locator('#campaign-start').evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight),'the way in fits '+width);
   assert.equal(await page.locator('#hub-chapter-progress [aria-current=step]').count(),1);assert.match(await page.locator('#hub-chapter').textContent(),/CAPÍTULO 01/);
  }
  await page.setViewportSize(before);}
 await page.locator('#campaign-start').click();
 await waitForLaunch(page,u=>u.searchParams.get('campaign')==='black-ledger'&&u.searchParams.get('stage')==='0'&&u.searchParams.get('scenario')==='lab-v1');
 await page.locator('#mission-briefing').waitFor({state:'visible',timeout:60000});assert.match(await page.locator('#briefing-campaign').textContent(),/Etapa 1\/3/);
 await prepare(page);await page.locator('#deploy-squad').click();await page.locator('#game canvas').waitFor({state:'visible'});
 await page.reload({waitUntil:'domcontentloaded'});await page.locator('#pause').waitFor({state:'visible',timeout:20000});
 assert.equal((await launchOf(page)).get('stage'),'0');assert.equal(await page.locator('#deploy-squad').isVisible(),false);
 // Start with the dossier carried and the squad one move from the exit.
 const campaignSaveKey='tactical-shadowops.mission.v1';
 await page.waitForFunction(key=>!!localStorage.getItem(key),campaignSaveKey);
 const campaignFixture=await page.evaluate(key=>{
  const save=JSON.parse(localStorage.getItem(key)),s=save.sim.state;
  Object.assign(s.agents[0],{x:3.5,y:1.5,ap:s.agents[0].apMax,route:[]});
  Object.assign(s.agents[1],{x:1.5,y:2.5,route:[]});
  Object.assign(s,{carrier:0,selected:0});
  return save;
 },campaignSaveKey);
 await page.addInitScript(({key,fixture})=>{
  if(sessionStorage.getItem('campaign-exit-fixture'))return;
  localStorage.setItem(key,JSON.stringify(fixture));
  sessionStorage.setItem('campaign-exit-fixture','1');
 },{key:campaignSaveKey,fixture:campaignFixture});
 await page.reload({waitUntil:'domcontentloaded'});
 await page.locator('#game canvas').waitFor({state:'visible',timeout:60000});
 const campaignExitPoint=await page.locator('#game').evaluate(g=>{
  const r=g.querySelector('canvas').getBoundingClientRect();
  const [w,h]=g.dataset.cameraViewport.split(',').map(Number),[cx,cy]=g.dataset.cameraCenter.split(',').map(Number),z=Number(g.dataset.cameraZoom);
  return {x:r.left+r.width*(w/2+(2.5*48-cx)*z)/w,y:r.top+r.height*(h/2+(1.5*48-cy)*z)/h};
 });
 await page.mouse.click(campaignExitPoint.x,campaignExitPoint.y);
 const campaignReport=page.locator('#report'),nextStage=campaignReport.locator('#report-campaign-next');
 await nextStage.waitFor({state:'visible'});
 assert.match(await campaignReport.locator('#report-campaign').textContent(),/Siguiente: Banco Aurelia/);
 const campaignViewport=page.viewportSize();
 await page.setViewportSize({width:730,height:280});
 assert.ok(await nextStage.evaluate(button=>{
  const rect=button.getBoundingClientRect(),body=document.querySelector('#report .report-body');
  return button.closest('footer')&&body.scrollTop===0&&body.scrollHeight>body.clientHeight&&rect.height>=44&&rect.top>=0&&rect.bottom<=innerHeight;
 }),'campaign continuation stays in view on short screens without scrolling the dossier');
 assert.ok(await campaignReport.locator('#report-missions').isVisible(),'return to base remains available');
 await nextStage.click();
 await waitForLaunch(page,u=>u.searchParams.get('stage')==='1'&&u.searchParams.get('scenario')==='bank-v1');
 await page.locator('#mission-briefing').waitFor({state:'visible',timeout:60000});
 assert.match(await page.locator('#briefing-campaign').textContent(),/Etapa 2\/3/);
 await page.setViewportSize(campaignViewport);
 // A fresh context isolates stock purchases from the earlier weapon wallet assertions.
 // Release the completed desktop WebGL scene before opening another context.
 await page.close();
  if(assetState!=='premium'){console.warn('::warning::Live R2 artwork unavailable; see HTTP/CORS diagnostics. Deterministic premium and outage tests remain mandatory.');if(process.env.REQUIRE_LIVE_SPRITES==='1')assert.equal(assetState,'premium');}
  console.log('TACTICAL_BROWSER_SHARD_PASSED field');
 }
 if(runShard('maps')){
 // Generated maps open, deploy and resume; nothing here needs an earlier page.
 const page=await fullHudPage({viewport:{width:1280,height:1000}});
 page.on('pageerror',e=>errors.push(e.message));
 // Laboratories open their doors to a crew with a name.
 await page.addInitScript(()=>{const key='tactical-shadowops:economy:v1';if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:0,settled:0,mercenary:{reputation:40}}));});
 await page.goto(url+'/?scenario=facility-v1-42',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#game')?.dataset.scenario==='facility-v1-42'&&document.querySelector('#game').dataset.fittedFurniture==='5');
 assert.ok(await page.locator('#select-facility').isVisible());assert.ok(await page.locator('#select-new-facility').isVisible());
 await openFreeOperations(page);await page.locator('#open-briefing').click();await prepare(page);await page.locator('#deploy-squad').click();await page.locator('#game canvas').waitFor({state:'visible'});
 assert.ok(await page.locator('#game canvas').evaluate(c=>c.width>=26*48&&c.height>=17*48));
 await page.reload({waitUntil:'domcontentloaded'});await page.locator('#pause').waitFor({state:'visible',timeout:20000});
 assert.equal((await launchOf(page)).get('scenario'),'facility-v1-42');assert.equal(await page.locator('#deploy-squad').isVisible(),false);
 await page.goto(url+'/?scenario=facility-v2-42',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#game')?.dataset.scenario==='facility-v2-42'&&document.querySelector('#game').dataset.fittedFurniture==='5');
 assert.equal(await page.locator('#facility-version').inputValue(),'2');assert.equal(await page.locator('#facility-seed').inputValue(),'42');
 await openFreeOperations(page);await page.locator('#open-briefing').click();await prepare(page);await deployAnyway(page);await page.locator('#game canvas').waitFor({state:'visible'});
 await page.reload({waitUntil:'domcontentloaded'});await page.locator('#pause').waitFor({state:'visible',timeout:20000});
 assert.equal((await launchOf(page)).get('scenario'),'facility-v2-42');assert.equal(await page.locator('#deploy-squad').isVisible(),false);
 await page.goto(url+'/?scenario=facility-v5-0',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#game')?.dataset.scenario==='facility-v5-0'&&document.querySelector('#game').dataset.fittedFurniture==='5');
 assert.equal(await page.locator('#facility-version').inputValue(),'5');assert.equal(await page.locator('#facility-seed').inputValue(),'0');
 await openFreeOperations(page);
 await page.locator('.facility-seed-panel summary').click();
 await page.locator('#facility-version').selectOption('5');
 await page.locator('#facility-seed').fill('10');
 await page.locator('#facility-seed-form button[type=submit]').click();
 await waitForLaunch(page,u=>u.searchParams.get('scenario')==='facility-v5-10');
 await page.waitForFunction(()=>document.querySelector('#game')?.dataset.scenario==='facility-v5-10'&&document.querySelector('#game').dataset.fittedFurniture==='5');
 assert.equal(await page.locator('#facility-version').inputValue(),'5');assert.equal(await page.locator('#facility-seed').inputValue(),'10');
 await page.goto(url+'/?scenario=warehouse-proc-v1-42',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#game')?.dataset.scenario==='warehouse-proc-v1-42'&&Number(document.querySelector('#game').dataset.fittedFurniture)>=14);
 assert.equal(await page.locator('#facility-version').inputValue(),'warehouse-v1');assert.equal(await page.locator('#facility-seed').inputValue(),'42');assert.ok(await page.locator('#select-new-warehouse').isVisible());
 await page.locator('.facility-seed-panel summary').click();
 const fullWarehouseId='warehouse-proc-v1-4294967295';
 await page.locator('#facility-seed').fill(fullWarehouseId);assert.equal(await page.locator('#facility-seed').inputValue(),fullWarehouseId);
 await page.locator('#facility-seed-form button[type=submit]').click();await waitForLaunch(page,u=>u.searchParams.get('scenario')===fullWarehouseId);
 await page.waitForFunction(id=>document.querySelector('#game')?.dataset.scenario===id&&Number(document.querySelector('#game').dataset.fittedFurniture)>=14,fullWarehouseId);
 assert.equal(await page.locator('#facility-seed').inputValue(),'4294967295');
 await openFreeOperations(page);await page.locator('#open-briefing').click();await prepare(page);await deployAnyway(page);await page.locator('#game canvas').waitFor({state:'visible'});
 assert.ok(await page.locator('#game canvas').evaluate(c=>c.width>=29*48&&c.height>=19*48));
 await page.reload({waitUntil:'domcontentloaded'});await page.locator('#pause').waitFor({state:'visible',timeout:20000});
 assert.equal((await launchOf(page)).get('scenario'),fullWarehouseId);assert.equal(await page.locator('#deploy-squad').isVisible(),false);
 await page.goto(url+'/?scenario=lab-proc-v1-42',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#game')?.dataset.scenario==='lab-proc-v1-42'&&Number(document.querySelector('#game').dataset.fittedFurniture)>0);
 assert.equal(await page.locator('#facility-version').inputValue(),'lab-v1');assert.equal(await page.locator('#facility-seed').inputValue(),'42');assert.ok(await page.locator('#select-new-lab').isVisible());
 await openFreeOperations(page);await page.locator('#open-briefing').click();await prepare(page);await deployAnyway(page);await page.locator('#game canvas').waitFor({state:'visible'});
 assert.ok(await page.locator('#game canvas').evaluate(c=>c.width>=30*48&&c.height>=23*48));
 await page.reload({waitUntil:'domcontentloaded'});await page.locator('#pause').waitFor({state:'visible',timeout:20000});
 assert.equal((await launchOf(page)).get('scenario'),'lab-proc-v1-42');assert.equal(await page.locator('#deploy-squad').isVisible(),false);
 await page.goto(url+'/?scenario=datacenter-proc-v1-42',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#game')?.dataset.scenario==='datacenter-proc-v1-42'&&Number(document.querySelector('#game').dataset.fittedFurniture)>0);
 assert.equal(await page.locator('#facility-version').inputValue(),'datacenter-v1');assert.equal(await page.locator('#facility-seed').inputValue(),'42');assert.ok(await page.locator('#select-new-datacenter').isVisible());
 await openFreeOperations(page);await page.locator('#open-briefing').click();await prepare(page);await deployAnyway(page);await page.locator('#game canvas').waitFor({state:'visible'});
 assert.ok(await page.locator('#game canvas').evaluate(c=>c.width>=32*48&&c.height>=23*48));
 await page.reload({waitUntil:'domcontentloaded'});await page.locator('#pause').waitFor({state:'visible',timeout:20000});
 assert.equal((await launchOf(page)).get('scenario'),'datacenter-proc-v1-42');assert.equal(await page.locator('#deploy-squad').isVisible(),false);
 await page.close();
  console.log('TACTICAL_BROWSER_SHARD_PASSED maps');
 }
 if(runShard('stock')){
 const stockPage=await fullHudPage({viewport:{width:390,height:844}});
 try{
  stockPage.on('pageerror',e=>errors.push(e.message));
  let marketArtAvailable=false;
   const roomArt=await ensureNexoRoomArt();
  const roomSource=roomArt?'r2':'fixture';
  await stockPage.route('**/market-bg.webp',route=>marketArtAvailable?route.fulfill({status:200,contentType:roomArt?'image/webp':'image/png',body:roomArt??Buffer.from(png,'base64')}):abortArtworkFixture(route));
  await stockPage.goto(url,{waitUntil:'domcontentloaded'});
  await stockPage.locator('#game canvas').waitFor({state:'attached',timeout:60000});
  await stockPage.locator('#mission-selection').waitFor({state:'visible',timeout:60000});
  // The earlier desktop smoke uses a square sprite fixture for every WebP.
  // Exercise the panorama independently; never label a fixture as R2.
  let depotArtBytes=null;
  try{
   const response=await fetch(DEFAULT_DEPOT_ART_URL,{signal:AbortSignal.timeout(6000)});
   if(response.ok&&response.headers.get('content-type')?.startsWith('image/webp')){
    const data=Buffer.from(await response.arrayBuffer());
    if(data.length<=8*1024*1024&&data.subarray(0,4).toString()==='RIFF'&&data.subarray(8,12).toString()==='WEBP')depotArtBytes=data;
   }else await response.body?.cancel();
  }catch(error){console.warn('Armory real art unavailable:',error.name);}
  const depotFixture=depotArtBytes?null:await stockPage.evaluate(()=>{
   const canvas=document.createElement('canvas');canvas.width=500;canvas.height=200;
   const ctx=canvas.getContext('2d');ctx.fillStyle='#32454a';ctx.fillRect(0,0,500,200);
   return canvas.toDataURL('image/png').split(',')[1];
  });
  const depotSource=depotArtBytes?'r2':'fixture';
  await stockPage.route(DEFAULT_DEPOT_ART_URL,route=>route.fulfill({status:200,contentType:depotArtBytes?'image/webp':'image/png',body:depotArtBytes??Buffer.from(depotFixture,'base64')}));
  await stockPage.setViewportSize({width:1728,height:1000});
  await stockPage.locator('#open-stock-selection').click();
  await stockPage.waitForFunction(()=>document.querySelector('.depot-room')?.dataset.depotArt==='premium',{},{timeout:10000});
  const panorama=stockPage.locator('.depot-room .depot-panorama');
  assert.ok(await panorama.isVisible(),'loaded panorama is visible');
  const dimensions=await panorama.evaluate(img=>[img.naturalWidth,img.naturalHeight]);
  console.log('Armory visual evidence',depotSource,JSON.stringify(dimensions));
  await capture(stockPage,{path:'artifacts/squad-depot-panorama-'+depotSource+'.png'});
  // This fresh account has no outstanding deployment. Exercise renaming here,
  // not in the previous reload fixture that intentionally leaves a run issued.
  const nicknameRack=stockPage.locator('.depot-live-rack');
  // Ammunition at a glance, linked to the weapons that fire it.
  const ammoChip=stockPage.locator('.ammo-glance-chip[data-caliber=".25 ACP"]');
  assert.match(await ammoChip.textContent(),/40/);
  await ammoChip.hover();
  assert.ok(await stockPage.locator('.ammo-glance-cell:hover .ammo-glance-detail').isVisible());
  assert.equal(await nicknameRack.locator('[data-caliber-lit]').count(),2,'both Ravens light up with their caliber');
  await capture(stockPage,{path:'artifacts/squad-depot-ammo-glance.png'});
  // Right click acts on the exact weapon under the pointer.
  await nicknameRack.locator('[data-rack-serial="2"]').click({button:'right'});
  const rackMenu=stockPage.locator('.rack-menu');
  assert.ok(await rackMenu.isVisible());assert.match(await rackMenu.textContent(),/#2/);
  for(const id of ['inspect','mark','maintain','identify','sell'])assert.equal(await rackMenu.locator('[data-menu-action="'+id+'"]').count(),1,'menu offers '+id);
  const menuBox=await rackMenu.boundingBox();assert.ok(menuBox.x>=0&&menuBox.y>=0&&menuBox.x+menuBox.width<=1728&&menuBox.y+menuBox.height<=1000,'menu stays on screen');
  await capture(stockPage,{path:'artifacts/squad-depot-context-menu.png'});
  await stockPage.keyboard.press('Escape');
  assert.equal(await rackMenu.count(),0);assert.ok(await stockPage.locator('#squad-stock').isVisible(),'Escape closes only the menu');
  assert.ok(await nicknameRack.locator('[data-rack-serial="2"]').evaluate(node=>node===document.activeElement));
  await inspectFromRack(stockPage,nicknameRack.locator('[data-rack-serial="2"]'));
  const rename=stockPage.locator('[data-rename-serial="2"]');
  assert.ok(await rename.isEnabled());
  const markEditor=stockPage.locator('[data-mark-serial="2"]');
  await rename.click();
  await markEditor.locator('[data-mark-name]').fill('La Vieja');
  await markEditor.locator('[data-mark-tag="red"]').click();
  await markEditor.locator('[data-mark-save]').click();
  await stockPage.waitForFunction(()=>document.querySelector('[data-stock-serial="2"]')?.textContent.includes('La Vieja'));
  assert.equal(await nicknameRack.locator('[data-rack-serial="2"]').getAttribute('data-tag'),'red','rack plaque carries the colour mark');
  assert.match(await nicknameRack.locator('[data-rack-serial="2"] .depot-rack-model-name').textContent(),/La Vieja/);
  assert.ok(!(await stockPage.locator('[data-stock-serial="1"]').textContent()).includes('La Vieja'));
  assert.match(await nicknameRack.locator('[data-rack-serial="2"]').getAttribute('aria-label'),/La Vieja/);
  await stockPage.locator('[data-rename-serial="2"]').click();
  await stockPage.locator('[data-mark-serial="2"] [data-mark-name]').fill('');
  await stockPage.locator('[data-mark-serial="2"] [data-mark-tag=""]').click();
  await stockPage.locator('[data-mark-serial="2"] [data-mark-save]').click();
  await stockPage.waitForFunction(()=>!document.querySelector('[data-stock-serial="2"]')?.textContent.includes('La Vieja'));
  assert.equal(await nicknameRack.locator('[data-rack-serial="2"]').getAttribute('data-tag'),null);
  await stockPage.locator('.depot-inspection-clear').click();
  // The depot remains escapable even after scrolling its contents in a short viewport.
  const depotViewport=stockPage.viewportSize(),depotClose=stockPage.getByRole('button',{name:'Cerrar almacén'});
  for(const size of [{width:730,height:280},{width:360,height:280}]){
   await stockPage.setViewportSize(size);
   assert.ok(await depotClose.evaluate(button=>{
    const dialog=button.closest('dialog');dialog.scrollTop=dialog.scrollHeight;
    const r=button.getBoundingClientRect(),bounds=dialog.getBoundingClientRect();
    // Sideways the whole room fits; only the narrow layout needs to scroll.
    return (innerWidth>600||dialog.scrollTop>0)&&dialog.scrollWidth<=dialog.clientWidth&&r.top>=bounds.top&&r.bottom<=bounds.bottom&&button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
   }),'depot close stays a visible hit target after scrolling a short viewport');
  }
  await depotClose.click();assert.ok(await stockPage.locator('#squad-stock').isHidden());
  await stockPage.setViewportSize(depotViewport);
  await stockPage.unroute(DEFAULT_DEPOT_ART_URL);
  await stockPage.setViewportSize({width:390,height:844});
  await stockPage.locator('#open-fixer-selection').click();
  await stockPage.waitForFunction(()=>document.querySelector('#fixer-market').dataset.artState==='fallback');
  assert.ok(await stockPage.locator('#fixer-funds').isVisible());
  await stockPage.getByRole('button',{name:'Cerrar mercado'}).click();
  // Layout and trade fixture deliberately exercises the full legacy assortment.
  await stockPage.evaluate(()=>{const key='tactical-shadowops:economy:v1',wallet=JSON.parse(localStorage.getItem(key));const fullNexoFixture={weapons:Object.fromEntries(['service','sidearm','glock17','p226','usp','mp5','uzi','p90','mp7'].map(id=>[id,3])),accessories:{suppressor:3,optic:3,'extended-mag':3},ammo:{'9mm-surplus':8,'9mm-standard':8,'9mm-premium':1}};localStorage.setItem(key,JSON.stringify({...wallet,ammoStock:{...wallet.ammoStock,'9mm-premium':5},vendorStock:fullNexoFixture,gadgetStock:{jammers:0,vendorJammers:6},nexoReputation:{version:1,wins:0,recent:[],legacy:true}}));});
  marketArtAvailable=true;
  await stockPage.locator('#open-fixer-selection').click();
  await stockPage.waitForFunction(()=>document.querySelector('#fixer-market').dataset.artState==='ready');
  assert.equal(await stockPage.locator('#fixer-funds').textContent(),'100 €');
  assert.equal(await stockPage.locator('#market-status').textContent(),'');
  assert.equal(await stockPage.locator('#market-status').evaluate(node=>node.getBoundingClientRect().height),0,'no duplicate balance row before a trade');
  const firstOffer=stockPage.locator('#market-list [data-market-weapon]:visible').first();
  assert.equal(await stockPage.locator('#market-list .fixer-item-details,#market-list meter,#market-list .fixer-item-metrics').count(),0,'no dashboard stats in Nexo');
  const offerArt=firstOffer.locator('.weapon-family-art'),inspection=offerArt.locator('.nexo-stat-overlay'),statsToggle=offerArt.locator('.nexo-stat-toggle');
  assert.equal(await inspection.locator('dd').count(),7,'all seven game statistics remain available');
  // The earlier viewport resize can leave the pointer over the newly opened offer.
  // Establish the genuinely non-hovered state before testing the hover transition.
  await firstOffer.locator('.fixer-item-head').hover();
  await inspection.waitFor({state:'hidden'});
  assert.ok(await inspection.isHidden());
  const fundsBeforeInspection=await stockPage.locator('#fixer-funds').textContent();
  const cardHeight=await firstOffer.evaluate(node=>node.getBoundingClientRect().height);
  await offerArt.hover();
  await inspection.waitFor({state:'visible'});
  assert.equal(await firstOffer.evaluate(node=>node.getBoundingClientRect().height),cardHeight,'hover does not resize a listing');
  await firstOffer.locator('.fixer-item-head').hover();
  await inspection.waitFor({state:'hidden'});
  await statsToggle.click();
  await inspection.waitFor({state:'visible'});
  await capture(stockPage,{path:'artifacts/nexo-artwork-stats-390.png'});
  await statsToggle.press('Escape');
  await inspection.waitFor({state:'hidden'});
  assert.ok(await stockPage.locator('#fixer-market').isVisible(),'Escape dismisses the tag without closing Nexo');
  await firstOffer.locator('.fixer-item-head').hover();
  await statsToggle.press('Enter');
  await inspection.waitFor({state:'visible'});
  await statsToggle.press('Enter');
  await inspection.waitFor({state:'hidden'});
  assert.equal(await stockPage.locator('#fixer-funds').textContent(),fundsBeforeInspection,'inspection does not trade');
  const titleBackground=await firstOffer.locator('.fixer-item-head').evaluate(title=>getComputedStyle(title).backgroundColor);
  assert.equal(titleBackground,'rgba(0, 0, 0, 0)','weapon heading is no longer a nested panel');
  assert.equal(await stockPage.locator('#market-list .nexo-showcase-nav').count(),0);
  assert.equal(await stockPage.locator('#market-list .armory-item:visible').count(),5,'all pistols for sale are visible in the mobile catalogue');
  await captureNexo(stockPage,'weapons-390',roomSource);
  // The actual portrait slot is separate from controls even when the art
  // loader is exercised with a tiny deterministic image fixture.
  for(const width of [360,390,430]){
   await stockPage.setViewportSize({width,height:844});
   const layout=await stockPage.evaluate(()=>{
    const dialog=document.querySelector('#fixer-market'),terminal=dialog.querySelector('.fixer-terminal'),copy=terminal.children[1],funds=terminal.querySelector('.fixer-funds');
    const portrait=getComputedStyle(terminal,'::before');
    return {image:portrait.backgroundImage,height:parseFloat(portrait.height),copyBelow:copy.getBoundingClientRect().top-terminal.getBoundingClientRect().top>=parseFloat(portrait.height)-1,fundsBelow:funds.getBoundingClientRect().top>=copy.getBoundingClientRect().bottom-1,overflow:dialog.scrollWidth>dialog.clientWidth+1};
   });
   assert.match(layout.image,/url\(/);
   assert.ok(layout.height>=150&&layout.copyBelow&&layout.fundsBelow&&!layout.overflow,'Nexo portrait remains unobstructed at '+width+'px');
  }
  for(const width of [820,980]){
   await stockPage.setViewportSize({width,height:820});
   const crop=await stockPage.evaluate(()=>{
    const terminal=document.querySelector('#fixer-market .fixer-terminal');
    const portrait=getComputedStyle(terminal,'::before');
    // Nexo's 2:1 asset begins to show his hair at y≈76 in the 864px source.
    const scale=Math.max(terminal.clientWidth/1728,parseFloat(portrait.height)/864);
    const hiddenSourceTop=(864*scale-parseFloat(portrait.height))*parseFloat(portrait.backgroundPositionY)/100/scale;
    return {hiddenSourceTop,copyBelow:terminal.children[1].offsetHeight>0};
   });
   assert.ok(crop.hiddenSourceTop<76&&crop.copyBelow,'tablet crop retains the top of Nexo’s head at '+width+'px');
  }
  for(const [width,height] of [[1024,600],[1280,600],[1366,650],[1728,830],[1920,1080]]){
   await stockPage.setViewportSize({width,height});
   const layout=await stockPage.evaluate(()=>{
    const dialog=document.querySelector('#fixer-market'),station=dialog.querySelector('.nexo-contact-station'),terminal=station.querySelector('.fixer-terminal'),copy=terminal.children[1],portrait=getComputedStyle(terminal,'::before');
    const left=station.getBoundingClientRect(),right=dialog.querySelector('#market-list').getBoundingClientRect(),item=dialog.querySelector('#market-list .armory-item:not([hidden])').getBoundingClientRect(),bounds=dialog.getBoundingClientRect();
    return {image:portrait.backgroundImage,height:parseFloat(portrait.height),copyBelow:copy.getBoundingClientRect().top-terminal.getBoundingClientRect().top>=parseFloat(portrait.height)-1,side:left.right<=right.left,visibleItem:item.top<right.bottom-60,outerOverflow:dialog.scrollHeight>dialog.clientHeight+1,horizontal:dialog.scrollWidth>dialog.clientWidth+1,bottom:right.bottom<=bounds.bottom+1,outerHeight:[dialog.clientHeight,dialog.scrollHeight],rackHeight:[dialog.querySelector('#market-list').clientHeight,dialog.querySelector('#market-list').scrollHeight],tracks:getComputedStyle(dialog).gridTemplateRows,overflowingChildren:[...dialog.children].filter(e=>!e.hidden&&e.getClientRects().length&&e.getBoundingClientRect().bottom>bounds.bottom+1).map(e=>({id:e.id,tag:e.tagName,bottom:Math.round(e.getBoundingClientRect().bottom-bounds.bottom)}))};
   });
   assert.match(layout.image,/url\(/);
   const low=width>=1200&&height<=735;
   assert.ok(layout.height>=(low?70:150)&&layout.copyBelow&&layout.side&&layout.visibleItem&&!layout.outerOverflow&&!layout.horizontal&&layout.bottom,'Nexo and merchandise fit side by side '+width+'x'+height+' '+JSON.stringify(layout));
   assert.ok(await stockPage.locator('#market-filter').isHidden(),'desktop filters start collapsed');
   const rack=await stockPage.locator('#market-list').evaluate(list=>{
    const cards=[...list.querySelectorAll('[data-market-weapon]')],rect=list.getBoundingClientRect();
    const boxes=cards.map(card=>card.getBoundingClientRect()),sprites=cards.map(card=>card.querySelector('.weapon-art-viewport').getBoundingClientRect().height);
    return {count:cards.length,columns:boxes.filter(b=>Math.abs(b.top-boxes[0].top)<2).length,compact:sprites.every(h=>h>=60&&h<=100),noOverflow:cards.every(c=>c.scrollWidth<=c.clientWidth+1),firstRowActions:cards.filter((_,i)=>Math.abs(boxes[i].top-boxes[0].top)<2).every(c=>c.querySelector('.fixer-item-actions').getBoundingClientRect().bottom<=rect.bottom+1),allCardsFit:boxes.every(b=>b.top>=rect.top-1&&b.bottom<=rect.bottom+1),allPricesFit:cards.every(c=>c.querySelector('.market-price').getBoundingClientRect().bottom<=rect.bottom+1)};
   });
   assert.ok(rack.count===5&&rack.columns===(low?5:width>=1500?3:2)&&rack.compact&&rack.noOverflow,'compact multi-item weapon rack '+width+'x'+height+' '+JSON.stringify(rack));
   if(low&&height>=650)assert.ok(rack.allCardsFit&&rack.allPricesFit,'the whole shelf fits a scaled laptop window '+JSON.stringify(rack));
   if(height>=830)assert.ok(rack.firstRowActions,'first row trade actions are visible without scrolling');
   if(width>=1728&&height>=830)assert.ok(rack.allCardsFit&&rack.allPricesFit,'five complete pistol offers fit without scrolling '+width+'x'+height+' '+JSON.stringify(rack));
   if(width===1728)await captureNexo(stockPage,'counter-1728',roomSource);
  }
  await stockPage.setViewportSize({width:390,height:844});
  const filterToggle=stockPage.getByRole('button',{name:'Filtros',exact:true});
  assert.ok(await stockPage.locator('#market-filter').isHidden());
  await filterToggle.click();
  assert.equal(await filterToggle.getAttribute('aria-expanded'),'true');
  await stockPage.locator('#market-filter').selectOption('owned');
  const activeFilters=stockPage.getByRole('button',{name:'Filtros activos',exact:true});
  await activeFilters.click();
  assert.ok(await stockPage.locator('#market-filter').isHidden());
  assert.equal(await stockPage.locator('#market-filter').inputValue(),'owned');
  await stockPage.locator('[data-market-category="smgs"]').click();
  assert.match(await stockPage.locator('#market-list').textContent(),/No tienes nada de esto/);
  await stockPage.getByRole('button',{name:'Ver lo que hay a la venta'}).click();
  assert.equal(await stockPage.locator('#market-filter').inputValue(),'all');
  assert.equal(await stockPage.locator('[data-market-category="smgs"]').getAttribute('aria-pressed'),'true');
  assert.equal(await filterToggle.getAttribute('aria-expanded'),'false');
  assert.ok(await stockPage.evaluate(()=>!!document.activeElement?.dataset.marketWeapon),'focus returns to the first visible weapon after resetting filters');
  await stockPage.locator('[data-market-category="pistols"]').click();

  assert.ok(await stockPage.locator('#fixer-funds').isVisible());
  assert.ok(await stockPage.evaluate(()=>{const d=document.querySelector('#fixer-market');return d.scrollWidth<=d.clientWidth+1;}),'market art does not introduce horizontal overflow');
  await stockPage.locator('button[data-nexo-counter="stock"]').click();
  assert.ok(await stockPage.locator('#market-stock').isVisible());assert.ok(await stockPage.locator('#market-list').isHidden());assert.ok(await stockPage.locator('#market-accessories').isHidden());assert.equal(await stockPage.locator('#market-stock').getAttribute('open'),'');
  const sortRow=await stockPage.locator('#market-sort').evaluate(select=>{
   const label=select.closest('.fixer-control').querySelector('label');
   return Math.abs(label.getBoundingClientRect().top+label.offsetHeight/2-select.getBoundingClientRect().top-select.offsetHeight/2)<3;
  });
  assert.ok(sortRow,'mobile supply sorting fits on one line');
  await captureNexo(stockPage,'supplies-390',roomSource);
  assert.equal(await stockPage.locator('#market-stock .nexo-showcase-nav').count(),0);
  assert.equal(await stockPage.locator('[data-stock-offer]:visible').count(),4);
  assert.ok(await stockPage.locator('#jammer-buy').isVisible());
  assert.ok(await stockPage.locator('#jammer-sell').isHidden(),'nothing to sell yet');
  await stockPage.locator('[data-market-side="owned"]').click();
  assert.ok(await stockPage.locator('[data-stock-offer="jammer"]').isHidden());
  assert.equal(await stockPage.locator('#market-stock [data-stock-buy]').count(),0,'the selling side never offers a purchase');
  assert.ok(await stockPage.locator('[data-stock-sell="9mm-premium"]').isVisible(),'loose rounds are listed, though he takes full boxes');
  await stockPage.locator('[data-market-side="all"]').click();
  const jammerOffer=stockPage.locator('[data-stock-offer="jammer"]');
  assert.match(await jammerOffer.locator('[data-market-price="jammer"]').textContent(),/60 €/);
  assert.equal(await jammerOffer.locator('#jammer-buy').textContent(),'Comprar');
  assert.match(await jammerOffer.locator('#jammer-buy').getAttribute('aria-label'),/60 €/);
  assert.doesNotMatch(await jammerOffer.locator('.market-vendor-stock').textContent(),/€/);
  for(const width of [1280,390]){
   await stockPage.setViewportSize({width,height:844});
   assert.equal(await stockPage.locator('[data-stock-offer]:visible').count(),4);
   assert.ok(await stockPage.locator('[data-stock-offer]').evaluateAll(cards=>cards.every(c=>c.scrollWidth<=c.clientWidth+1&&c.querySelector('.nexo-supply-art').getBoundingClientRect().height<=95)));
  }
  await stockPage.locator('[data-nexo-service="identify"]').click();
  assert.ok(await stockPage.locator('#market-stock').isHidden());
  await stockPage.locator('[data-nexo-service="trade"]').click();
  assert.ok(await stockPage.locator('#market-stock').isVisible());
  assert.equal(await stockPage.locator('[data-stock-offer]:visible').count(),4);
  for(const width of [360,390,430]){
   await stockPage.setViewportSize({width,height:844});
   assert.equal(await stockPage.locator('#fixer-market').evaluate(e=>e.scrollWidth>e.clientWidth+1),false);
   const serviceBoxes=await stockPage.locator('.nexo-service-nav button:visible').evaluateAll(buttons=>buttons.map(b=>{const r=b.getBoundingClientRect();return {top:r.top,height:r.height,width:r.width};}));
   assert.equal(serviceBoxes.length,3);
   assert.ok(serviceBoxes.every(b=>Math.abs(b.top-serviceBoxes[0].top)<1&&b.height>=44&&b.width>=44),'one row of accessible Nexo destinations');
  }
  await stockPage.setViewportSize({width:1280,height:900});
  // Exercise the illustrated layout independently of the optional CDN asset.
  // Loader unit tests cover successful decode and fallback; this synthetic
  // image checks real CSS, native service controls and mobile compatibility.
  const stations=stockPage.locator('.nexo-service-nav');
  // Capture the configured room before inserting the synthetic test image.
  // Optional external art remains diagnostic, never a deployment gate.
  const configuredRoom=stations.locator('img.nexo-station-panorama');
  if(await configuredRoom.count()){
   try{
    await configuredRoom.waitFor({state:'visible',timeout:5000});
    const dimensions=await configuredRoom.evaluate(img=>[img.naturalWidth,img.naturalHeight]);
    console.log('Nexo configured station visual evidence',JSON.stringify(dimensions));
    for(const [width,height] of [[1280,900],[1728,830]]){
     await stockPage.setViewportSize({width,height});
     await capture(stations,{path:'artifacts/nexo-stations-configured-'+width+'.png'});
    }
   }catch(error){console.warn('Nexo configured station evidence unavailable:',String(error.message).split('\n')[0]);}
   finally{await stockPage.setViewportSize({width:1280,height:900});}
  }
  await stations.evaluate(async nav=>{
   // A slow or failed real image must not change the synthetic layout later.
   // Keep successfully loaded art for subsequent evidence; detach pending art.
   const configured=nav.querySelector('img.nexo-station-panorama');
   if(configured?.hidden){configured.remove();nav.dataset.nexoStationArt='fallback';}
   const canvas=document.createElement('canvas');canvas.width=400;canvas.height=300;
   const ctx=canvas.getContext('2d');
   ['#705638','#445c4c','#625343','#3e5257'].forEach((color,i)=>{ctx.fillStyle=color;ctx.fillRect(i%2*200,Math.floor(i/2)*150,200,150);});
   const image=document.createElement('img');image.className='nexo-station-panorama';image.dataset.stationFixture='true';image.alt='';image.setAttribute('aria-hidden','true');
   image.src=canvas.toDataURL('image/png');await image.decode();
   nav.dataset.previousStationArt=nav.dataset.nexoStationArt??'fallback';
   nav.append(image);nav.dataset.nexoStationArt='ready';
  });
  const sceneFixture=stations.locator('[data-station-fixture]');
  assert.ok(await sceneFixture.isVisible(),'illustrated desktop navigation displays the room');
  const quadrants=await stations.evaluate(nav=>{
   const image=nav.querySelector('[data-station-fixture]').getBoundingClientRect();
   const buttons=[...nav.querySelectorAll('button[data-nexo-service]')].filter(b=>b.checkVisibility()).map(b=>{const r=b.getBoundingClientRect();return {id:b.dataset.nexoService,x:r.x,y:r.y,w:r.width,h:r.height};});
   return {buttons,ratio:image.width/image.height,inside:buttons.every(b=>b.x>=image.x-2&&b.y>=image.y-2&&b.x+b.w<=image.right+2&&b.y+b.h<=image.bottom+2)};
  });
  const roomPriority=await stations.evaluate(nav=>{
   const dialog=nav.closest('#fixer-market'),portrait=dialog.querySelector('.fixer-terminal');
   const room=nav.getBoundingClientRect();
   const portraitHeight=parseFloat(getComputedStyle(portrait,'::before').height);
   return {roomHeight:room.height,portraitHeight,roomWidth:room.width,overflow:dialog.scrollWidth>dialog.clientWidth+1};
  });
  assert.ok(roomPriority.roomHeight>roomPriority.portraitHeight&&roomPriority.roomWidth>=340&&!roomPriority.overflow,'room takes visual priority over portrait on roomy desktop '+JSON.stringify(roomPriority));
  assert.equal(quadrants.buttons.length,3);
  assert.ok(Math.abs(quadrants.ratio-4/3)<.03&&quadrants.inside,'three native hotspots fit the room');
  const [tradeZone,identifyZone,maintainZone]=quadrants.buttons;
  assert.ok(tradeZone.x<identifyZone.x&&tradeZone.y<maintainZone.y&&Math.abs(tradeZone.y-identifyZone.y)<2,'station order matches the artwork contract');
  for(const mode of ['identify','maintain','trade']){
   const control=stations.locator('[data-nexo-service="'+mode+'"]');
   if(mode==='maintain'){await control.focus();await control.press('Enter');}else await control.click();
   assert.equal(await stockPage.locator('#fixer-market').getAttribute('data-nexo-mode'),mode);
   assert.equal(await control.getAttribute('aria-pressed'),'true');
   assert.equal(await stations.locator('button[aria-pressed="true"]').count(),1);
  }
  assert.ok(await stockPage.locator('#market-stock').isVisible(),'returning to trade restores the selected counter');
  // A persistent selection must remain distinguishable from hover, with or
  // without the optional room illustration. Inspect the painted CSS state.
  for(const artState of ['ready','fallback']){
   await stations.evaluate((nav,state)=>{nav.dataset.nexoStationArt=state;},artState);
   const otherStation=stations.locator('[data-nexo-service="identify"]');
   await otherStation.hover();
   const styles=await stations.evaluate(nav=>{
    const active=nav.querySelector('button[aria-pressed="true"]');
    const hovered=nav.querySelector('[data-nexo-service="identify"]');
    return [active,hovered].map(button=>{
     const style=getComputedStyle(button);
     return {pressed:button.getAttribute('aria-pressed'),background:style.backgroundImage,shadow:style.boxShadow,border:style.borderTopColor};
    });
   });
   assert.equal(styles[0].pressed,'true');
   assert.equal(styles[1].pressed,'false');
   assert.notEqual(styles[0].background,styles[1].background,artState+' selection differs from hover');
   assert.notEqual(styles[0].shadow,styles[1].shadow,artState+' selection retains its persistent marker');
   if(artState==='ready'){
    assert.equal(styles[0].border,'rgba(0, 0, 0, 0)','selected furniture has no rectangular frame');
    assert.equal(styles[1].border,'rgba(0, 0, 0, 0)','hover lights the furniture without a rectangular frame');
   }
  }
  await stations.evaluate(nav=>{nav.dataset.nexoStationArt='ready';});
  await stockPage.setViewportSize({width:390,height:844});
  assert.ok(await sceneFixture.isHidden(),'narrow screens retain the existing service navigation');
  assert.ok(await stations.locator('button:visible').evaluateAll(nodes=>nodes.every(node=>{const r=node.getBoundingClientRect();return r.width>=44&&r.height>=44;})),'mobile targets remain accessible');
  await stations.evaluate(nav=>{nav.querySelector('[data-station-fixture]')?.remove();nav.dataset.nexoStationArt=nav.dataset.previousStationArt;delete nav.dataset.previousStationArt;});
  await stockPage.setViewportSize({width:1280,height:900});
  // Trade flow on the service lot (40 €): two purchases exhaust the 100 €, as the focus checks expect.
  const buy=stockPage.locator('[data-stock-buy="9mm-standard"]'),sell=stockPage.locator('[data-stock-sell="9mm-standard"]');
  assert.ok(await sell.isDisabled());
  const supplyCounter=await stockPage.locator('[data-stock-offer="9mm-surplus"]').evaluate(card=>{
   const a=card.querySelector('.nexo-supply-art').getBoundingClientRect(),b=card.querySelector('.market-stock-actions').getBoundingClientRect();
   return a.height>=70&&a.height<=95&&a.bottom<=b.top+1&&b.bottom<=card.closest('details').getBoundingClientRect().bottom+1;
  });
  assert.ok(supplyCounter,'supply art and trade actions share the counter');
  const crateStyles=await stockPage.locator('#market-stock-list .nexo-ammo-crate').evaluateAll(nodes=>nodes.map(node=>({grade:node.dataset.ammoQuality,background:getComputedStyle(node).backgroundImage,label:node.textContent})));
  const surplusCrate=crateStyles.find(row=>row.grade==='surplus'),standardCrate=crateStyles.find(row=>row.grade==='standard'),premiumCrate=crateStyles.find(row=>row.grade==='premium');
  assert.ok(surplusCrate&&standardCrate&&premiumCrate,'all canonical ammunition grades have physical crate representations');
  assert.equal(new Set([surplusCrate.background,standardCrate.background,premiumCrate.background]).size,3,'crate finishes distinguish ammunition grades');
  assert.deepEqual([surplusCrate.label,standardCrate.label,premiumCrate.label],['EXCEDENTE','SERVICIO','PREMIUM']);
  const shelf=await stockPage.locator('[data-stock-offer="9mm-surplus"]').evaluate(card=>{
   const title=getComputedStyle(card.querySelector('strong')),actions=card.querySelector('.market-stock-actions');
   const buttons=[...actions.querySelectorAll('button')].map(button=>button.getBoundingClientRect());
   return {titleBorder:parseFloat(title.borderBottomWidth),width:actions.clientWidth,buttonWidths:buttons.map(b=>b.width),minHeight:Math.min(...buttons.map(b=>b.height))};
  });
  assert.equal(shelf.titleBorder,0,'supply labels no longer divide each item with a form heading');
  assert.ok(shelf.minHeight>=44&&shelf.buttonWidths.every(w=>w<shelf.width*.65),'compact trade controls retain accessible targets '+JSON.stringify(shelf));
  // A few loose premium rounds: he buys only full boxes, and the sale stays legible while blocked.
  assert.equal(await stockPage.locator('[data-stock-offer="9mm-surplus"] .market-price').evaluate(node=>getComputedStyle(node).color),'rgb(56, 41, 25)','price remains legible on its physical tag');
  await stockPage.locator('[data-market-side="owned"]').click();
  const looseRounds=stockPage.locator('[data-stock-offer="9mm-premium"]');
  assert.equal(await looseRounds.getAttribute('data-market-unavailable'),'true');
  assert.ok(await looseRounds.locator('[data-stock-sell]').isDisabled());
  assert.equal(await looseRounds.evaluate(card=>getComputedStyle(card).filter),'none','blocked merchandise keeps its original artwork colors');
  assert.equal(await looseRounds.locator('[data-stock-sell]').evaluate(node=>getComputedStyle(node).opacity),'1','disabled controls remain legible without enabling transactions');
  await stockPage.locator('[data-market-side="all"]').click();
  await captureNexo(stockPage,'supplies-1280',roomSource);
  await buy.click();await buy.click();
  assert.equal(await stockPage.locator('#fixer-market').getAttribute('data-nexo-reaction'),'confirmed');
  assert.match(await stockPage.locator('.fixer-terminal p:visible').textContent(),/compra registrada/);
  assert.match(await stockPage.locator('#fixer-funds').textContent(),/20 €/);
  assert.equal(await sell.evaluate(e=>e===document.activeElement),true,'supply focus moves to enabled sale after funds run out');
  assert.equal(await stockPage.locator('[data-stock-count="9mm-standard"]').textContent(),'40');
  assert.equal(await stockPage.locator('[data-stock-offer]:visible').count(),4);
  await stockPage.reload({waitUntil:'domcontentloaded'});
  await stockPage.locator('#game canvas').waitFor({state:'attached',timeout:60000});
  await stockPage.locator('#mission-selection').waitFor({state:'visible',timeout:60000});
  await stockPage.locator('#open-stock-selection').click();
  const liveAmmo=stockPage.locator('[data-supply-group="ammo"] [data-supply-item="9mm-standard"]');
  assert.equal(await liveAmmo.locator('xpath=..').locator('.ammo-glance-lot[data-quality="standard"] b').textContent(),'40','purchased lots persist on the physical shelf');
  await liveAmmo.click();
  const ammoRecord=stockPage.locator('#depot-shelf-ammo [data-stock-item="9mm-standard"] details');
  assert.equal(await ammoRecord.getAttribute('open'),'');
  assert.ok(await ammoRecord.locator('summary').evaluate(node=>node===document.activeElement));
  assert.ok(await stockPage.locator('#depot-shelf-weapons').isHidden());
  await stockPage.getByRole('button',{name:'Cerrar almacén'}).click();
  await stockPage.locator('#open-fixer-selection').click();
  await stockPage.locator('button[data-nexo-counter="stock"]').click();
  await stockPage.locator('[data-stock-offer="9mm-standard"]').scrollIntoViewIfNeeded();
  assert.equal(await stockPage.locator('[data-stock-count="9mm-standard"]').textContent(),'40');
  await sell.click();await sell.click();
  assert.match(await stockPage.locator('#fixer-funds').textContent(),/68 €/);
  assert.ok(await sell.isDisabled());
  assert.equal(await stockPage.locator('[data-stock-count="9mm-standard"]').textContent(),'0');assert.equal(await stockPage.locator('#market-stock [data-market-price="9mm-standard"]').textContent(),'Precio 40 €');assert.doesNotMatch(await stockPage.locator('#market-stock').textContent(),/Te faltan/);
  // A receipt belongs to this visit, not to the next opening of the market.
  const jammerBuy=stockPage.locator('#jammer-buy'),jammerSell=stockPage.locator('#jammer-sell');
  const jammerReceipt=stockPage.locator('#jammer-market-status'),stockReceipt=stockPage.locator('#market-stock-status');
  await jammerBuy.click();
  assert.match(await jammerReceipt.textContent(),/Operación registrada/);
  assert.equal(await stockPage.locator('#jammer-market-owned').textContent(),'1');
  assert.match(await stockPage.locator('#fixer-funds').textContent(),/8 €/);
  assert.match(await stockReceipt.textContent(),/Venta registrada/);
  await stockPage.getByRole('button',{name:'Cerrar mercado'}).click();
  await stockPage.locator('#open-fixer-selection').click();
  await stockPage.locator('button[data-nexo-counter="stock"]').click();
  assert.equal(await jammerReceipt.textContent(),'','old jammer receipt is cleared on a new visit');
  assert.equal(await stockReceipt.textContent(),'','old ammunition receipt is cleared on a new visit');
  assert.equal(await stockPage.locator('#jammer-market-owned').textContent(),'1','closing the market does not undo the purchase');
  assert.match(await stockPage.locator('#fixer-funds').textContent(),/8 €/);
  await jammerSell.click();
  assert.match(await stockPage.locator('#fixer-funds').textContent(),/44 €/);
  assert.equal(await stockPage.locator('#jammer-market-owned').textContent(),'0');
  await stockPage.locator('button[data-nexo-counter="accessories"]').click();
  assert.ok(await stockPage.locator('#market-stock').isHidden());assert.ok(await stockPage.locator('#market-list').isHidden());assert.equal(await stockPage.locator('#market-stock').getAttribute('open'),null);assert.ok(await stockPage.locator('#market-accessories').isVisible());
  await stockPage.locator('[data-accessory-offer="optic"]').waitFor({state:'visible'});
  assert.equal(await stockPage.locator('#market-accessories .nexo-showcase-nav').count(),0);
  assert.equal(await stockPage.locator('[data-accessory-offer]:visible').count(),3);
  const counterGeometry=await stockPage.locator('#market-accessories').evaluate(panel=>{
   const offer=panel.querySelector('[data-accessory-offer="optic"]'),actions=offer.querySelector('.market-stock-actions'),bounds=panel.getBoundingClientRect(),buttons=actions.getBoundingClientRect();
   return {filter:getComputedStyle(offer).filter,visible:buttons.top>=bounds.top-1&&buttons.bottom<=bounds.top+panel.clientHeight+1};
  });
  assert.equal(counterGeometry.filter,'none','unaffordable accessory retains its original colour');
  assert.ok(counterGeometry.visible,'accessory trade actions fit the desktop counter without scrolling');
  assert.ok(await stockPage.locator('[data-accessory-offer="optic"]').evaluate(card=>{
   const art=card.querySelector('.weapon-family-art').getBoundingClientRect(),actions=card.querySelector('.market-stock-actions').getBoundingClientRect();
   return art.height>=70&&art.height<=95&&art.bottom<=actions.top+1;
  }),'accessory art and transaction share the counter');
  await captureNexo(stockPage,'accessory-1280',roomSource);
  assert.ok(await stockPage.locator('[data-accessory-offer="optic"]').isVisible());
  for(const width of [360,390,430]){
   await stockPage.setViewportSize({width,height:844});
   assert.equal(await stockPage.locator('#fixer-market').evaluate(e=>e.scrollWidth>e.clientWidth+1),false);
   assert.equal(await stockPage.locator('[data-accessory-offer]:visible').count(),3);
  }
  await stockPage.setViewportSize({width:1280,height:900});
  const accessoryBuy=stockPage.locator('[data-accessory-id="optic"][data-accessory-action="buy"]'),accessorySell=stockPage.locator('[data-accessory-id="optic"][data-accessory-action="sell"]');
  assert.ok(await accessoryBuy.isDisabled());assert.ok(await accessorySell.isDisabled());assert.equal(await stockPage.locator('#market-accessories [data-market-price="optic"]').textContent(),'Precio 750 €');assert.doesNotMatch(await stockPage.locator('#market-accessories').textContent(),/Te faltan/);
  await stockPage.evaluate(()=>{const key='tactical-shadowops:economy:v1',wallet=JSON.parse(localStorage.getItem(key));localStorage.setItem(key,JSON.stringify({...wallet,balance:1600}));});
  await stockPage.locator('button[data-nexo-counter="weapons"]').click();await stockPage.locator('button[data-nexo-counter="accessories"]').click();
  await accessoryBuy.click();await accessoryBuy.click();assert.equal(await stockPage.locator('#fixer-funds').textContent(),'100 €');
  assert.match(await stockPage.locator('.fixer-terminal p:visible').textContent(),/Óptica táctica: compra registrada/);
  assert.ok(await accessoryBuy.isDisabled());assert.equal(await accessorySell.evaluate(e=>e===document.activeElement),true,'accessory focus moves to enabled sale after funds run out');await accessorySell.click();assert.equal(await stockPage.locator('#fixer-funds').textContent(),'550 €');
  assert.equal(await stockPage.locator('[data-accessory-offer]:visible').count(),3);
  await stockPage.reload({waitUntil:'domcontentloaded'});await stockPage.locator('#game canvas').waitFor({state:'attached',timeout:60000});await stockPage.locator('#mission-selection').waitFor({state:'visible',timeout:60000});await stockPage.locator('#open-fixer-selection').click();await stockPage.locator('button[data-nexo-counter="accessories"]').click();
  assert.match(await stockPage.locator('#market-accessories article').filter({has:accessorySell}).textContent(),/1 en propiedad/);
  await stockPage.getByRole('button',{name:'Cerrar mercado'}).click();
  await stockPage.locator('#open-stock-selection').click();
  assert.equal(await stockPage.locator('[data-supply-item="9mm-standard"]').count(),0,'sold-out owned lots leave the physical shelf');
  const liveOptic=stockPage.locator('[data-supply-group="accessories"] [data-supply-item="optic"]');
  assert.match(await liveOptic.textContent(),/×1/,'only the retained accessory appears');
  // A click on a hanging part mounts it on the weapon lying on the bench.
  const mounted=stockPage.locator('.depot-bench-mounted'),carrier=stockPage.locator('.depot-carrier[aria-pressed="true"]');
  assert.equal(await carrier.count(),1,'the bench says who carries the weapon');
  await liveOptic.click();await mounted.waitFor({state:'visible'});
  assert.equal(await liveOptic.getAttribute('data-mount'),'unchanged');
  await capture(stockPage,{path:'artifacts/squad-depot-live-supplies.png'});
  await mounted.click();await mounted.waitFor({state:'detached'});
  // The only copy moves between weapons, never onto two at once.
  const firstOwner=await carrier.getAttribute('data-carrier');
  await liveOptic.click();await mounted.waitFor({state:'visible'});
  const benched=await stockPage.locator('.depot-bench').getAttribute('data-bench-serial');
  await stockPage.locator('.depot-live-rack .depot-rack-unit[data-rack-serial]:not([data-rack-serial="'+benched+'"])').first().click();
  await stockPage.waitForFunction(old=>document.querySelector('.depot-bench').dataset.benchSerial!==old,benched);
  assert.notEqual(await carrier.getAttribute('data-carrier'),firstOwner);
  assert.equal(await liveOptic.getAttribute('data-mount'),'stock');await liveOptic.click();assert.equal(await mounted.count(),0);
  await stockPage.getByRole('button',{name:'Cerrar almacén'}).click();
  await openFreeOperations(stockPage);await stockPage.locator('#open-briefing').click();await prepare(stockPage);await stockPage.locator('#briefing-0').click();
  assert.ok(await stockPage.locator('#armory-accessories').isHidden(),'parts are mounted on the warehouse bench');
  await stockPage.getByRole('button',{name:'Cerrar ficha'}).click();await prepare(stockPage);await stockPage.locator('#open-fixer-market').click();await stockPage.locator('button[data-nexo-counter="accessories"]').click();assert.ok(await accessorySell.isDisabled());
  assert.ok(await stockPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await stockPage.getByRole('button',{name:'Cerrar mercado'}).click();
  await prepare(stockPage);await stockPage.locator('#deploy-squad').click();
  await stockPage.locator('#abort-mission').waitFor({state:'visible'});
  stockPage.once('dialog',d=>d.dismiss());
  await stockPage.locator('#abort-mission').click();
  assert.ok(await stockPage.locator('#report').isHidden());
  assert.ok(await stockPage.locator('#abort-mission').isVisible());
  stockPage.once('dialog',async d=>{assert.match(d.message(),/Bajas aceptadas: ninguna/);await d.accept();});
  await stockPage.locator('#abort-mission').click();
  await stockPage.locator('#report').waitFor({state:'visible'});
  assert.equal(await stockPage.locator('#report-title').textContent(),'Misión abandonada');
  assert.equal(await stockPage.evaluate(()=>document.activeElement?.id),'report-title','withdrawal reads the result before a return action');
  await stockPage.keyboard.press('Enter');
  assert.ok(await stockPage.locator('#report').isVisible(),'a repeated confirmation must not dismiss the report');
  assert.match(await stockPage.locator('#report-advice').textContent(),/Bajas: ninguna.*Supervivientes: Vega, Echo/);
  assert.equal(await stockPage.locator('#report-payment-metric').textContent(),'+0 €');
  assert.ok(await stockPage.locator('#abort-mission').isHidden());
  assert.equal(await stockPage.evaluate(()=>localStorage.getItem('tactical-shadowops.mission.v1')),null);
  await stockPage.reload({waitUntil:'domcontentloaded'});
  await stockPage.locator('#mission-selection').waitFor({state:'visible',timeout:60000});
  // A pre-existing replacement roster must drive career initialization.
  await stockPage.evaluate(()=>{
   localStorage.setItem('tactical-shadowops:roster:v1',JSON.stringify({version:1,revision:1,active:[{slot:'Vega',serviceId:'op-vega-2',generation:2},{slot:'Echo',serviceId:'Echo',generation:1}],fallen:[{slot:'Vega',serviceId:'Vega',generation:1,operation:'Helix'}]}));
   const key='tactical-shadowops:career:v1',career=JSON.parse(localStorage.getItem(key));career.operatives.Vega.xp=900;localStorage.setItem(key,JSON.stringify(career));
  });
  await stockPage.reload({waitUntil:'domcontentloaded'});await stockPage.locator('#mission-selection').waitFor({state:'visible',timeout:60000});
  await openFreeOperations(stockPage);await stockPage.locator('#open-briefing').click();await prepare(stockPage);await stockPage.locator('#briefing-0').click();await stockPage.locator('#dossier-tab-stats').click();
  assert.equal(await stockPage.locator('#dossier-rank').textContent(),'Recluta');
  await stockPage.getByRole('button',{name:'Cerrar ficha'}).click();await prepare(stockPage);await stockPage.locator('#deploy-squad').click();
  await stockPage.locator('#abort-mission').waitFor({state:'visible'});
  stockPage.once('dialog',d=>d.accept());await stockPage.locator('#abort-mission').click();await stockPage.locator('#report').waitFor({state:'visible'});
  const replacementCareer=await stockPage.evaluate(()=>JSON.parse(localStorage.getItem('tactical-shadowops:career:v1')).operatives);
  assert.equal(replacementCareer.Vega.xp,900);assert.equal(replacementCareer['op-vega-2'].missions,1);
  // Simulate interruption after the durable withdrawal intent, before career and roster writes.
  await stockPage.locator('#retry').click();await stockPage.locator('#mission-briefing').waitFor({state:'visible'});await prepare(stockPage);await stockPage.locator('#deploy-squad').click();
  await stockPage.waitForFunction(()=>!!localStorage.getItem('tactical-shadowops.mission.v1'));
  await stockPage.evaluate(()=>{
   const career=localStorage.getItem('tactical-shadowops:career:v1'),roster=localStorage.getItem('tactical-shadowops:roster:v1');
   const state=JSON.parse(localStorage.getItem('tactical-shadowops.mission.v1')).sim.state;
   state.agents[0].hp=0;state.agents[0].downed=true;state.phase='failed';state.aborted=true;state.paused=true;
   localStorage.setItem('tactical-shadowops:withdrawal-pending:v1',JSON.stringify({version:1,before:{career,roster},state,operation:'Helix'}));
  });
  await stockPage.reload({waitUntil:'domcontentloaded'});await stockPage.locator('#mission-selection').waitFor({state:'visible',timeout:60000});
  const recovered=await stockPage.evaluate(()=>({career:JSON.parse(localStorage.getItem('tactical-shadowops:career:v1')).operatives,roster:JSON.parse(localStorage.getItem('tactical-shadowops:roster:v1')),pending:localStorage.getItem('tactical-shadowops:withdrawal-pending:v1'),save:localStorage.getItem('tactical-shadowops.mission.v1')}));
  assert.equal(recovered.roster.revision,2);assert.equal(recovered.roster.active[0].serviceId,'op-vega-3');
  assert.equal(recovered.career['op-vega-2'].missions,2);assert.equal(recovered.career.Vega.xp,900);assert.equal(recovered.pending,null);assert.equal(recovered.save,null);
  await openFreeOperations(stockPage);await stockPage.locator('#open-briefing').click();await prepare(stockPage);await stockPage.locator('#briefing-0').click();await stockPage.locator('#dossier-tab-stats').click();
  assert.equal(await stockPage.locator('#dossier-rank').textContent(),'Recluta');
  await stockPage.getByRole('button',{name:'Cerrar ficha'}).click();
  // One round left for two: somebody goes out empty, and that is a deliberate choice.
  await stockPage.evaluate(()=>{const key='tactical-shadowops:economy:v1',wallet=JSON.parse(localStorage.getItem(key));wallet.ammoStock={'25acp-standard':1};localStorage.setItem(key,JSON.stringify(wallet));});
  await prepare(stockPage);await stockPage.locator('#deploy-squad').click();
  assert.match(await stockPage.locator('#unarmed-dialog').textContent(),/sin una sola bala/);assert.equal(await stockPage.evaluate(()=>localStorage.getItem('tactical-shadowops.mission.v1')),null);await stockPage.locator('[data-unarmed="deploy"]').click();
  await stockPage.waitForFunction(()=>!!localStorage.getItem('tactical-shadowops.mission.v1'));
  await stockPage.evaluate(()=>localStorage.setItem('tactical-shadowops:withdrawal-pending:v1','{broken'));
  await stockPage.reload({waitUntil:'domcontentloaded'});await stockPage.locator('#mission-selection').waitFor({state:'visible',timeout:60000});
  await openFreeOperations(stockPage);await stockPage.locator('#open-briefing').click();await prepare(stockPage);assert.ok(await stockPage.locator('#deploy-squad').isDisabled());
  assert.match(await stockPage.locator('#briefing-stock-audit').textContent(),/Retirada pendiente de recuperación/);
  assert.equal(await stockPage.evaluate(()=>localStorage.getItem('tactical-shadowops:withdrawal-pending:v1')),'{broken');
  assert.ok(await stockPage.evaluate(()=>!!localStorage.getItem('tactical-shadowops.mission.v1')));
  await stockPage.evaluate(()=>{localStorage.removeItem('tactical-shadowops:withdrawal-pending:v1');localStorage.setItem('tactical-shadowops:roster:v1','{broken');});
  await stockPage.reload({waitUntil:'domcontentloaded'});await stockPage.locator('#mission-selection').waitFor({state:'visible',timeout:60000});
  await openFreeOperations(stockPage);await stockPage.locator('#open-briefing').click();await prepare(stockPage);assert.ok(await stockPage.locator('#deploy-squad').isDisabled());
  assert.match(await stockPage.locator('#briefing-stock-audit').textContent(),/Plantilla no disponible/);
 }finally{await stockPage.close();}
  console.log('TACTICAL_BROWSER_SHARD_PASSED stock');
 }
 if(runShard('scenarios')){
  await ensureNexoRoomArt();
 // Exercise a real search from a deterministic saved mission, not just the empty dossier.
 const lootPage=await fullHudPage({viewport:{width:1280,height:800}});
 try{
  await lootPage.goto(url,{waitUntil:'domcontentloaded'});
  await openFreeOperations(lootPage);await lootPage.locator('#open-briefing').click();
  await prepare(lootPage);await lootPage.locator('#deploy-squad').click();
  const saveKey='tactical-shadowops.mission.v1';
  await lootPage.waitForFunction(key=>!!localStorage.getItem(key),saveKey);
  const fixture=await lootPage.evaluate(key=>{
   const save=JSON.parse(localStorage.getItem(key)),s=save.sim.state,a=s.agents[0],g=s.guards[0];
   Object.assign(g,{x:a.x+.2,y:a.y,hp:0,mode:'down',searched:false,salvageRecovered:false,stashed:false,draggedBy:null,inventory:{equipment:[{group:'weapons',id:'sidearm',quantity:1}],rounds:12,medkits:1,keycards:1}});
   g.bodySlots={equipment:{'weapons:sidearm':'holster'},consumables:{rounds:'vest',keycards:'pockets',medkit:'belt'}};
   delete g.recoveredEquipment;delete g.recoveredBy;
   Object.assign(s.agents[1],{x:a.x+.1,y:a.y});
   // A second reachable corpse is farther from both operatives, but is the
   // intended target when right-clicked. Keep its loot distinct.
   const other=s.guards[1];
   Object.assign(other,{x:a.x+.9,y:a.y,hp:0,mode:'down',searched:false,salvageRecovered:false,stashed:false,draggedBy:null,inventory:{equipment:[{group:'accessories',id:'optic',quantity:1}],rounds:0,medkits:0,keycards:0}});
   delete other.remainingLoot;delete other.recoveredObjects;delete other.recoveredEquipment;delete other.recoveredBy;
   s.selected=0;s.phase='active';s.turn.stage='player';a.ap=a.apMax;
   return save;
  },saveKey);
  await lootPage.addInitScript(({key,save})=>{if(!sessionStorage.getItem('loot-smoke-fixture')){localStorage.setItem(key,JSON.stringify(save));sessionStorage.setItem('loot-smoke-fixture','1');}},{key:saveKey,save:fixture});
  await lootPage.reload({waitUntil:'domcontentloaded'});
  await lootPage.locator('#game canvas').waitFor({state:'visible',timeout:60000});
  const search=lootPage.locator('#loot-body');
  await lootPage.waitForFunction(()=>!document.querySelector('#loot-body').disabled);
  await search.click();
  // Two bodies within reach: the button asks which one.
  const cards=lootPage.locator('#body-picker [data-body]');
  await cards.first().waitFor({state:'visible'});
  assert.deepEqual(await cards.evaluateAll(all=>all.map(c=>c.dataset.state)),['fresh','fresh']);
  await lootPage.locator('#body-picker [data-body="0"]').click();
  const picker=lootPage.locator('#loot-dialog');
  await picker.waitFor({state:'visible'});
  assert.equal(await picker.locator('[data-loot-inventory]').count(),0,'picker never duplicates recipient inventory');
  assert.equal(await picker.locator('.loot-dialog-grid section').count(),1);
  assert.match(await picker.locator('[data-loot-carrier]').textContent(),/Vega · Carga actual: \d+\/\d+ u/);
  assert.equal(await picker.locator('[data-loot-consumables] label').count(),3);
  assert.equal(await picker.locator('[data-loot-location="ground"] [data-loot-choices] input').count(),1);
  assert.equal(await picker.locator('[data-loot-location="pockets"] [data-loot-keycards]').count(),1);
  assert.equal(await picker.locator('[data-loot-location="belt"] [data-loot-medkit]').count(),1);
  assert.equal(await picker.locator('[data-loot-choices] input').count(),1);
  assert.match(await picker.locator('[data-loot-choices]').textContent(),/Beretta 92 · Sin analizar/);
  assert.equal(await picker.locator('[data-loot-choices] .weapon-family-art').count(),1);
  assert.equal(await picker.locator('[data-loot-choices] .loot-patina-preview').count(),1,'individual cosmetic preview complements rather than replaces family art');
  assert.match(await picker.locator('[data-loot-choices] .loot-patina-label').textContent(),/Cachas.*marca/);
  assert.equal(await picker.locator('[data-loot-choices] .loot-thumbnail-fallback').count(),0);
  assert.equal(await picker.locator('[data-loot-choices] input').isChecked(),false);
  assert.equal(await picker.locator('.body-loot-receiver meter').count(),1);
  assert.ok(await picker.locator('.body-loot-anatomy svg').isVisible());
  assert.equal(await picker.locator('[data-anatomy-zone]').count(),0,'enemy silhouette must not clone friendly storage targets');
  assert.equal(await picker.locator('.body-loot-marker.selected').count(),0);
  assert.ok(await picker.locator('[data-loot-confirm]').isDisabled());
  assert.equal(await picker.locator('[data-loot-rounds]').inputValue(),'0');
  assert.equal(await picker.locator('[data-loot-keycards]').inputValue(),'0');
  assert.equal(await picker.locator('[data-loot-medkit]').isChecked(),false);
  const receiverMeter=picker.locator('.body-loot-receiver meter'),initialLoad=await receiverMeter.evaluate(e=>e.value);
  await picker.locator('[data-loot-choices] input').check();
  assert.equal(await receiverMeter.evaluate(e=>e.value),initialLoad+4);
  await picker.locator('[data-loot-choices] input').uncheck();
  assert.equal(await receiverMeter.evaluate(e=>e.value),initialLoad);
  await picker.locator('[data-loot-choices] input').check();
  await picker.locator('[data-loot-confirm]').click();
  assert.ok(await picker.isHidden());
  await lootPage.waitForFunction(key=>{const g=JSON.parse(localStorage.getItem(key))?.sim?.state?.guards?.[0];return g?.searched&&g.inventory.rounds===12&&g.inventory.medkits===1&&g.inventory.keycards===1;},saveKey);
  await lootPage.keyboard.press('KeyI');
  const loot=lootPage.locator('#dossier-carried-loot'),item=loot.locator('[data-loot-item="sidearm"]');
  await item.waitFor({state:'visible'});
  assert.match(await item.textContent(),/Beretta 92 · Sin analizar × 1/);
  assert.ok(await item.evaluate(e=>{const r=e.getBoundingClientRect(),d=e.closest('dialog').getBoundingClientRect();return r.top>=d.top&&r.bottom<=d.bottom&&r.bottom<=innerHeight;}),'recovered item visible without scrolling');
  await lootPage.keyboard.press('KeyI');
  await lootPage.locator('#dossier-1').click();
  assert.match(await loot.textContent(),/Sin material recuperado/);
  await lootPage.getByRole('button',{name:'Cerrar ficha'}).click();
  await lootPage.locator('#dossier-0').click();
  assert.match(await item.textContent(),/Beretta 92 · Sin analizar × 1/);
  const give=item.locator('[data-transfer-loot]');
  await give.waitFor({state:'visible'});
  assert.match(await give.textContent(),/Dar a Echo/);
  assert.ok(await give.isEnabled());
  await give.click();
  assert.match(await loot.textContent(),/Sin material recuperado/);
  await lootPage.getByRole('button',{name:'Cerrar ficha'}).click();
  await lootPage.locator('#dossier-1').click();
  await item.waitFor({state:'visible'});
  assert.match(await item.textContent(),/Beretta 92 · Sin analizar/);
  assert.match(await item.locator('[data-transfer-loot]').textContent(),/Dar a Vega/);
  const organizer=lootPage.locator('#inventory-container-organizer');
  await organizer.locator('summary').click();
  const storageItem=organizer.locator('[data-container-item][data-item-group="weapons"]'),backpack=organizer.locator('[data-container-zone="backpack"]');
  const kitTile=organizer.locator('[data-grid-object^="consumable:medkit:"]');
  assert.ok(await kitTile.count()>0,'live medkit has a storage tile');
  assert.equal(await kitTile.first().evaluate(e=>e.closest('[data-container-zone]').dataset.containerZone),'pockets');
  const kit=kitTile.first(),kitUid=await kit.getAttribute('data-grid-object');
  await kit.press('Enter');
  assert.equal(await kit.getAttribute('aria-pressed'),'true');
  assert.ok(await kit.evaluate(node=>document.activeElement===node),'selecting a tile keeps keyboard focus');
  const moveKit=organizer.getByRole('button',{name:'Guardar aquí: Mochila'});
  await moveKit.press('Enter');
  assert.ok(await backpack.locator('[data-grid-object="'+kitUid+'"]').evaluate(node=>document.activeElement===node),'moving focuses the relocated tile');
  const kitPicker=organizer.locator('[data-container-item="'+kitUid+'"] select');
  await kitPicker.focus();
  await kitPicker.selectOption('pockets');
  assert.ok(await kitPicker.evaluate(node=>document.activeElement===node),'alternative selector also keeps focus');
  assert.equal(await kit.evaluate(e=>e.closest('[data-container-zone]').dataset.containerZone),'pockets');
  // The same selected-item path works on the body map without dragging.
  await kit.click();
  const bodyPack=lootPage.locator('#operative-dossier [data-anatomy-zone="backpack"]');
  assert.equal(await bodyPack.getAttribute('data-drop-allowed'),'true');
  await bodyPack.locator('rect').click();
  assert.equal(await kit.evaluate(e=>e.closest('[data-container-zone]').dataset.containerZone),'backpack');
  await kitPicker.selectOption('pockets');
  const usedBefore=await backpack.locator('[data-item-group="consumables"]').count();
  const vestBefore=await organizer.locator('[data-container-zone="vest"] [data-item-group="consumables"]').count();
  assert.equal(await storageItem.count(),1);
  // Keep the native drag active until the actual destination accepts dragover.
  // A single jump and immediate release can miss the event in a busy browser.
  async function dragInventoryTo(target,zone){
   const source=storageItem.locator('[draggable=true]');
   await lootPage.evaluate(()=>{
    const trace=[],controller=new AbortController();
    const describe=node=>node instanceof Element?{
     element:node.localName,
     zone:node.closest('[data-container-zone],[data-anatomy-zone]')?.getAttribute('data-container-zone')??node.closest('[data-anatomy-zone]')?.getAttribute('data-anatomy-zone'),
     draggable:node.closest('[draggable]')?.getAttribute('draggable')
    }:null;
    window.inventoryDragTrace={trace,controller,describe};
    for(const type of ['mousedown','dragstart','dragenter','dragover','dragleave','drop','dragend']){
     document.addEventListener(type,event=>{
      if(trace.length>=40)trace.shift();
      trace.push([type,event.clientX,event.clientY,describe(event.target),event.defaultPrevented,event.dataTransfer?.dropEffect]);
     },{signal:controller.signal});
    }
   });
   await source.hover();
   const origin=await source.boundingBox();
   assert.ok(origin&&origin.width>=24,'inventory drag handle has room to begin the gesture');
   await lootPage.mouse.down();
   try{
    // Begin the drag on the handle before scrolling or hovering the destination.
    await lootPage.mouse.move(origin.x+origin.width/2+10,origin.y+origin.height/2,{steps:4});
    await lootPage.waitForFunction(()=>window.inventoryDragTrace.trace.some(entry=>entry[0]==='dragstart'),{},{timeout:2000});
    await target.hover({force:true});
    await target.hover({force:true});
    await zone.and(lootPage.locator('[data-drop-ready="true"]')).waitFor({state:'visible',timeout:5000});
   }catch(error){
    const hits=await target.evaluate(node=>{
     const {trace,describe}=window.inventoryDragTrace;
     const r=node.getBoundingClientRect();
     return {trace,target:describe(node),rect:r.toJSON(),hit:describe(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),allowed:node.closest('[data-drop-allowed]')?.getAttribute('data-drop-allowed')};
    });
    console.error('Inventory drag diagnostics:',JSON.stringify(hits));
    await capture(lootPage,{path:'artifacts/inventory-drag-failure.png'},true);
    throw error;
   }finally{
    await lootPage.mouse.up();
    await lootPage.evaluate(()=>{window.inventoryDragTrace.controller.abort();delete window.inventoryDragTrace;});
   }
  }
  await dragInventoryTo(backpack,backpack);
  await lootPage.waitForFunction(()=>document.querySelector('[data-container-item][data-item-group="weapons"] select')?.value==='backpack');
  assert.ok((await backpack.textContent()).includes((4+usedBefore)+'/12 u'));
  const bodyVest=lootPage.locator('#operative-dossier [data-anatomy-zone="vest"]');
  await dragInventoryTo(bodyVest.locator('rect'),bodyVest);
  await lootPage.waitForFunction(()=>document.querySelector('[data-container-item][data-item-group="weapons"] select')?.value==='vest');
  assert.equal(await bodyVest.locator('[data-anatomy-count]').textContent(),(4+vestBefore)+'/6 u');
  await storageItem.locator('select').selectOption('backpack');
  await storageItem.locator('select').selectOption('vest');
  assert.ok((await organizer.locator('[data-container-zone="vest"]').textContent()).includes((4+vestBefore)+'/6 u'));
  assert.ok((await backpack.textContent()).includes(usedBefore+'/12 u'));
  assert.match(await item.textContent(),/Beretta 92 · Sin analizar × 1/);
  await lootPage.getByRole('button',{name:'Cerrar ficha'}).click();
  // Reopen the same partially searched source after F5 with the other operative.
  await lootPage.reload({waitUntil:'domcontentloaded'});
  await lootPage.locator('#game canvas').waitFor({state:'visible',timeout:60000});
  await lootPage.locator('#a1').click();
  await lootPage.waitForFunction(()=>!document.querySelector('#loot-body').disabled);
  const ammoBefore=await lootPage.locator('#unit-ammo-1').textContent();
  await search.click();await cards.first().waitFor({state:'visible'});
  assert.deepEqual(await cards.evaluateAll(all=>all.map(c=>c.dataset.state)),['partial','fresh']);
  await lootPage.locator('#body-picker [data-body="0"]').click();await picker.waitFor({state:'visible'});
  assert.equal(await picker.locator('[data-loot-choices] input').count(),0);
  assert.match((await picker.locator('[data-loot-consumables]').allTextContents()).join(' '),/12 disponibles/);
  const rounds=picker.locator('[data-loot-rounds]');
  await rounds.fill('1.5');assert.ok(await picker.locator('[data-loot-confirm]').isDisabled());
  assert.match(await picker.locator('[data-loot-status]').textContent(),/cantidad entera entre 0 y 12 para la munición/);
  await rounds.fill('13');assert.ok(await picker.locator('[data-loot-confirm]').isDisabled());
  assert.match(await picker.locator('[data-loot-status]').textContent(),/cantidad entera entre 0 y 12 para la munición/);
  await picker.locator('[data-loot-all="rounds"]').click();
  assert.equal(await rounds.inputValue(),'12');
  assert.ok(await picker.locator('[data-loot-confirm]').isEnabled());
  assert.equal(await picker.locator('[data-loot-keycards]').inputValue(),'0');
  assert.equal(await picker.locator('[data-loot-medkit]').isChecked(),false);
  await picker.locator('[data-loot-all="keycards"]').click();
  assert.equal(await picker.locator('[data-loot-keycards]').inputValue(),'1');
  assert.equal(await rounds.inputValue(),'12');
  await picker.locator('[data-loot-keycards]').fill('0');
  await rounds.fill('5');assert.ok(await picker.locator('[data-loot-confirm]').isEnabled());
  assert.equal(await picker.locator('[data-loot-medkit]').isChecked(),false);
  assert.equal(await picker.locator('[data-loot-keycards]').inputValue(),'0');
  await picker.locator('[data-loot-confirm]').click();await picker.waitFor({state:'hidden'});
  await lootPage.waitForFunction(key=>{const s=JSON.parse(localStorage.getItem(key))?.sim?.state,g=s?.guards?.[0];return g?.inventory.rounds===7&&g.inventory.medkits===1&&g.inventory.keycards===1&&s.bodiesSearched===1;},saveKey);
  const ammoAfter=await lootPage.locator('#unit-ammo-1').textContent();
  assert.equal(Number(ammoAfter.split('·').at(-1).trim()),Number(ammoBefore.split('·').at(-1).trim())+5);
  await search.click();await lootPage.locator('#body-picker [data-body="0"]').click();await picker.waitFor({state:'visible'});
  assert.equal(await picker.locator('[data-loot-rounds]').getAttribute('max'),'7');
  assert.equal(await picker.locator('[data-loot-rounds]').inputValue(),'0');
  await picker.locator('[data-loot-all="rounds"]').click();
  assert.equal(await picker.locator('[data-loot-rounds]').inputValue(),'7');
  await lootPage.getByRole('button',{name:'Cerrar saqueo'}).click();
  // The nearer body still has seven rounds; the context wheel must select
  // the other body by click, not silently choose the nearest lootable corpse.
  const other=fixture.sim.state.guards[1],field=lootPage.locator('#game canvas'),bounds=await field.boundingBox();
  await lootPage.mouse.click(bounds.x+bounds.width*other.x/20,bounds.y+bounds.height*other.y/13,{button:'right'});
  const wheel=lootPage.locator('#fire-menu');await wheel.waitFor({state:'visible'});
  const contextualSearch=wheel.locator('[data-action="search"]');
  assert.equal(await contextualSearch.getAttribute('aria-disabled'),'false');
  await contextualSearch.click();await picker.waitFor({state:'visible'});
  assert.equal(await picker.locator('[data-loot-choices] input').count(),1);
  assert.equal(await picker.locator('[data-loot-rounds]').count(),0);
  assert.equal(await picker.locator('[data-loot-choices] input').isChecked(),false);
  await picker.locator('[data-loot-choices] input').check();
  await picker.locator('[data-loot-confirm]').click();await picker.waitFor({state:'hidden'});
  await lootPage.waitForFunction(key=>{const s=JSON.parse(localStorage.getItem(key))?.sim?.state;return s?.guards?.[0]?.inventory?.rounds===7&&s.guards[1].searched===true&&s.guards[1].recoveredObjects?.some(o=>o.id==='optic')&&s.bodiesSearched===2;},saveKey);

  // Geometry-only regression in a separate real touch context. Never mutate
  // the desktop page's input capabilities: later right-click tests need them.
  await lootPage.close();
  // One body from here on: these checks are about the window itself.
  fixture.sim.state.guards[1].stashed=true;
  const mobileLoot=await browser.newContext({viewport:{width:730,height:280},hasTouch:true});
  try{
   const phone=await mobileLoot.newPage();
   await phone.addInitScript(({key,save})=>localStorage.setItem(key,JSON.stringify(save)),{key:saveKey,save:fixture});
   await phone.goto(url,{waitUntil:'domcontentloaded'});
   await phone.locator('#game canvas').waitFor({state:'visible',timeout:60000});
   await phone.waitForFunction(()=>matchMedia('(pointer:coarse)').matches&&!document.querySelector('#loot-body').disabled);
   await phone.locator('#dossier-0').evaluate(button=>button.click());
   await phone.locator('#dossier-tab-inventory').tap();
   const phoneOrganizer=phone.locator('#inventory-container-organizer');
   assert.ok(await phoneOrganizer.locator('[data-container-zone="pockets"]').isVisible(),'pockets remain visible on touch');
   assert.ok(await phoneOrganizer.locator('[data-container-zone="loose"]').isHidden(),'empty overflow shelf leaves room for compartments on touch');
   const phoneKits=phoneOrganizer.locator('[data-grid-object^="consumable:medkit:"]');
   const kitCount=await phoneKits.count(),phoneKit=phoneKits.first(),phoneKitId=await phoneKit.getAttribute('data-grid-object');
   const touchAp=await phone.locator('#unit-ap-0').textContent();
   assert.equal(await phoneKit.evaluate(el=>el.closest('[data-container-zone]').dataset.containerZone),'pockets');
   await phoneKit.tap();
   const packHere=phoneOrganizer.getByRole('button',{name:'Guardar aquí: Mochila'});
   assert.ok((await packHere.boundingBox()).height>=44,'backpack destination is touch sized');
   await packHere.tap();
   const sameKit=phoneOrganizer.locator('[data-grid-object="'+phoneKitId+'"]');
   assert.equal(await sameKit.evaluate(el=>el.closest('[data-container-zone]').dataset.containerZone),'backpack');
   await sameKit.tap();
   const pocketsHere=phoneOrganizer.getByRole('button',{name:'Guardar aquí: Bolsillos'});
   assert.ok((await pocketsHere.boundingBox()).height>=44,'pocket destination is touch sized');
   await pocketsHere.tap();
   assert.equal(await sameKit.evaluate(el=>el.closest('[data-container-zone]').dataset.containerZone),'pockets');
   assert.equal(await phoneKits.count(),kitCount,'touch moves the same medkit without duplicating it');
   assert.equal(await phone.locator('#unit-ap-0').textContent(),touchAp,'touch storage does not spend AP');
   await phone.getByRole('button',{name:'Cerrar ficha'}).tap();
   // Invoke the existing picker directly; actual long-press behavior has
   // independent coverage. This works even when the old palette is hidden.
   await phone.locator('#loot-body').evaluate(e=>e.click());
   const modal=phone.locator('#loot-dialog');await modal.waitFor({state:'visible'});
   const g=await modal.evaluate(e=>{
    const list=e.querySelector('.loot-dialog-grid'),footer=e.querySelector('footer'),confirm=e.querySelector('[data-loot-confirm]');
    const a=list.getBoundingClientRect(),b=footer.getBoundingClientRect(),c=confirm.getBoundingClientRect(),d=e.getBoundingClientRect();
    const before=c.top;list.scrollTop=list.scrollHeight;
    return {scrollable:list.scrollHeight>list.clientHeight,scrolled:list.scrollTop>0,listHeight:a.height,listBottom:a.bottom,footerTop:b.top,buttonBottom:c.bottom,buttonHeight:c.height,dialogBottom:d.bottom,viewport:innerHeight,stable:Math.abs(confirm.getBoundingClientRect().top-before)<1};
   });
   assert.ok(g.scrollable&&g.scrolled&&g.listHeight>=30&&g.listBottom<=g.footerTop+1,'loot contents scroll independently '+JSON.stringify(g));
   assert.ok(g.stable&&g.buttonHeight>=44&&g.buttonBottom<=g.dialogBottom+1&&g.dialogBottom<=g.viewport+1,'loot confirmation remains visible '+JSON.stringify(g));
   await modal.getByRole('button',{name:'Cerrar saqueo'}).tap();
   await modal.waitFor({state:'hidden'});
   await phone.locator('#loot-body').evaluate(e=>e.click());
   await modal.waitFor({state:'visible'});
   assert.equal(await modal.locator('.loot-dialog-grid').evaluate(list=>list.scrollTop),0,'opening a body starts at the top after scrolling a previous search');
   // Force a native close/reopen within one task. The queued close event
   // from the previous session must not invalidate the new selection.
   const reopened=await modal.evaluate(dialog=>new Promise(resolve=>{
    dialog.addEventListener('close',()=>resolve(dialog.open),{once:true});
    dialog.close();
    document.querySelector('#loot-body').click();
   }));
   assert.equal(reopened,true,'previous close event is delivered after the new search opens');
   const addRound=modal.getByRole('button',{name:'Añadir un cartucho'}),removeRound=modal.getByRole('button',{name:'Quitar un cartucho'});
   assert.ok(await removeRound.isDisabled());
   assert.ok((await addRound.boundingBox()).height>=44,'quantity controls are touch sized');
   await modal.locator('[data-loot-rounds]').fill('1.5');
   assert.ok(await modal.locator('[data-loot-confirm]').isDisabled(),'a fraction cannot be collected');
   await addRound.tap();
   assert.equal(await modal.locator('[data-loot-rounds]').inputValue(),'2','touch plus recovers to the next whole amount');
   await modal.locator('[data-loot-rounds]').fill('1.5');
   await removeRound.tap();
   assert.equal(await modal.locator('[data-loot-rounds]').inputValue(),'1','partial loot can be selected without a keyboard');
   assert.ok(await modal.locator('[data-loot-confirm]').isEnabled());
   await modal.getByRole('button',{name:'Seleccionar toda la munición de reserva'}).tap();
   assert.ok(await addRound.isDisabled(),'quantity cannot exceed the available rounds');
   assert.equal(await modal.locator('[data-loot-rounds]').inputValue(),'12');
   assert.ok(await modal.locator('[data-loot-confirm]').isEnabled(),'reopened search remains active after the stale close event: '+await modal.locator('[data-loot-status]').textContent());
   await modal.getByRole('button',{name:'Deseleccionar toda la munición de reserva'}).tap();
   assert.equal(await modal.locator('[data-loot-rounds]').inputValue(),'0');
   assert.ok(await modal.locator('[data-loot-confirm]').isDisabled(),'clearing a bulk selection does not commit loot');
   await modal.getByRole('button',{name:'Coger todo',exact:true}).tap();
   await modal.waitFor({state:'hidden'});
   await phone.waitForFunction(key=>{const g=JSON.parse(localStorage.getItem(key))?.sim?.state?.guards?.[0];return g?.searched&&g.inventory.rounds===0&&g.inventory.medkits===0&&g.inventory.keycards===0&&g.recoveredObjects?.length===1;},saveKey);
   const overloaded=structuredClone(fixture);
   overloaded.sim.state.guards[0].inventory.equipment[0].quantity=8;
   // The first tab autosaves over this fixture every two seconds while open.
   await phone.close();
   const loadedPhone=await mobileLoot.newPage();
   await loadedPhone.addInitScript(({key,save})=>localStorage.setItem(key,JSON.stringify(save)),{key:saveKey,save:overloaded});
   await loadedPhone.goto(url,{waitUntil:'domcontentloaded'});
   await loadedPhone.locator('#game canvas').waitFor({state:'visible',timeout:60000});
   await loadedPhone.waitForFunction(()=>!document.querySelector('#loot-body').disabled);
   const capacityAp=await loadedPhone.locator('#unit-ap-0').textContent();
   await loadedPhone.locator('#loot-body').evaluate(e=>e.click());
   const full=loadedPhone.locator('#loot-dialog');
   assert.match(await full.locator('[data-loot-status]').textContent(),/No cabe todo/);
   await full.getByRole('button',{name:'Marcar todo',exact:true}).tap();
   assert.ok(await full.isVisible());
   assert.equal(await full.locator('[data-loot-choices] input:checked').count(),8);
   assert.match(await full.locator('[data-loot-status]').textContent(),/Quita \d+ u/);
   assert.ok(await full.locator('[data-loot-confirm]').isDisabled());
   assert.equal(await loadedPhone.locator('#unit-ap-0').textContent(),capacityAp,'marking overload spends no AP');
  }finally{await mobileLoot.close();}
  // Real touch hold over a camera, with stable saved gameplay state.
  const cameraFixture=JSON.parse(JSON.stringify(fixture)),cameraState=cameraFixture.sim.state;
  const cameraActor=cameraState.agents[0],cameraTarget={...cameraState.security.sensors[0],id:'smoke-camera',x:4,y:1.5,active:true,alerted:false,jamRounds:0,destroyed:false};
  cameraState.security.sensors=[cameraTarget];cameraActor.jammers=1;
  const mobileCamera=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});
  try{
   const phone=await mobileCamera.newPage();
   await phone.addInitScript(({key,save})=>localStorage.setItem(key,JSON.stringify(save)),{key:saveKey,save:cameraFixture});
   await phone.goto(url,{waitUntil:'domcontentloaded'});
   const field=phone.locator('#game canvas');await field.waitFor({state:'visible',timeout:60000});
   await phone.locator('#fit').evaluate(e=>e.click());
   await phone.waitForFunction(()=>document.querySelector('#zoom-level').textContent==='100%');
   await field.scrollIntoViewIfNeeded();
   // Touch a board at rest: on a busy machine the layout may still be settling.
   await field.evaluate(async e=>{const frame=()=>new Promise(requestAnimationFrame),box=()=>{const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height].join();};for(let still=0,last=box();still<10;){await frame();const now=box();still=now===last?still+1:0;last=now;}});
   const b=await field.boundingBox(),x=b.x+b.width*cameraTarget.x/20,y=b.y+b.height/2+b.width*(cameraTarget.y-6.5)/20;
   const cdp=await mobileCamera.newCDPSession(phone),ap=await phone.locator('#unit-ap-0').textContent();
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
   const radial=phone.locator('#fire-menu');await radial.waitFor({state:'visible',timeout:3000});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await phone.waitForFunction(()=>document.querySelector('#fire-menu')?.classList.contains('mobile-radial')&&document.querySelector('#fire-menu-title')?.textContent==='Cámara');
   assert.equal(await radial.locator('h3').textContent(),'Cámara');
   for(const id of ['hack-device','camera-shot','camera-jam']){
    const button=radial.locator('[data-action="'+id+'"]');assert.equal(await button.count(),1);assert.ok(await button.isVisible());assert.ok(await button.getAttribute('aria-label'));
   }
   assert.match(await radial.locator('[data-action="camera-jam"]').getAttribute('aria-label'),/2 AP.*3 turnos/);
   assert.equal(await phone.locator('#unit-ap-0').textContent(),ap,'opening camera wheel never spends AP');
   for(const width of [360,390,430]){
    await phone.setViewportSize({width,height:844});
    const layout=await radial.evaluate(e=>{
     const d=e.getBoundingClientRect(),buttons=[...e.querySelectorAll('#fire-menu-actions button,#fire-menu-close')].map(b=>b.getBoundingClientRect());
     const overlap=(a,b)=>a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1;
     return {inside:d.left>=0&&d.top>=0&&d.right<=innerWidth+1&&d.bottom<=innerHeight+1,targets:buttons.every(b=>b.width>=44&&b.height>=44),separate:buttons.every((a,i)=>buttons.slice(i+1).every(b=>!overlap(a,b)))};
    });
    assert.ok(Object.values(layout).every(Boolean),'camera radial fits '+width+' '+JSON.stringify(layout));
    await capture(phone,{path:'artifacts/camera-radial-'+width+'.png'});
   }
   await radial.locator('[data-context-group="other"]').click();
   assert.equal(await radial.locator('[data-action="camera-jam"]').count(),0);
   await radial.locator('#fire-menu-close').click();
   assert.ok(await radial.locator('[data-action="camera-jam"]').isVisible());
   assert.equal(await phone.locator('#unit-ap-0').textContent(),ap);
   await radial.locator('#fire-menu-close').click();assert.ok(await radial.isHidden());
  }finally{await mobileCamera.close();}
 }finally{await lootPage.close();}
 // Real pointer regression for the open-door attack report (#414).
 const doorwayPage=await fullHudPage({viewport:{width:1280,height:800}});
 try{
  await doorwayPage.goto(url,{waitUntil:'domcontentloaded'});
  await openFreeOperations(doorwayPage);await doorwayPage.locator('#open-briefing').click();
  await prepare(doorwayPage);await doorwayPage.locator('#deploy-squad').click();
  const key='tactical-shadowops.mission.v1';
  await doorwayPage.waitForFunction(k=>!!localStorage.getItem(k),key);
  const fixture=await doorwayPage.evaluate(k=>{
   const save=JSON.parse(localStorage.getItem(k)),s=save.sim.state,a=s.agents[0],g=s.guards[0];
   const door=save.sim.doors.find(d=>d.x===10&&d.y===4);
   if(!door)throw Error('Expected Black Envelope doorway');
   Object.assign(door,{open:true,locked:false,progress:1});
   Object.assign(a,{x:9.5,y:4.5,ap:a.apMax,overwatch:false});
   Object.assign(s.agents[1],{x:8.5,y:4.5});
   Object.assign(g,{x:10.5,y:4.5,hp:100,stashed:false,mode:'patrol'});
   Object.assign(a.loadout.slots[a.loadout.activeSlot],{magazine:0,reserve:12});
   s.selected=0;s.phase='active';s.turn.stage='player';
   return save;
  },key);
  await doorwayPage.addInitScript(({key,fixture})=>{if(!sessionStorage.getItem('doorway-smoke-fixture')){localStorage.setItem(key,JSON.stringify(fixture));sessionStorage.setItem('doorway-smoke-fixture','1');}},{key,fixture});
  await doorwayPage.reload({waitUntil:'domcontentloaded'});
  const field=doorwayPage.locator('#game canvas');await field.waitFor({state:'visible',timeout:60000});
  const target=async()=>{const b=await field.boundingBox();return {x:b.x+b.width*10.5/20,y:b.y+b.height*4.5/13};};
  const hover=async()=>{const p=await target();await doorwayPage.mouse.move(p.x,p.y);};
  const click=async()=>{const p=await target();await doorwayPage.mouse.click(p.x,p.y);};
  await hover();
  await doorwayPage.waitForFunction(()=>document.querySelector('#move-preview').textContent.startsWith('Ataque no disponible · Cargador vacío'));
  const apBefore=await doorwayPage.locator('#unit-ap-0').textContent();
  await click();assert.equal(await doorwayPage.locator('#unit-ap-0').textContent(),apBefore);
  assert.match(await doorwayPage.locator('#unit-ammo-0').textContent(),/^0\//);
  await doorwayPage.locator('#reload-weapon').click();
  // Reload mutates the magazine immediately, but the action animation still
  // owns the turn for a short interval. Hover only after the player phase.
  await doorwayPage.waitForFunction(()=>!document.querySelector('#unit-ammo-0').textContent.startsWith('0/')&&document.querySelector('#mission-phase').textContent.includes('ESCUADRA'));
  await doorwayPage.mouse.move(0,0);await hover();
  try{
   await doorwayPage.waitForFunction(()=>{const n=document.querySelector('#move-preview');return !n.hidden&&n.dataset.affordable==='true'&&n.textContent.startsWith('Ataque ·');});
  }catch(error){
   console.log('Doorway attack after reload',await doorwayPage.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k))?.sim?.state;return {phase:document.querySelector('#mission-phase')?.textContent,preview:document.querySelector('#move-preview')?.textContent,ammo:document.querySelector('#unit-ammo-0')?.textContent,ap:document.querySelector('#unit-ap-0')?.textContent,stage:s?.turn?.stage,selected:s?.selected};},key));
   throw error;
  }
  const loaded=Number((await doorwayPage.locator('#unit-ammo-0').textContent()).split('/')[0]);
  await click();
  await doorwayPage.waitForFunction(({key,loaded})=>{const s=JSON.parse(localStorage.getItem(key))?.sim?.state,a=s?.agents?.[0];return s?.guards?.[0]?.hp<100&&a?.loadout?.slots?.[a.loadout.activeSlot]?.magazine===loaded-1;},{key,loaded});
 }finally{await doorwayPage.close();}
 // A loud night at the hotel: the countdown shows, and the police come in by the front door.
 const policePage=await fullHudPage({viewport:{width:1340,height:655}});
 try{
  const key='tactical-shadowops.mission.v1';
  await policePage.addInitScript(()=>{if(!localStorage.getItem('tactical-shadowops:economy:v1'))localStorage.setItem('tactical-shadowops:economy:v1',JSON.stringify({version:1,starterWalletRepaired:true,balance:300,issued:6,settled:6,mercenary:{reputation:40}}));});
  await policePage.goto(url+'/?scenario=hotel-v1',{waitUntil:'domcontentloaded'});await openFreeOperations(policePage);await policePage.locator('#open-briefing').click();
  await prepare(policePage);await deployAnyway(policePage);await policePage.waitForFunction(k=>!!localStorage.getItem(k),key);
  const fixture=await policePage.evaluate(k=>{
   const save=JSON.parse(localStorage.getItem(k)),s=save.sim.state;if(!s.police)throw Error('The hotel has no police');
   s.guards.forEach((g,i)=>{if(i<s.police.from)Object.assign(g,{hp:0,mode:'down',discovered:true});});
   Object.assign(s.agents[0],{x:4.5,y:3.5,hp:100,ap:s.agents[0].apMax,crouch:true});Object.assign(s.agents[1],{x:4.5,y:4.5,hp:100,crouch:true});
   s.civilians=[];s.police.left=1;s.selected=0;s.phase='active';s.turn.stage='player';return save;
  },key);
  await policePage.addInitScript(({key,fixture})=>{if(!sessionStorage.getItem('police-smoke-fixture')){localStorage.setItem(key,JSON.stringify(fixture));sessionStorage.setItem('police-smoke-fixture','1');}},{key,fixture});
  await policePage.reload({waitUntil:'domcontentloaded'});await policePage.locator('#game canvas').waitFor({state:'visible',timeout:60000});
  await policePage.waitForFunction(()=>/POLICÍA · 1 TURNO/.test(document.querySelector('#mission-deadline').textContent));
  await policePage.keyboard.press('Space');
  await policePage.waitForFunction(k=>{const s=JSON.parse(localStorage.getItem(k))?.sim?.state;return s?.police?.arrived===true&&s.guards.slice(s.police.from).every(g=>!g.outside&&g.x>=1);},key,{timeout:30000});
  await policePage.waitForFunction(()=>/POLICÍA DENTRO/.test(document.querySelector('#mission-deadline').textContent));
 }finally{await policePage.close();}
 // Personnel archive: a fallen veteran must not lend XP to his replacement.
 const personnelPage=await browser.newPage({viewport:{width:390,height:844}});
 try{
  await personnelPage.addInitScript(()=>{
   localStorage.setItem('tactical-shadowops:roster:v1',JSON.stringify({version:1,revision:1,active:[{slot:'Vega',serviceId:'op-vega-2',generation:2},{slot:'Echo',serviceId:'Echo',generation:1}],fallen:[{slot:'Vega',serviceId:'Vega',generation:1,operation:'Black Envelope'}]}));
   localStorage.setItem('tactical-shadowops:career:v1',JSON.stringify({version:1,operatives:{Vega:{xp:900,missions:12,successes:10}}}));
  });
  await routeNexoEvidenceArt(personnelPage);
  await personnelPage.goto(url,{waitUntil:'domcontentloaded'});
  await personnelPage.locator('#mission-selection').waitFor({state:'visible',timeout:60000});
  await personnelPage.locator('#open-personnel-selection').click();
  const archive=personnelPage.locator('#personnel-archive');
  assert.match(await archive.locator('#personnel-active [data-service-id="op-vega-2"]').textContent(),/0 XP/);
  assert.match(await archive.locator('#personnel-fallen [data-service-id="Vega"]').textContent(),/900 XP.*Black Envelope/);
  assert.doesNotMatch(await archive.textContent(),/Generación|op-vega-2/);
  assert.match(await archive.locator('#personnel-active [data-service-id="op-vega-2"]').textContent(),/Relevo de escuadra/);
  assert.match(await archive.locator('#personnel-fallen [data-service-id="Vega"]').textContent(),/convoyes de evacuación/);
  assert.doesNotMatch(await archive.locator('#personnel-active [data-service-id="op-vega-2"]').textContent(),/convoyes de evacuación/);
  assert.equal(await archive.locator('#personnel-contacts [data-contact]').count(),6);
  for(const id of ['sable','brick','lumen'])assert.equal(await archive.locator('[data-contact='+id+']').count(),1);
  const marea=archive.locator('[data-contact=marea]');
  assert.match(await marea.locator('summary').textContent(),/Firma prevista: 70 €/);
  await marea.locator('summary').press('Enter');
  assert.match(await marea.locator('p:visible').first().textContent(),/enfermería/);
  assert.match(await marea.locator('[data-contact-aptitudes=marea]').textContent(),/Medicina62.*Inteligencia54/);
  assert.equal(await archive.locator('#personnel-active [data-service-id]').count(),2);
  assert.equal(await archive.locator('#personnel-reserve [data-service-id]').count(),0);
  assert.match(await archive.locator('#personnel-reserve').textContent(),/Todavía no tienes operativos en reserva/);
  for(const [width,height] of [[360,800],[730,280],[1280,720]]){
   await personnelPage.setViewportSize({width,height});
   assert.ok(await archive.evaluate(d=>d.scrollWidth<=d.clientWidth+1&&d.getBoundingClientRect().right<=innerWidth+1),'personnel archive fits viewport '+width);
   await archive.evaluate(d=>d.scrollTop=d.scrollHeight);
   const close=archive.getByRole('button',{name:'Cerrar archivo de personal'});
   assert.ok(await close.evaluate(button=>{const r=button.getBoundingClientRect(),d=button.closest('dialog').getBoundingClientRect();return r.top>=d.top&&r.bottom<=d.bottom&&button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}),'close stays reachable after scrolling at '+width+'×'+height);
  }
  await capture(personnelPage,{path:'artifacts/personnel-archive.png',fullPage:true});
  await archive.getByRole('button',{name:'Cerrar archivo de personal'}).click();
  assert.ok(await archive.isHidden());
 }finally{await personnelPage.close();}
 // A signed recruit can swap into the briefing and survive an actual reload.
 for(const {touch,denySettlement} of [{touch:false},{touch:true},{touch:false,denySettlement:true}]){
  const companyPage=await fullHudPage({viewport:touch?{width:390,height:844}:{width:1280,height:800},hasTouch:touch});
  const activate=locator=>touch?locator.tap():locator.click();
  try{
   const key='tactical-shadowops:economy:v1';
   await companyPage.addInitScript(key=>{
    if(sessionStorage.getItem('company-smoke-fixture'))return;
    localStorage.setItem(key,JSON.stringify({version:1,starterWalletRepaired:true,balance:200,issued:0,settled:0}));
    sessionStorage.setItem('company-smoke-fixture','1');
   },key);
   await companyPage.goto(url,{waitUntil:'domcontentloaded'});
   await companyPage.locator('#mission-selection').waitFor({state:'visible',timeout:60000});
   await activate(companyPage.locator('#open-personnel-selection'));
   const archive=companyPage.locator('#personnel-archive');
   await activate(archive.locator('[data-contact=marea] summary'));
   const hire=archive.locator('[data-hire-contact=marea]');
   const offer=archive.locator('#personnel-hire-confirm-marea'),cancel=offer.locator('[data-cancel-hire=marea]'),sign=offer.locator('[data-confirm-hire=marea]');
   await activate(hire);
   assert.ok(await offer.isVisible());
   assert.match(await offer.textContent(),/Saldo tras la firma: 130 €/);
   assert.equal(await companyPage.evaluate(key=>JSON.parse(localStorage.getItem(key)).balance,key),200,'reviewing offer does not debit');
   await activate(cancel);
   assert.ok(await offer.isHidden());
   assert.equal(await companyPage.evaluate(key=>JSON.parse(localStorage.getItem(key)).balance,key),200);
   await activate(hire);
   if(!touch&&!denySettlement){
    // Concurrent wallet change cannot silently sign a different quote.
    await companyPage.evaluate(key=>{const wallet=JSON.parse(localStorage.getItem(key));localStorage.setItem(key,JSON.stringify({...wallet,balance:201}));},key);
    await activate(sign);
    assert.match(await archive.locator('#personnel-status').textContent(),/No se ha fichado ni cobrado.*condiciones han cambiado/);
    assert.equal(await companyPage.evaluate(key=>JSON.parse(localStorage.getItem(key)).balance,key),201);
    assert.equal(await archive.locator('#personnel-reserve [data-service-id="merc-marea"]').count(),0);
    await companyPage.evaluate(key=>{const wallet=JSON.parse(localStorage.getItem(key));localStorage.setItem(key,JSON.stringify({...wallet,balance:200}));},key);
    await activate(hire);
    assert.match(await offer.textContent(),/Saldo tras la firma: 130 €/);
   }
   await activate(sign);
   await archive.locator('#personnel-reserve [data-service-id="merc-marea"]').waitFor({state:'visible'});
   assert.match(await archive.locator('#personnel-reserve [data-service-id="merc-marea"]').textContent(),/EN RESERVA/);
   assert.equal(await archive.locator('#personnel-active [data-service-id="merc-marea"]').count(),0);
   assert.equal(await archive.locator('#personnel-active [data-service-id]').count(),2);
   assert.match(await archive.locator('#personnel-status').textContent(),/2 en servicio · 1 en reserva/);
   assert.equal(await hire.count(),0);
   await activate(archive.getByRole('button',{name:'Cerrar archivo de personal'}));
   if(touch){
    // Reload the actual pre-mission company via its title screen. The
    // automation's returning-tab marker normally skips this one screen.
    const before=await companyPage.evaluate(key=>localStorage.getItem(key),key);
    await companyPage.evaluate(()=>sessionStorage.setItem('tactical-shadowops.main-menu.v1','show'));
    await companyPage.reload({waitUntil:'domcontentloaded'});
    const title=companyPage.locator('#main-menu');
    await title.waitFor({state:'visible',timeout:60000});
    assert.match(await title.locator('.main-menu-save').textContent(),/Partida actual.*130 €.*Operaciones0/);
    assert.equal(await title.locator('[data-menu-action=continue]').textContent(),'Continuar');
    await activate(title.locator('[data-menu-action=new-game]'));
    assert.ok(await title.locator('.main-menu-confirm').isVisible());
    await activate(title.locator('[data-menu-action=cancel-new-game]'));
    await activate(title.locator('[data-menu-action=continue]'));
    assert.equal(await companyPage.evaluate(key=>localStorage.getItem(key),key),before,'title review and cancel preserve the hired company');
    await companyPage.evaluate(()=>sessionStorage.setItem('tactical-shadowops.main-menu.v1','seen'));
   }
   await openFreeOperations(companyPage);
   await activate(companyPage.locator('#open-briefing'));
   const prepareButton=companyPage.locator('#briefing-prepare');
   if(await prepareButton.isVisible())await activate(prepareButton);
   const seat=companyPage.locator('#company-seat-0');
   await seat.selectOption('merc-marea');
   assert.equal(await companyPage.locator('#briefing-0 .op-head strong').textContent(),'Marea','the file shows who takes the seat');
   assert.equal(await companyPage.locator('#company-seat-1 option[value="merc-marea"]').evaluate(option=>option.disabled),true);
   assert.equal(await companyPage.evaluate(key=>JSON.parse(localStorage.getItem(key)).issued,key),0);
   await activate(companyPage.locator('#deploy-squad'));
   await companyPage.waitForFunction(()=>JSON.parse(localStorage.getItem('tactical-shadowops.mission.v1')||'null')?.sim.state.agents[0].serviceId==='merc-marea');
   await companyPage.reload({waitUntil:'domcontentloaded'});
   await companyPage.locator('#game canvas').waitFor({state:'visible'});
   await companyPage.locator('#mission-briefing').waitFor({state:'hidden',timeout:60000});
   const wallet=await companyPage.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
   assert.equal(wallet.balance,130);
   assert.equal(wallet.personnelDeployment.positions[0].serviceId,'merc-marea');
   const mareaButton=companyPage.getByRole('button',{name:'Seleccionar Marea',exact:true});
   // A hire brings their own photo, so the initial only stands in while it loads.
   await companyPage.waitForFunction(()=>{const canvas=document.querySelector('#portrait-0');return canvas.dataset.portraitArt==='illustrated'&&!canvas.hidden&&document.querySelector('#initial-0').hidden;});
   await mareaButton.waitFor({state:'visible'});
   if(touch){
    assert.ok(await companyPage.evaluate(()=>matchMedia('(pointer:coarse)').matches));
    const inventory=companyPage.getByRole('button',{name:'Inventario de Marea',exact:true});
    await activate(inventory);
    const dossier=companyPage.locator('#operative-dossier');
    await dossier.waitFor({state:'visible'});
    assert.equal(await dossier.locator('#dossier-name').textContent(),'Marea');
    assert.equal(await dossier.locator('#dossier-initial').textContent(),'M');
    continue;
   }
   const preserved=denySettlement?await companyPage.evaluate(key=>{
    const snapshot=[localStorage.getItem(key),localStorage.getItem('tactical-shadowops.mission.v1')];
    const nativeSetItem=Storage.prototype.setItem;
    Storage.prototype.setItem=function(name,value){
     if(this===localStorage&&name===key)throw new DOMException('Synthetic write failure','QuotaExceededError');
     return nativeSetItem.call(this,name,value);
    };
    return snapshot;
   },key):null;
   await companyPage.locator('#abort-mission').waitFor({state:'visible',timeout:60000});
   companyPage.once('dialog',dialog=>dialog.accept());
   await companyPage.locator('#abort-mission').click();
   const report=companyPage.locator('#report');
   await report.waitFor({state:'visible',timeout:60000});
   if(denySettlement){
    assert.match(await report.locator('#report-title').textContent(),/Liquidación de personal pendiente/);
    assert.equal(await companyPage.evaluate(()=>document.activeElement?.id),'report-title');
    assert.ok(await companyPage.locator('#game').evaluate(node=>!!node.closest('[inert]')));
    assert.ok(await report.locator('#report-missions').evaluate(node=>!!node.closest('[inert]')));
    // Resuming may autosave its own status line, and the tiles its first frame
    // paints as seen, between the snapshot and the abort. Everything else in the mission, and the whole economy, must match.
    const settled=([economy,mission])=>{const saved=JSON.parse(mission);delete saved.sim.state.message;delete saved.sim.state.exploredTiles;return [economy,saved];};
    assert.deepEqual(settled(await companyPage.evaluate(key=>[localStorage.getItem(key),localStorage.getItem('tactical-shadowops.mission.v1')],key)),settled(preserved));
    const resume=report.getByRole('button',{name:'Volver a la última partida guardada'});
    for(const [width,height] of [[390,844],[730,280]]){
     await companyPage.setViewportSize({width,height});
     await resume.scrollIntoViewIfNeeded();
     const fits=await resume.evaluate(button=>{
      const target=button.getBoundingClientRect(),body=button.closest('.report-body').getBoundingClientRect();
      return target.height>=44&&target.left>=body.left-1&&target.right<=body.right+1&&target.top>=body.top-1&&target.bottom<=body.bottom+1;
     });
     assert.ok(fits,'recovery target remains reachable at '+width+'×'+height);
    }
    await Promise.all([companyPage.waitForEvent('domcontentloaded'),resume.press('Enter')]);
    await companyPage.locator('#game canvas').waitFor({state:'visible'});
    await companyPage.getByRole('button',{name:'Seleccionar Marea',exact:true}).waitFor({state:'visible'});
    assert.ok(await report.isHidden());
    const resumed=await companyPage.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
    const savedWallet=JSON.parse(preserved[0]);
    for(const field of ['balance','issued','settled','personnelDeployment'])assert.deepEqual(resumed[field],savedWallet[field],'reopening preserves '+field);
    continue;
   }
   assert.ok(await report.locator('#report-resume-save').isHidden());
   assert.match(await companyPage.locator('#report-squad').textContent(),/Marea/);
   await companyPage.locator('#report-portrait-0 canvas').waitFor({state:'visible'});
   const closed=await companyPage.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
   assert.equal(closed.settled,1);
   assert.equal(closed.balance,130);
   assert.equal(Object.hasOwn(closed,'personnelDeployment'),false);
   assert.ok(closed.companyCheckpoint.roster.members.some(row=>row.serviceId==='merc-marea'));
   assert.equal(closed.companyCheckpoint.roster.fallen.length,0);
  }finally{await companyPage.close();}
 }
 // Clinic transaction through the real hideout dialog and a persisted wound fixture.
 const clinicPage=await browser.newPage({viewport:{width:390,height:844}});
 try{
  const key='tactical-shadowops:economy:v1';
  await clinicPage.addInitScript(key=>{
   if(sessionStorage.getItem('clinic-smoke-fixture'))return;
   localStorage.setItem(key,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:1,settled:1,mercenaryWounds:{Vega:60,Echo:15}}));
   sessionStorage.setItem('clinic-smoke-fixture','1');
  },key);
  await routeNexoEvidenceArt(clinicPage);
  await clinicPage.goto(url,{waitUntil:'domcontentloaded'});
  await clinicPage.locator('#mission-selection').waitFor({state:'visible',timeout:60000});
  await clinicPage.locator('#open-clinic-selection').click();
  const clinic=clinicPage.locator('#mercenary-clinic');
  const vega=clinic.locator('[data-clinic-patient="Vega"]');
  assert.match(await vega.textContent(),/60\/100 HP/);
  assert.match(await clinic.locator('[data-clinic-patient="Echo"]').textContent(),/No necesita tratamiento/);
  await clinic.locator('.clinic-room img').evaluate(img=>img.decode());
  for(const [width,height] of [[360,800],[390,844],[430,932],[1024,600],[1280,900]]){
   await clinicPage.setViewportSize({width,height});
   const layout=await clinic.evaluate(dialog=>{
    const room=dialog.querySelector('.clinic-room'),desk=dialog.querySelector('.clinic-desk'),art=room.querySelector('img'),bounds=dialog.getBoundingClientRect(),r=room.getBoundingClientRect(),d=desk.getBoundingClientRect();
    return {art:art.complete&&art.naturalWidth>0,side:r.right<=d.left+1,stacked:r.bottom<=d.top+1,overflow:dialog.scrollWidth>dialog.clientWidth+1,within:bounds.left>=0&&bounds.right<=innerWidth+1,close:dialog.querySelector('header button').getBoundingClientRect().bottom<=bounds.bottom+1};
   });
   assert.ok(layout.art&&layout.within&&!layout.overflow&&layout.close&&(width<=740?layout.stacked:layout.side),'clinic layout '+width+'x'+height+' '+JSON.stringify(layout));
  }
  await capture(clinicPage,{path:'artifacts/clinic-desktop.png',fullPage:true});
  await clinicPage.setViewportSize({width:390,height:844});
  await capture(clinicPage,{path:'artifacts/clinic-mobile.png',fullPage:true});
  // A short viewport can scroll the clinic beyond its original heading.
  for(const [width,height] of [[730,280],[360,280]]){
   await clinicPage.setViewportSize({width,height});
   const reach=await clinic.evaluate(dialog=>{
    dialog.scrollTop=dialog.scrollHeight;
    const button=dialog.querySelector('header button'),rect=button.getBoundingClientRect(),bounds=dialog.getBoundingClientRect();
    return {scrolled:dialog.scrollTop>0,reachable:rect.top>=bounds.top&&rect.bottom<=bounds.bottom&&button.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)),overflow:dialog.scrollWidth>dialog.clientWidth+1};
   });
   // Sideways the whole infirmary fits, so only the upright layout scrolls.
   assert.ok((reach.scrolled||width>height)&&reach.reachable&&!reach.overflow,'clinic close reachable after scroll '+width+'×'+height+' '+JSON.stringify(reach));
  }
  await clinicPage.setViewportSize({width:730,height:280});
  assert.equal(await vega.getAttribute('data-condition'),'recovery');
  assert.equal(await clinic.locator('[data-clinic-patient="Echo"]').getAttribute('data-condition'),'ready');
  await vega.locator('[data-clinic-treat]').click();
  assert.match(await vega.textContent(),/100\/100 HP/);
  assert.equal(await vega.getAttribute('data-condition'),'ready');
  assert.match(await clinic.locator('#clinic-balance').textContent(),/60 €/);
  assert.equal(await vega.locator('[data-clinic-treat]').count(),0);
  assert.match(await clinic.locator('#clinic-status').textContent(),/40 HP.*40 €/);
  assert.ok(await clinic.getByRole('button',{name:'Cerrar enfermería'}).evaluate(button=>{
   const rect=button.getBoundingClientRect();
   return button.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2));
  }),'clinic remains closable in landscape after treatment');
  await clinic.getByRole('button',{name:'Cerrar enfermería'}).click();
  await clinicPage.setViewportSize({width:390,height:844});
  await clinicPage.reload({waitUntil:'domcontentloaded'});
  await clinicPage.locator('#mission-selection').waitFor({state:'visible',timeout:60000});
  await clinicPage.locator('#open-clinic-selection').click();
  assert.match(await vega.textContent(),/100\/100 HP/);
  assert.match(await clinic.locator('#clinic-balance').textContent(),/60 €/);
 }finally{await clinicPage.close();}
 // NEXO identification through the real stock dialog, with a durable post-extraction fixture.
 const identificationPage=await browser.newPage({viewport:{width:1280,height:900}});
 try{
  const economyKey='tactical-shadowops:economy:v1';
  await identificationPage.addInitScript(key=>{
   if(sessionStorage.getItem('identification-smoke-fixture'))return;
   localStorage.setItem(key,JSON.stringify({version:1,starterWalletRepaired:true,balance:400,issued:1,settled:1,ownedWeapons:['kyonshang','veil-4'],ownedAccessories:[],equipmentUnits:{weapons:{kyonshang:2,'veil-4':2},accessories:{}},weaponInstances:{version:1,nextSerial:5,items:[{serial:1,model:'kyonshang',condition:80},{serial:2,model:'kyonshang',condition:80},{serial:3,model:'veil-4',condition:23,identified:false},{serial:4,model:'veil-4',condition:71,identified:false}]}}));
   sessionStorage.setItem('identification-smoke-fixture','1');
  },economyKey);
  await routeNexoEvidenceArt(identificationPage);
  await identificationPage.goto(url,{waitUntil:'domcontentloaded'});
  await identificationPage.locator('#mission-selection').waitFor({state:'visible',timeout:60000});
  await identificationPage.locator('#open-fixer-selection').click();
  const sizingNexo=identificationPage.locator('#fixer-market');
  await sizingNexo.locator('[data-nexo-service="identify"]').click();
  const artDimensions=async serial=>{
   const box=await sizingNexo.locator('[data-service-serial="'+serial+'"] .weapon-art-viewport').boundingBox();
   assert.ok(box&&box.width>0&&box.height>0);
   return [Math.round(box.width),Math.round(box.height)];
  };
  const workbench=sizingNexo.locator('.nexo-workbench-nav select');
  assert.equal(await workbench.locator('option').count(),2);
  assert.match(await workbench.locator('option:checked').textContent(),/^\d+\/2 · #/);
  assert.equal(await sizingNexo.locator('[data-service-serial]').count(),1);
  await workbench.selectOption('4');
  const initialArt=await artDimensions(4);
  const inspectionSurface=await sizingNexo.locator('.nexo-workbench-surface').evaluate(node=>getComputedStyle(node).backgroundImage);
  assert.match(inspectionSurface,/repeating-linear-gradient/);
  await captureNexo(identificationPage,'analysis-1280');
  const previousUnit=sizingNexo.getByRole('button',{name:'Unidad anterior'}),nextUnit=sizingNexo.getByRole('button',{name:'Unidad siguiente'});
  await previousUnit.focus();await identificationPage.keyboard.press('Enter');
  assert.equal(await workbench.inputValue(),'3');
  assert.ok(await previousUnit.isDisabled());
  assert.ok(await workbench.evaluate(select=>select===document.activeElement),'first workbench unit keeps keyboard focus on picker');
  assert.deepEqual(await artDimensions(3),initialArt);
  await nextUnit.focus();await identificationPage.keyboard.press('Enter');
  assert.equal(await workbench.inputValue(),'4');
  assert.ok(await nextUnit.isDisabled());
  assert.ok(await workbench.evaluate(select=>select===document.activeElement),'last workbench unit keeps keyboard focus on picker');
  for(const width of [360,390,430]){
   await identificationPage.setViewportSize({width,height:844});
   assert.equal(await sizingNexo.evaluate(e=>e.scrollWidth>e.clientWidth+1),false);
   const shelf=await sizingNexo.locator('.nexo-workbench-nav').evaluate(nav=>[...nav.querySelectorAll('button,select')].map(e=>{const r=e.getBoundingClientRect();return {top:r.top,height:r.height};}));
   assert.ok(shelf.every(e=>Math.abs(e.top-shelf[0].top)<1&&e.height>=44),'workbench navigation uses one touch-friendly row');
  }
  await identificationPage.setViewportSize({width:1280,height:900});

  await sizingNexo.getByRole('button',{name:'Cerrar mercado'}).click();
  await identificationPage.locator('#open-stock-selection').click();
  const stock=identificationPage.locator('#stock-list'),first=stock.locator('[data-stock-item="unknown-3"]'),second=stock.locator('[data-stock-item="unknown-4"]');
  await stock.locator('.depot-list-toggle').click();
  await first.waitFor({state:'visible'});
  assert.match(await first.textContent(),/H&K MP5K · Sin analizar/);
  assert.match(await second.textContent(),/H&K MP5K · Sin analizar/);
  assert.equal(await first.locator('.weapon-family-art').count(),1);assert.equal(await second.locator('.weapon-family-art').count(),1);
  assert.doesNotMatch(await first.textContent(),/23\/100/);
  assert.equal(await stock.locator('[data-stock-item="veil-4"]').count(),0);
  assert.match(await first.locator('[data-identify-serial="3"]').textContent(),/25 €/);
  assert.ok(await first.locator('[data-identify-serial="3"]').isHidden());
  assert.equal(await stock.locator('[data-rack-serial="3"]').getAttribute('data-rack-item'),'unknown-3');
  assert.equal(await stock.locator('[data-rack-serial="4"]').getAttribute('data-rack-item'),'unknown-4');
  await inspectFromRack(identificationPage,stock.locator('[data-rack-serial="3"]'));
  assert.ok(await first.locator('[data-identify-serial="3"]').isVisible());
  await first.locator('[data-identify-serial="3"]').focus();
  await identificationPage.keyboard.press('Enter');
  const known=stock.locator('[data-stock-item="veil-4"]');
  await known.waitFor({state:'visible'});
  assert.ok(await known.locator('summary.depot-item-face').evaluate(node=>node===document.activeElement),'identification returns keyboard focus to the named stock record');
  assert.match(await known.textContent(),/HK MP5K/);
  assert.match(await known.textContent(),/23\/100/);
  assert.equal(await first.count(),0);
  assert.equal(await stock.locator('[data-rack-serial="3"]').getAttribute('data-rack-item'),'veil-4');
  assert.equal(await stock.locator('[data-rack-serial="4"]').getAttribute('data-rack-item'),'unknown-4');
  assert.ok(await second.isHidden(),'unselected unknown unit stays in the rack, not the inspection');
  assert.doesNotMatch(await second.textContent(),/71\/100/);
  const readWallet=()=>identificationPage.evaluate(key=>JSON.parse(localStorage.getItem(key)),economyKey);
  const after=await readWallet();
  assert.equal(after.balance,375);
  assert.deepEqual(after.weaponInstances.items.filter(i=>i.model==='veil-4').map(i=>[i.serial,i.identified,i.condition]),[[3,true,23],[4,false,71]]);
  await identificationPage.getByRole('button',{name:'Cerrar almacén'}).click();
  await identificationPage.reload({waitUntil:'domcontentloaded'});
  await identificationPage.locator('#mission-selection').waitFor({state:'visible',timeout:60000});
  await identificationPage.locator('#open-stock-selection').click();
  await stock.locator('.depot-list-toggle').click();
  await known.waitFor({state:'visible'});
  assert.ok(await second.isVisible());
  assert.equal(await stock.locator('[data-identify-serial="3"]').count(),0);
  assert.equal((await readWallet()).balance,375);
  await identificationPage.getByRole('button',{name:'Cerrar almacén'}).click();
  await identificationPage.locator('#open-fixer-selection').click();
  const nexo=identificationPage.locator('#fixer-market');
  await nexo.locator('[data-nexo-service="identify"]').click();
  const pending=nexo.locator('[data-service-serial="4"]');
  await pending.waitFor({state:'visible'});
  assert.deepEqual(await artDimensions(4),initialArt,'identification art stays the same size with one remaining serial');
  assert.equal(await nexo.locator('[data-service-serial="3"]').count(),0);
  assert.ok(await nexo.locator('#market-list').isHidden());
  assert.doesNotMatch(await pending.textContent(),/71\/100/);
  assert.match(await pending.locator('[data-nexo-action="identify"]').textContent(),/25 €/);
  await nexo.locator('[data-nexo-service="maintain"]').click();
  assert.equal(await nexo.locator('[data-service-serial="4"]').count(),0);
  assert.match(await nexo.locator('[data-service-serial="3"]').textContent(),/23\/100/);
  const conditionMeter=await nexo.locator('[data-service-serial="3"] meter').evaluate(node=>({min:node.min,max:node.max,low:node.low,high:node.high,optimum:node.optimum,value:node.value}));
  assert.deepEqual(conditionMeter,{min:0,max:100,low:25,high:79,optimum:100,value:23},'critical condition uses the native worst-range meter, not a green progress bar');
  const maintenanceSurface=await nexo.locator('.nexo-workbench-surface').evaluate(node=>getComputedStyle(node).backgroundImage);
  assert.notEqual(maintenanceSurface,inspectionSurface,'inspection and maintenance use distinct physical surfaces');
  await captureNexo(identificationPage,'maintenance-1280');
  const serviceScrollport=nexo.locator('.nexo-service-panel');
  // Constrain the real shared scrollport to reproduce a short work area
  // deterministically, without depending on optional artwork or font metrics.
  const scrolled=await serviceScrollport.evaluate(panel=>{
   panel.style.maxHeight='150px';panel.style.overflowY='auto';panel.scrollTop=panel.scrollHeight;
   return panel.scrollTop;
  });
  assert.ok(scrolled>0,'maintenance scrollport can actually scroll');
  await nexo.locator('[data-nexo-service="maintain"]').click();
  assert.equal(await serviceScrollport.evaluate(panel=>panel.scrollTop),scrolled,'reselecting active station does not jump to the heading');
  await nexo.locator('[data-nexo-service="identify"]').click();
  assert.equal(await serviceScrollport.evaluate(panel=>panel.scrollTop),0,'new station opens at its heading');
  await serviceScrollport.evaluate(panel=>{panel.style.removeProperty('max-height');panel.style.removeProperty('overflow-y');});
  await pending.locator('[data-nexo-action="identify"]').press('Enter');
  assert.equal(await identificationPage.evaluate(()=>document.activeElement?.dataset.nexoService),'identify','finishing the final item returns focus to the service tab');
  assert.equal(await nexo.getAttribute('data-nexo-reaction'),'confirmed');
  assert.match(await nexo.locator('.fixer-terminal p:visible').textContent(),/Análisis terminado/);
  assert.equal(await pending.count(),0);
  assert.equal((await readWallet()).balance,350);
  assert.match(await nexo.locator('.nexo-service-status').textContent(),/Identificado.*HK MP5K.*Unidad #4.*71\/100.*25 € abonados/);
  const receipt=await nexo.locator('.nexo-service-status').textContent();
  await nexo.locator('[data-nexo-service="identify"]').click();
  assert.equal(await nexo.locator('.nexo-service-status').textContent(),receipt,'reselecting the current service preserves the receipt');
  assert.equal((await readWallet()).balance,350,'reselecting the current service does not repeat the transaction');
  await nexo.locator('[data-nexo-service="maintain"]').click();
  assert.equal(await nexo.locator('.nexo-service-status').textContent(),'','switching service clears the previous receipt');
  assert.equal(await workbench.locator('option').count(),2);
  const beforeRepairArt=await artDimensions(3);
  await workbench.selectOption('4');
  assert.match(await pending.textContent(),/71\/100/);
  assert.equal(await pending.locator('meter').getAttribute('value'),'71');
  assert.deepEqual(await artDimensions(4),initialArt,'maintenance uses the same art dimensions');
  await pending.locator('[data-nexo-action="maintain"]').press('Enter');
  assert.ok(await workbench.evaluate(node=>document.activeElement===node),'remaining units keep keyboard focus inside the workbench');
  assert.equal(await workbench.inputValue(),'3');
  assert.match(await nexo.locator('.fixer-terminal p:visible').textContent(),/Restauración terminada/);
  const maintained=await readWallet();
  assert.equal(maintained.balance,242);
  assert.match(await nexo.locator('.nexo-service-status').textContent(),/Reparado.*HK MP5K.*Unidad #4.*80\/100.*108 € abonados/);
  assert.equal(maintained.weaponInstances.items.find(i=>i.serial===4).condition,80,'Nexo never leaves a gun like new');
  assert.deepEqual(await artDimensions(3),beforeRepairArt,'remaining maintenance art never expands');
  assert.equal(await pending.count(),0);
  await nexo.locator('[data-nexo-service="trade"]').click();
  assert.equal(await nexo.getAttribute('data-nexo-reaction'),null);
  assert.doesNotMatch(await nexo.locator('.fixer-terminal p:visible').textContent(),/Restauración terminada/);
  assert.ok(await nexo.locator('#market-list').isVisible());
 }finally{await identificationPage.close();}

 // A full stock must keep nine chosen serials visible while browsing reserve.
 const rackPageSmoke=await browser.newPage({viewport:{width:1280,height:900}});
 try{
  const economyKey='tactical-shadowops:economy:v1';
  await rackPageSmoke.addInitScript(key=>{
   if(sessionStorage.getItem('curated-rack-fixture'))return;
   const items=Array.from({length:23},(_,index)=>({serial:index+1,model:index<2?'kyonshang':index<11?'service':index<17?'mp5':'p90',condition:100,...(index===21?{identified:false,markingVisibility:'none'}:index===22?{identified:false,markingVisibility:'full'}:{})}));
   localStorage.setItem(key,JSON.stringify({version:1,starterWalletRepaired:true,balance:400,issued:1,settled:1,ownedWeapons:['kyonshang','service','mp5','p90'],ownedAccessories:[],equipmentUnits:{weapons:{kyonshang:2,service:9,mp5:6,p90:6},accessories:{}},weaponInstances:{version:1,nextSerial:24,items}}));
   sessionStorage.setItem('curated-rack-fixture','1');
  },economyKey);
  const openRack=async()=>{
   await rackPageSmoke.locator('#mission-selection').waitFor({state:'visible',timeout:60000});
   await rackPageSmoke.locator('#open-stock-selection').click();
  };
  await rackPageSmoke.goto(url,{waitUntil:'domcontentloaded'});
  await openRack();
  const rack=rackPageSmoke.locator('#stock-list .depot-live-rack');
  const reserve=rackPageSmoke.locator('#stock-list .depot-reserve');
  const serials=region=>region.locator('[data-rack-serial]').evaluateAll(nodes=>nodes.map(node=>Number(node.dataset.rackSerial)));
  const original=await serials(rack);
  assert.equal(original.length,9,'only nine weapons are displayed on the main rack');
  const editButton=rackPageSmoke.getByRole('button',{name:'Bastidor de armas',exact:true});
  const editor=rackPageSmoke.locator('.depot-inline-editor');
  await editButton.click();
  assert.ok(await editor.isVisible());
  assert.equal(await editButton.getAttribute('aria-expanded'),'true');
  assert.equal(await editor.locator('[data-edit-slot]').count(),9);
  assert.equal(await editor.locator('[data-edit-candidate]').count(),23,'inventory is visible as soon as editing opens');
  assert.equal(await editor.locator('[data-edit-candidate]:enabled').count(),23,'weapons can be selected before the destination');
  const rackBox=await rack.boundingBox(),panelBox=await editor.boundingBox();
  assert.ok(panelBox.x>=rackBox.x+rackBox.width&&panelBox.y<rackBox.y+rackBox.height&&panelBox.y+panelBox.height>rackBox.y,'desktop editor stays beside the actual rack');
  assert.ok(await rack.locator('[data-rack-serial]').first().isVisible());
  assert.equal(await reserve.isVisible(),false);
  await capture(rackPageSmoke,{path:'artifacts/squad-depot-side-editor-desktop.png'});
  await editor.getByRole('button',{name:'Terminar edición',exact:true}).click();
  assert.equal(await editor.isVisible(),false);
  await reserve.locator('.depot-reserve-heading').click();
  assert.match(await reserve.locator('.depot-reserve-heading').textContent(),/14 en reserva/);
  const firstReserve=await serials(reserve);
  assert.equal(firstReserve.length,9);
  if((rackPageSmoke.viewportSize()?.width??0)>=900)assert.ok(await reserve.locator('.depot-reserve-body').evaluate(n=>n.scrollHeight<=n.clientHeight+1&&[...n.querySelectorAll('.depot-reserve-unit')].every(u=>u.getBoundingClientRect().bottom<=n.getBoundingClientRect().bottom)),'nine spare guns lie in the crate without a scroll bar');
  await reserve.getByRole('button',{name:'Bastidor secundario siguiente'}).click();
  const secondReserve=await serials(reserve);
  assert.equal(secondReserve.length,5);
  assert.equal(new Set([...original,...firstReserve,...secondReserve]).size,23,'no unit is duplicated or lost');
  const expectedModel=serial=>serial<=2?'kyonshang':serial<=11?'service':serial<=17?'mp5':'p90';
  const assertVisualIdentity=async region=>{
   const identities=await region.locator('[data-rack-serial]').evaluateAll(nodes=>nodes.map(node=>({serial:Number(node.dataset.rackSerial),model:node.querySelector('.depot-rack-sprite').dataset.visibleModel})));
   assert.ok(identities.every(unit=>unit.model===expectedModel(unit.serial)),'every visible sprite identity matches the real serial model');
  };
  await assertVisualIdentity(rack);await assertVisualIdentity(reserve);
  await reserve.getByRole('button',{name:'Bastidor secundario anterior'}).click();await assertVisualIdentity(reserve);
  await reserve.getByRole('button',{name:'Bastidor secundario siguiente'}).click();
  assert.deepEqual(await serials(rack),original,'browsing reserve never changes main display');
  await rackPageSmoke.setViewportSize({width:390,height:844});
  await editButton.click();
  assert.ok(await editor.isVisible());
  await editor.locator('[data-edit-slot="0"]').click();
  assert.equal(await editor.locator('[data-edit-candidate]').count(),22);
  assert.equal(await editor.locator('[data-edit-candidate]:enabled').count(),22);
  assert.equal(await rackPageSmoke.locator('#squad-stock').evaluate(node=>node.scrollWidth>node.clientWidth+1),false);
  await capture(rackPageSmoke,{path:'artifacts/squad-depot-side-editor-mobile.png'});
  await editor.getByRole('searchbox').fill('#23');
  assert.equal(await editor.locator('[data-edit-candidate]').count(),1);
  await editor.getByRole('button',{name:'Terminar edición',exact:true}).click();
  assert.deepEqual(await serials(rack),original,'ending an edit without selecting changes nothing');
  assert.equal(await reserve.evaluate(node=>node.open),true);
  const reserveUnit=reserve.locator('[data-rack-serial="'+secondReserve.at(-1)+'"]');
  await reserveUnit.click();
  assert.equal(await rackPageSmoke.locator('.depot-inspection-serial').textContent(),'Unidad #'+secondReserve.at(-1));
  await rackPageSmoke.locator('.depot-inspection-clear').click();
  assert.ok(await reserveUnit.evaluate(node=>node===document.activeElement),'closing a reserve inspection on mobile returns focus to the reserve unit');
  assert.deepEqual(await serials(rack),original,'reserve inspection leaves the display unchanged');
  const promoted=secondReserve.at(-1), demoted=original[0];
  const expose=reserve.locator('[data-expose-serial="'+promoted+'"]');
  await expose.click();
  const swap=reserve.locator('.depot-swap-panel');
  assert.ok(await swap.isVisible());
  assert.equal(await swap.locator('[data-replace-serial]').count(),9);
  await swap.getByRole('button',{name:'Cancelar'}).click();
  assert.ok(await expose.evaluate(node=>node===document.activeElement));
  assert.deepEqual(await serials(rack),original);
  await expose.click();
  // Simulate a failure only for the display preference, not the game wallet.
  await rackPageSmoke.evaluate(()=>{
   const original=Storage.prototype.setItem;
   window.restoreRackStorage=()=>{Storage.prototype.setItem=original;delete window.restoreRackStorage;};
   Storage.prototype.setItem=function(key,value){
    if(String(key).endsWith('tactical-shadowops:depot-display:v1'))throw new DOMException('fixture quota','QuotaExceededError');
    return original.call(this,key,value);
   };
  });
  try{
   await swap.locator('[data-replace-serial="'+demoted+'"]').click();
   assert.deepEqual(await serials(rack),original,'a rejected preference write does not redraw the display');
   assert.ok(await swap.isVisible());
   assert.match(await reserve.locator('.depot-swap-status').textContent(),/No se pudo guardar/);
  }finally{await rackPageSmoke.evaluate(()=>window.restoreRackStorage());}
  await swap.locator('[data-replace-serial="'+demoted+'"]').click();
  assert.equal(await swap.isVisible(),false);
  assert.match(await reserve.locator('.depot-swap-status').textContent(),/expuesta en el bastidor principal/);
  const updated=await serials(rack);
  assert.deepEqual(updated,[promoted,...original.slice(1)],'swap retains the exact position of the replaced weapon');
  await assertVisualIdentity(rack);
  assert.equal(await rackPageSmoke.locator('#squad-stock').evaluate(node=>node.scrollWidth>node.clientWidth+1),false);
  await capture(rackPageSmoke,{path:'artifacts/squad-depot-curated-mobile-390.png'});
  await rackPageSmoke.reload({waitUntil:'domcontentloaded'});
  await openRack();
  assert.deepEqual(await serials(rack),updated,'the nine chosen serials survive reload');
  await assertVisualIdentity(rack);
  await rackPageSmoke.setViewportSize({width:1280,height:900});
  if(!await reserve.evaluate(node=>node.open))await reserve.locator('.depot-reserve-heading').click();
  const dragIncoming=(await serials(reserve))[0],dragOutgoing=updated[1];
  const source=reserve.locator('[data-rack-serial="'+dragIncoming+'"]');
  const target=rack.locator('[data-rack-serial="'+dragOutgoing+'"]');
  assert.equal(await source.getAttribute('draggable'),'true');
  // Exercise native drag handlers with browser DataTransfer. Physical pointer
  // drag across a scrolling dialog remains a manual staging check.
  const transfer=await rackPageSmoke.evaluateHandle(()=>new DataTransfer());
  try{
   await source.dispatchEvent('dragstart',{dataTransfer:transfer});
   assert.equal(await rack.getAttribute('data-drag-active'),'true');
   await target.dispatchEvent('dragover',{dataTransfer:transfer});
   await target.dispatchEvent('drop',{dataTransfer:transfer});
  }finally{await transfer.dispose();}
  const afterDrag=[updated[0],dragIncoming,...updated.slice(2)];
  assert.deepEqual(await serials(rack),afterDrag);
  assert.equal(await rack.getAttribute('data-drag-active'),null);
  await rackPageSmoke.reload({waitUntil:'domcontentloaded'});
  await openRack();
  assert.deepEqual(await serials(rack),afterDrag,'desktop drag swap persists on reload');
  await assertVisualIdentity(rack);
  await editButton.click();
  const knownSerial=afterDrag.find(serial=>serial<22);
  assert.ok(knownSerial,'fixture retains an identified displayed unit');
  await rack.locator('[data-rack-serial="'+knownSerial+'"]').click();
  assert.match(await editor.locator('.depot-edit-facts').textContent(),/Conservación.*Daño.*Alcance.*Capacidad/);
  await rack.locator('[data-rack-serial="'+afterDrag[0]+'"]').click();
  assert.equal(afterDrag[0],23,'promoted fixture unit is recognizable but unanalysed');
  assert.match(await editor.locator('.depot-edit-facts').textContent(),/Conservación.*Sin analizar.*\?.*Ficha técnica/s);
  await editor.locator('[data-edit-candidate="'+afterDrag[2]+'"]').click();
  const reordered=[afterDrag[2],afterDrag[1],afterDrag[0],...afterDrag.slice(3)];
  assert.deepEqual(await serials(rack),reordered,'slot-first editing can reorder the existing display');
  // Select an actual reserve serial after the preceding drag and reorder;
  // the original demoted unit may have returned to the main rack.
  const reserveReplacement=22;
  assert.ok(!reordered.includes(reserveReplacement),'fully unidentified unit is still in reserve');
  await rack.locator('[data-rack-serial="'+reordered[0]+'"]').click();
  await editor.getByRole('searchbox').fill('#'+reserveReplacement);
  const unidentified=editor.locator('[data-edit-candidate="'+reserveReplacement+'"]');
  assert.ok(await unidentified.isEnabled());
  assert.equal(await unidentified.locator('.depot-edit-unknown').textContent(),' ?');
  assert.equal(await unidentified.locator('.depot-rack-sprite').getAttribute('data-visible-model'),'p90','an unanalysed unit still shows what model it is');
  await unidentified.click();
  const finalOrder=[reserveReplacement,...reordered.slice(1)];
  assert.deepEqual(await serials(rack),finalOrder);
  assert.match(await editor.locator('.depot-edit-status').textContent(),/Cambio guardado/);
  await editor.getByRole('button',{name:'Terminar edición',exact:true}).click();
  await rackPageSmoke.reload({waitUntil:'domcontentloaded'});
  await openRack();
  assert.deepEqual(await serials(rack),finalOrder,'in-place editing persists on reload');
  const unknownRack=rack.locator('[data-rack-serial="22"]');
  assert.equal(await unknownRack.locator('.depot-rack-unknown').textContent(),'?');
  assert.equal(await unknownRack.locator('.depot-rack-sprite').getAttribute('data-visible-model'),'p90','an unanalysed serial shows its model; only its state stays unknown');
  await editButton.click();
  const candidateFirst=editor.locator('[data-edit-candidate="'+finalOrder[1]+'"]');
  await candidateFirst.click();
  assert.equal(await candidateFirst.getAttribute('aria-pressed'),'true');
  await rack.locator('[data-rack-slot="0"]').click();
  const exchanged=[finalOrder[1],finalOrder[0],...finalOrder.slice(2)];
  assert.deepEqual(await serials(rack),exchanged,'candidate-first swap works without selecting a slot first');
  await rack.locator('[data-rack-slot="1"]').click();
  await editor.getByRole('button',{name:'Retirar a reserva'}).click();
  assert.deepEqual(await serials(rack),exchanged.filter((_,i)=>i!==1));
  assert.ok(await rack.locator('[data-rack-slot="1"].depot-rack-empty').isVisible());
  await editor.getByRole('button',{name:'Terminar edición',exact:true}).click();
  await rackPageSmoke.reload({waitUntil:'domcontentloaded'});await openRack();await editButton.click();
  assert.equal(await rack.locator('[data-rack-slot="1"].depot-rack-empty').count(),1,'empty slot survives reload');
  await editor.locator('[data-edit-candidate="22"]').click();
  assert.match(await editor.locator('.depot-edit-facts').textContent(),/Conservación.*Sin analizar/s);
  assert.doesNotMatch(await editor.locator('.depot-edit-facts').textContent(),/\d+\/100|Operaciones/,'condition and service history stay hidden in edit mode');
  await rack.locator('[data-rack-slot="1"]').click();
  assert.deepEqual(await serials(rack),exchanged,'unidentified weapon can be placed into a vacant slot');
  await editor.getByRole('button',{name:'Terminar edición',exact:true}).click();
  const remaining=await rackPageSmoke.evaluate(key=>JSON.parse(localStorage.getItem(key)),economyKey);
  assert.equal(remaining.balance,400);
  assert.equal(remaining.weaponInstances.items.length,23,'changing the display never changes inventory');
 }finally{await rackPageSmoke.close();}

  console.log('TACTICAL_BROWSER_SHARD_PASSED scenarios');
 }
 if(runShard('contracts')){
 // Paid jobs: exercise the production Nexo -> briefing -> deployment -> reload -> abort path.
 const patronPage=await fullHudPage({viewport:{width:1280,height:900}});
 try{
  const economyKey='tactical-shadowops:economy:v1';
  await patronPage.addInitScript(key=>{
   if(sessionStorage.getItem('patron-smoke-fixture'))return;
   localStorage.setItem(key,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:0,settled:0,mercenary:{reputation:3}}));
   sessionStorage.setItem('patron-smoke-fixture','1');
  },economyKey);
  const wallet=()=>patronPage.evaluate(key=>JSON.parse(localStorage.getItem(key)),economyKey);
  await patronPage.route('**/hideout-crew.webp',abortArtworkFixture);
  await patronPage.route('**/hideout-bg.webp',route=>route.fulfill({status:200,contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR1sAAAAASUVORK5CYII=','base64')}));
  await routeNexoEvidenceArt(patronPage);
  await patronPage.goto(url,{waitUntil:'domcontentloaded'});
  await patronPage.locator('#hideout-scene[data-art-variant="empty"]').waitFor({state:'visible'});
  assert.match(await patronPage.locator('#hideout-art-status:visible').textContent(),/Panorama de reserva/);
  assert.equal(await patronPage.locator('#hideout-scene .hideout-operative-station:visible').count(),0);
  assert.ok(await patronPage.locator('#hub-echo').isVisible());
  await patronPage.locator('#hub-echo').click();
  assert.equal(await patronPage.locator('#dossier-name').textContent(),'Echo');
  await patronPage.getByRole('button',{name:'Cerrar ficha'}).click();
  await patronPage.locator('#mission-selection').waitFor({state:'visible',timeout:60000});
  await patronPage.locator('#hub-open-operations').click();
  assert.equal(await patronPage.locator('#fixer-market').getAttribute('data-nexo-mode'),'contracts');
  assert.match(await patronPage.locator('[data-side-job="rook-warehouse"]').textContent(),/90 €/);
  assert.equal(await patronPage.locator('[data-side-job="rook-docks"]').count(),0);
  const folder=key=>patronPage.locator('.job-folder[data-file-key="'+key+'"]'),openKey=()=>patronPage.locator('.job-folder[aria-pressed=true]').getAttribute('data-file-key');
  assert.equal(await patronPage.locator('[data-nexo-dossier]:visible').count(),1);
  assert.equal(await openKey(),'job:rook-warehouse');
  assert.ok(await patronPage.locator('[data-side-job="rook-warehouse"]').isVisible());
  assert.match(await folder('job:rook-warehouse').textContent(),/Almacén industrial.*90 €/,'the pay and the place show without opening the folder');
  assert.equal(await folder('main').count(),0,'the plot stays off the table');
  await folder('job:rook-warehouse').focus();await patronPage.keyboard.press('ArrowUp');
  assert.equal(await openKey(),'job:rook-warehouse','the first folder is the end of the pile');
  assert.ok(await patronPage.locator('.job-folder[aria-pressed=true]').evaluate(b=>b===document.activeElement),'arrow keys keep focus on the open folder');
  await folder('job:rook-warehouse').click();
  assert.ok(await patronPage.locator('[data-side-job="rook-warehouse"]').isVisible());
  const offer=patronPage.locator('[data-side-job="rook-warehouse"]');
  assert.equal(await offer.locator('.nexo-offer-fee > strong').textContent(),'90 €');
  assert.ok(await offer.locator('.nexo-offer-actions [data-nexo-accept]').isVisible());
  assert.match(await offer.locator('.client-stance').textContent(),/A quien no conozco/,'a new client says why there is no advance');
  const archiveDesk=await offer.evaluate(file=>{
   const desk=file.closest('.nexo-service-list'),style=getComputedStyle(desk);
   const bounds=desk.getBoundingClientRect(),folder=file.getBoundingClientRect();
   return {background:style.backgroundImage,deskWidth:desk.clientWidth,scrollWidth:desk.scrollWidth,inside:folder.left>=bounds.left&&folder.right<=bounds.right+1};
  });
  assert.match(archiveDesk.background,/repeating-linear-gradient/,'contract folder rests on the illustrated desk surface');
  assert.ok(archiveDesk.inside&&archiveDesk.scrollWidth<=archiveDesk.deskWidth+1,'archive desk retains horizontal containment');
  assert.ok(await patronPage.locator('.nexo-contact-station').isHidden(),'the table is not a counter of the market');
  await patronPage.keyboard.press('Escape');await patronPage.locator('#open-fixer-selection').click();await patronPage.locator('#fixer-market [data-nexo-service="identify"]').click();
  assert.ok(await patronPage.locator('.job-folders').isHidden(),'folders hidden in inspection station');assert.ok(await patronPage.locator('#fixer-market [data-nexo-service="contracts"]').isHidden(),'jobs have one door only');
  await patronPage.keyboard.press('Escape');await patronPage.locator('#hub-open-operations').click();
  assert.equal(await openKey(),'job:rook-warehouse','the table opens on the contract that can be taken');
  assert.equal(await patronPage.locator('[data-nexo-dossier]:visible').count(),1);
  assert.ok(await offer.isVisible());
  assert.equal(await offer.locator('.nexo-offer-fee > strong').textContent(),'90 €');
  await captureNexo(patronPage,'contract-1280');
  for(const width of [360,390,430]){
   await patronPage.setViewportSize({width,height:844});
   const geometry=await patronPage.locator('.job-folders').evaluate(nav=>({page:nav.closest('.nexo-service-list').scrollWidth-nav.closest('.nexo-service-list').clientWidth,controls:[...nav.querySelectorAll('.job-folder')].map(e=>{const r=e.getBoundingClientRect();return {top:r.top,height:r.height};})}));
   assert.ok(geometry.page<=1&&geometry.controls.every(e=>Math.abs(e.top-geometry.controls[0].top)<3&&e.height>=44),'folders slide in one touch-friendly row');
   assert.equal(await openKey(),'job:rook-warehouse');
  }
  await captureNexo(patronPage,'contract-430');
  await patronPage.setViewportSize({width:1280,height:900});
  assert.equal(await offer.locator('[data-nexo-negotiate],[data-nexo-advance]').count(),0,'nothing offered that cannot be asked for');
  await patronPage.locator('[data-nexo-accept="rook-warehouse"]').click();
  await waitForLaunch(patronPage,u=>u.searchParams.get('sidejob')==='rook-warehouse'&&u.searchParams.get('scenario')==='warehouse-v1');
  await patronPage.locator('#mission-briefing').waitFor({state:'visible',timeout:60000});
  assert.match(await patronPage.locator('#briefing-campaign').textContent(),/Rook.*90 €/);
  await prepare(patronPage);await patronPage.locator('#deploy-squad').click();
  await patronPage.locator('#abort-mission').waitFor({state:'visible'});
  const deployed=await wallet();
  assert.equal(deployed.mercenary.active.id,'rook-warehouse');
  assert.equal(deployed.balance,100);
  await patronPage.reload({waitUntil:'domcontentloaded'});
  await patronPage.locator('#abort-mission').waitFor({state:'visible',timeout:60000});
  assert.equal(await patronPage.locator('body').getAttribute('data-mode'),'turns');
  assert.equal((await wallet()).mercenary.active.run,deployed.issued);
  patronPage.once('dialog',d=>d.accept());
  await patronPage.locator('#abort-mission').click();
  await patronPage.locator('#report').waitFor({state:'visible'});
  assert.match(await patronPage.locator('#report-credits').textContent(),/Reputación: 1\/100/);
  assert.ok(await patronPage.locator('#report-credits').isVisible(),'contract settlement is visible without expanding the full dossier');
  assert.equal(await patronPage.locator('#report-credits').evaluate(node=>!!node.closest('details')),false);
  const settled=await wallet();
  assert.equal(settled.balance,100);
  assert.equal(settled.settled,deployed.issued);
  assert.equal(settled.mercenary.reputation,1);
  assert.equal(settled.mercenary.active,undefined);
  assert.equal(await patronPage.locator('#report-contract-transmission-title').textContent(),'CONTRATO FALLIDO');
  assert.match(await patronPage.locator('#report-contract-transmission-message').textContent(),/Manifiesto de carga/);
  assert.equal(await patronPage.locator('#report').getAttribute('data-outcome'),'failure');
  assert.equal(await patronPage.locator('#report-missions').textContent(),'Volver');
  assert.equal(await patronPage.evaluate(()=>document.activeElement?.id),'report-title','contract settlement starts on its result, not its exit');
  await patronPage.keyboard.press('Enter');
  assert.ok(await patronPage.locator('#report').isVisible(),'repeated Enter cannot skip the contract settlement');
  assert.deepEqual(await wallet(),settled,'the report interaction cannot settle twice');
  await patronPage.keyboard.press('Tab');
  assert.ok(await patronPage.locator('#report').evaluate(node=>node.contains(document.activeElement)),'keyboard focus remains in the contract report');
  assert.ok(await patronPage.locator('#retry').isHidden());
  assert.ok(await patronPage.locator('#retry-new').isHidden());
  assert.match(await patronPage.locator('#report-context').textContent(),/ROOK/);
  assert.ok(await patronPage.locator('#report-payment-metric').isVisible());
  assert.ok(await patronPage.locator('#report-time-metric').isHidden());
  assert.equal(await patronPage.locator('#report').getAttribute('data-tone'),'failure');
  assert.equal(await patronPage.locator('#report-rank').textContent(),'Sin rango');
  assert.ok(await patronPage.locator('#report-medals').isHidden(),'unsuccessful extraction shows no distinction panel');
  assert.equal(await patronPage.locator('#report-rank').getAttribute('data-unranked'),'true');
  assert.doesNotMatch(await patronPage.locator('#report-credits').textContent(),/Pago: \+0 €/);
  assert.equal(await patronPage.locator('#report-squad li').count(),2);
  assert.deepEqual(await patronPage.locator('#report-squad li strong').allTextContents(),['Vega','Echo']);
  assert.deepEqual(await patronPage.locator('#report-squad progress').evaluateAll(nodes=>nodes.map(n=>n.value)),[100,100]);
  assert.match(await patronPage.locator('#report-objectives').textContent(),/Extracción.*No completada/);
  assert.equal(await patronPage.locator('#report-objectives li').filter({hasText:'Extracción'}).getAttribute('data-complete'),'false');
  for(const [width,height] of [[1280,900],[1366,768],[390,844]]){
   await patronPage.setViewportSize({width,height});
   const compact=await patronPage.evaluate(()=>{
    const report=document.querySelector('#report'),body=report.querySelector('.report-body'),exit=document.querySelector('#report-missions');
    const b=exit.getBoundingClientRect(),h=report.querySelector('.report-heading').getBoundingClientRect();
    return {exitVisible:b.top>=0&&b.bottom<=innerHeight+1,headingVisible:h.top>=0,overflow:report.scrollWidth>report.clientWidth+1,bodyOverflow:body.scrollHeight>body.clientHeight+1};
   });
   assert.ok(compact.exitVisible&&compact.headingVisible&&!compact.overflow,'compact dossier stays usable at '+width+'px');
   if(width>=1280)assert.equal(compact.bodyOverflow,false,'collapsed ordinary contract report fits at '+width+'px');
   if(width!==1366)await capture(patronPage,{path:'artifacts/debrief-failure-'+width+'.png'});
  }
  for(const width of [1280,390]){
   await patronPage.setViewportSize({width,height:width===390?844:900});
   await patronPage.locator('#report-full-details > summary').click();
   const layout=await patronPage.evaluate(()=>{
    const report=document.querySelector('#report'),body=report.querySelector('.report-body'),exit=document.querySelector('#report-missions');
    body.scrollTop=body.scrollHeight;
    const b=exit.getBoundingClientRect(),h=report.querySelector('.report-heading').getBoundingClientRect();
    return {exitVisible:b.top>=0&&b.bottom<=innerHeight+1,headingVisible:h.top>=0,overflow:report.scrollWidth>report.clientWidth+1};
   });
   assert.ok(layout.exitVisible&&layout.headingVisible&&!layout.overflow,'debrief header and contract exit remain visible at '+width+'px');
   await patronPage.locator('#report-full-details > summary').click();
  }
  await patronPage.locator('#report-missions').click();
  await waitForLaunch(patronPage,u=>!u.searchParams.has('sidejob'));
  await patronPage.locator('#mission-selection').waitFor({state:'visible'});
  const closed=await wallet();
  assert.equal(closed.balance,settled.balance);
  assert.equal(closed.settled,settled.settled);
  assert.equal(closed.mercenary.reputation,settled.mercenary.reputation);
  assert.equal((await wallet()).mercenary.closed['rook-warehouse'].success,false);
  await patronPage.locator('#hub-open-operations').click();
  await patronPage.locator('.job-archive > summary').click();await patronPage.locator('.job-folder[data-file-key="closed:rook-warehouse"]').click();
  const archive=patronPage.locator('[data-closed-job="rook-warehouse"]');
  assert.ok(await archive.isVisible());
  assert.match(await archive.textContent(),/CONTRATO FALLIDO/);
  assert.match(await archive.textContent(),/Sin remuneración contractual/);
  assert.equal(await archive.locator('button').count(),0);
  assert.equal(await patronPage.locator('[data-nexo-dossier]:visible').count(),1);

  await patronPage.goto(url+'/?scenario=warehouse-v1&sidejob=rook-warehouse',{waitUntil:'domcontentloaded'});
  await patronPage.locator('#mission-briefing').waitFor({state:'visible',timeout:60000});
  assert.match(await patronPage.locator('#briefing-campaign').textContent(),/CONTRATO CERRADO/);
  await prepare(patronPage);assert.ok(await patronPage.locator('#deploy-squad').isHidden());
  await returnToBriefing(patronPage);await patronPage.locator('#briefing-back').click();
  await waitForLaunch(patronPage,u=>!u.searchParams.has('sidejob'));
  assert.equal((await wallet()).settled,settled.settled);
  assert.equal((await wallet()).balance,settled.balance);
 }finally{await patronPage.close();}
 // Resume just outside extraction and finish through the real canvas and wallet.
 const extractionPage=await fullHudPage({viewport:{width:1280,height:900}});
 try{
  const saveKey='tactical-shadowops.mission.v1',economyKey='tactical-shadowops:economy:v1';
  const wallet=()=>extractionPage.evaluate(k=>JSON.parse(localStorage.getItem(k)),economyKey);
  await extractionPage.goto(url,{waitUntil:'domcontentloaded'});
  const operations=extractionPage.locator('#free-operations');
  await openFreeOperations(extractionPage);
  await extractionPage.locator('#open-briefing').click();
  await prepare(extractionPage);await extractionPage.locator('#deploy-squad').click();
  await extractionPage.waitForFunction(k=>!!localStorage.getItem(k),saveKey);
  const deployed=await wallet();
  const fixture=await extractionPage.evaluate(key=>{
   const save=JSON.parse(localStorage.getItem(key)),s=save.sim.state;
   Object.assign(s.agents[0],{x:3.5,y:1.5,ap:s.agents[0].apMax,hp:90,maxHp:120,route:[]});
   Object.assign(s.agents[1],{x:1.5,y:2.5,hp:100,maxHp:100,route:[]});
   Object.assign(s,{carrier:0,objectiveSalvageRecovered:true,selected:0});
   return save;
  },saveKey);
  await extractionPage.addInitScript(({key,fixture})=>{
   if(sessionStorage.getItem('extraction-smoke-fixture'))return;
   localStorage.setItem(key,JSON.stringify(fixture));
   sessionStorage.setItem('extraction-smoke-fixture','1');
  },{key:saveKey,fixture});
  // Leave the dedicated portraits pending until the report is on screen.
  let releasePortraits;
  const portraitGate=new Promise(resolve=>{releasePortraits=resolve;});
  await extractionPage.route('**/accessory-optic.webp',abortArtworkFixture);
  await extractionPage.route('**/art/operatives/v1/*-portrait.webp',async route=>{
   await portraitGate;
   await route.fulfill({status:200,contentType:'image/png',headers:{'access-control-allow-origin':'*'},body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR1sAAAAASUVORK5CYII=','base64')});
  });
  await extractionPage.reload({waitUntil:'domcontentloaded'});
  const field=extractionPage.locator('#game canvas'),report=extractionPage.locator('#report');
  await field.waitFor({state:'visible',timeout:60000});
  assert.ok(await report.isHidden(),'mission does not settle before the squad reaches extraction');
  const target=await extractionPage.locator('#game').evaluate(g=>{
   const r=g.querySelector('canvas').getBoundingClientRect();
   const [w,h]=g.dataset.cameraViewport.split(',').map(Number),[cx,cy]=g.dataset.cameraCenter.split(',').map(Number),z=Number(g.dataset.cameraZoom);
   return {x:r.left+r.width*(w/2+(2.5*48-cx)*z)/w,y:r.top+r.height*(h/2+(1.5*48-cy)*z)/h};
  });
  await extractionPage.mouse.click(target.x,target.y);
  await report.waitFor({state:'visible'});
  assert.equal(await report.getAttribute('data-outcome'),'success');
  releasePortraits();
  await extractionPage.waitForFunction(()=>['portrait-0','portrait-1'].every(id=>document.getElementById(id).dataset.portraitArt==='illustrated'));
  assert.ok(await report.locator('.report-portrait').evaluateAll(nodes=>nodes.length===2&&nodes.every((node,i)=>{
   const copy=node.querySelector('canvas'),source=document.getElementById('portrait-'+i);
   return copy&&copy.toDataURL()===source.toDataURL();
  })),'late illustrated portraits reach an already open extraction report');
  assert.equal(await extractionPage.evaluate(()=>document.activeElement?.id),'report-title');
  assert.ok(await extractionPage.locator('#game').evaluate(node=>!!node.closest('[inert]')),'field controls are inert behind the report');
  await extractionPage.locator('#pause').evaluate(button=>button.focus());
  assert.equal(await extractionPage.evaluate(()=>document.activeElement?.id),'report-title','covered control cannot steal focus');
  await extractionPage.keyboard.press('Tab');
  assert.ok(await report.evaluate(node=>node.contains(document.activeElement)),'Tab stays in the dossier after its title');
  await extractionPage.keyboard.press('KeyN');
  assert.ok(await report.isVisible(),'mission hotkeys do not navigate away from the dossier');
  assert.match(await report.locator('#report-summary').textContent(),/Extracción completada/);
  const exitContrast=await report.locator('#report-missions').evaluate(button=>{
   const style=getComputedStyle(button);
   const luminance=rgb=>rgb.match(/\d+/g).slice(0,3).map(Number).map(v=>{
    const f=v/255;return f<=.04045?f/12.92:((f+.055)/1.055)**2.4;
   }).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
   const ink=luminance(style.color);
   const stops=style.backgroundImage.match(/rgb\([^)]*\)/g)||[];
   return stops.length?Math.min(...stops.map(stop=>{const fill=luminance(stop);return (Math.max(ink,fill)+.05)/(Math.min(ink,fill)+.05);})):0;
  });
  assert.ok(exitContrast>=4.5,'report exit label contrasts with every gradient stop: '+exitContrast);
  assert.equal(await report.locator('#report-salvage').textContent(),'Equipo depositado en el almacén.');
  const recovered=report.locator('#report-salvage-items li');
  assert.deepEqual(await recovered.locator('strong').allTextContents(),['Óptica táctica']);
  const missingArt=recovered.locator('figure[data-art-state="fallback"]');
  await missingArt.waitFor({state:'visible'});
  assert.equal(await missingArt.getAttribute('aria-hidden'),'true','salvage art is decorative beside the item name');
  assert.equal(await missingArt.locator('.weapon-art-placeholder').textContent(),'◇','missing art does not repeat the recovered item name');
  assert.equal(await recovered.locator('.salvage-quantity').textContent(),'×1');
  assert.match(await report.locator('#report-salvage-value').textContent(),/Reventa orientativa de accesorios: \d+ € \(no ingresados\)/);
  const settled=await wallet();
  assert.equal(settled.settled,deployed.issued);
  assert.equal(settled.equipmentUnits.accessories.optic,(deployed.equipmentUnits.accessories.optic??0)+1);
  for(const [width,height] of [[1280,900],[390,844],[730,280]]){
   await extractionPage.setViewportSize({width,height});
   await capture(extractionPage,{path:'artifacts/debrief-success-'+width+'.png'});
   assert.equal(await report.locator('#report-full-details').getAttribute('open'),null);
   assert.match(await report.locator('#report-advice').textContent(),/no volvió con toda su salud/);
   const medal=report.locator('#report-medals [data-medal="pacifist"]');
   assert.ok(await medal.isVisible(),'earned distinction is visible with details closed at '+width+'px');
   assert.equal(await medal.locator('strong').textContent(),'Sin bajas');
   assert.equal(await medal.getAttribute('data-new'),'true');
   const overview=await report.locator('.report-field-overview').evaluate(node=>{
    const [squad,objectives]=Array.from(node.children,child=>child.getBoundingClientRect());
    return {sideBySide:Math.abs(squad.top-objectives.top)<1&&objectives.left>=squad.right,stacked:objectives.top>=squad.bottom,besidePay:document.querySelector('#report-payment-metric').getBoundingClientRect().right<=squad.left};
   });
   // On a wide sheet the pay leads and the squad stands beside it, over its results.
   assert.equal(width===390?overview.stacked:width>1100?overview.stacked&&overview.besidePay:overview.sideBySide,true,'overview fits the orientation at '+width+'px');
   await recovered.scrollIntoViewIfNeeded();
   const layout=await recovered.evaluate(item=>{
    const report=item.closest('#report'),body=item.closest('.report-body');
    const card=item.getBoundingClientRect(),scroll=body.getBoundingClientRect();
    const exit=report.querySelector('#report-missions').getBoundingClientRect();
    const art=item.querySelector('figure,.salvage-unillustrated').getBoundingClientRect();
    const name=item.querySelector('strong').getBoundingClientRect(),quantity=item.querySelector('.salvage-quantity').getBoundingClientRect();
    const aligned=art.right<=name.left&&name.right<=quantity.left&&name.top<art.bottom&&quantity.top<art.bottom;
    return {aligned,readable:card.top>=scroll.top-1&&card.bottom<=scroll.bottom+1,noOverflow:report.scrollWidth<=report.clientWidth+1&&body.scrollWidth<=body.clientWidth+1,exitVisible:exit.top>=0&&exit.bottom<=innerHeight+1};
   });
   assert.deepEqual(layout,{aligned:true,readable:true,noOverflow:true,exitVisible:true},'extracted item and exit fit at '+width+'px');
   if(width===390)await capture(extractionPage,{path:'artifacts/debrief-success-salvage-390.png'});
  }
  await report.locator('#report-full-details > summary').click();
  assert.equal(await report.locator('#report-health-metric').textContent(),'190/220 HP');
  assert.match(await report.locator('#report-stats').textContent(),/Salud del equipo 190\/220 HP/);
  assert.match(await report.locator('#report-score-breakdown').textContent(),/175\/200 de salud normalizada/,'Resistencia does not inflate scoring');
  await report.locator('#report-missions').click();
  await extractionPage.locator('#mission-selection').waitFor({state:'visible'});
  assert.ok(await operations.evaluate(node=>node.open),'choosing another scenario opens the scenario list after reload');
  assert.equal(await extractionPage.evaluate(()=>document.activeElement?.id),'select-black-envelope','return focuses the current scenario in the list');
  assert.equal(await extractionPage.locator('#game').evaluate(node=>node.parentElement.inert),false,'leaving debrief restores the field wrapper');
  assert.equal((await wallet()).equipmentUnits.accessories.optic,settled.equipmentUnits.accessories.optic);
 }finally{await extractionPage.close();}
 // Competing offers: cancellation is harmless, deployment is irreversible.
 const disputedPage=await fullHudPage({viewport:{width:1280,height:900}});
 try{
  const key='tactical-shadowops:economy:v1';
  await disputedPage.addInitScript(key=>{
   if(sessionStorage.getItem('disputed-smoke-fixture'))return;
   localStorage.setItem(key,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:0,settled:0,mercenary:{reputation:100}}));
   sessionStorage.setItem('disputed-smoke-fixture','1');
  },key);
  const wallet=()=>disputedPage.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  const open=async()=>{await disputedPage.locator('#mission-selection').waitFor({state:'visible',timeout:60000});await disputedPage.locator('#hub-open-operations').click();};
  await disputedPage.goto(url,{waitUntil:'domcontentloaded'});
  await open();
  const pick=key=>disputedPage.locator('.job-folder[data-file-key="'+key+'"]').click();
  await pick('job:cipher-disputed-file');
  assert.match(await disputedPage.locator('[data-side-job="cipher-disputed-file"] .nexo-conflict-warning').textContent(),/Mantis/);
  await pick('job:mantis-disputed-file');
  assert.match(await disputedPage.locator('[data-side-job="mantis-disputed-file"] .nexo-conflict-warning').textContent(),/Cipher/);
  await disputedPage.locator('[data-nexo-accept="mantis-disputed-file"]').click();
  await waitForLaunch(disputedPage,u=>u.searchParams.get('sidejob')==='mantis-disputed-file');
  await disputedPage.locator('#mission-briefing').waitFor({state:'visible',timeout:60000});
  assert.match(await disputedPage.locator('#briefing-campaign').textContent(),/renuncias permanentemente/);
  disputedPage.once('dialog',d=>d.dismiss());
  await prepare(disputedPage);await disputedPage.locator('#deploy-squad').click();
  assert.equal((await wallet()).mercenary.commitments,undefined);
  assert.ok(await disputedPage.locator('#deploy-squad').isVisible());
  disputedPage.once('dialog',d=>d.accept());
  await prepare(disputedPage);await disputedPage.locator('#deploy-squad').click();
  await disputedPage.locator('#abort-mission').waitFor({state:'visible'});
  const committed=await wallet();
  assert.equal(committed.mercenary.commitments['disputed-file'].id,'mantis-disputed-file');
  await disputedPage.reload({waitUntil:'domcontentloaded'});
  await disputedPage.locator('#abort-mission').waitFor({state:'visible',timeout:60000});
  disputedPage.once('dialog',d=>d.accept());
  await disputedPage.locator('#abort-mission').click();
  await disputedPage.locator('#report').waitFor({state:'visible'});
  await disputedPage.locator('#report-missions').click();
  await waitForLaunch(disputedPage,u=>!u.searchParams.has('sidejob'));
  await open();
  assert.equal(await disputedPage.locator('[data-side-job="cipher-disputed-file"]').count(),0);
  await disputedPage.locator('.job-archive > summary').click();await pick('withdrawn:cipher-disputed-file');
  const withdrawn=disputedPage.locator('[data-withdrawn-job="cipher-disputed-file"]');
  assert.ok(await withdrawn.isVisible());
  assert.match(await withdrawn.textContent(),/OFERTA RETIRADA/);
  assert.equal(await withdrawn.locator('button').count(),0);
  await disputedPage.goto(url+'/?scenario=bank-v1&sidejob=cipher-disputed-file',{waitUntil:'domcontentloaded'});
  await disputedPage.locator('#mission-briefing').waitFor({state:'visible',timeout:60000});
  assert.match(await disputedPage.locator('#briefing-campaign').textContent(),/OFERTA RETIRADA/);
  await prepare(disputedPage);assert.ok(await disputedPage.locator('#deploy-squad').isHidden());
  assert.equal((await wallet()).mercenary.commitments['disputed-file'].run,committed.issued);
 }finally{await disputedPage.close();}
 // A patrol abroad: turning round costs nothing, a failed talk is written into the contract.
 const borderPage=await fullHudPage({viewport:{width:1340,height:655}});
 try{
  const key='tactical-shadowops:economy:v1';
  await borderPage.addInitScript(key=>{
   if(sessionStorage.getItem('border-smoke-fixture'))return;
   localStorage.setItem(key,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:1,settled:1,mercenary:{reputation:60}}));
   sessionStorage.setItem('border-smoke-fixture','1');
  },key);
  const wallet=()=>borderPage.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),stop=borderPage.locator('#border-stop');
  await borderPage.goto(url+'/?scenario=mall-v1&sidejob=cipher-mall-courier',{waitUntil:'domcontentloaded'});
  await borderPage.locator('#mission-briefing').waitFor({state:'visible',timeout:60000});
  await prepare(borderPage);await borderPage.locator('#deploy-squad').click();
  await stop.waitFor({state:'visible'});
  assert.ok(await stop.evaluate(n=>n.scrollHeight<=n.clientHeight&&n.getBoundingClientRect().bottom<=innerHeight),'the patrol fits on one screen');
  await stop.locator('[data-border=back]').click();
  assert.equal((await wallet()).issued,1);assert.ok(await borderPage.locator('#deploy-squad').isVisible());
  await borderPage.locator('#deploy-squad').click();await stop.locator('[data-border=talk]').click();
  await borderPage.keyboard.press('Escape');await stop.locator('[data-border=go]').click();
  await borderPage.locator('#abort-mission').waitFor({state:'visible'});
  assert.equal((await wallet()).issued,2);assert.ok((await wallet()).mercenary.active.costs.stop>0);
 }finally{await borderPage.close();}
 // The road home with a warm trail: the odds fall with every gun let go, and the choice is made once.
 const homewardPage=await fullHudPage({viewport:{width:1340,height:655}});
 try{
  const key='tactical-shadowops:economy:v1';
  await homewardPage.addInitScript(key=>{
   if(sessionStorage.getItem('homeward-smoke-fixture'))return;
   localStorage.setItem(key,JSON.stringify({version:1,starterWalletRepaired:true,balance:200,issued:4,settled:4,ownedWeapons:['kyonshang','ak47'],mercenary:{reputation:40,heat:{'Perpiñán':60},traced:[1,2,3],homeward:{run:4,city:'Perpiñán',heat:60,watch:1,serials:[1,2,3]},closed:{'rook-club-papers':{id:'rook-club-papers',run:4,success:true,paid:390}}}}));
   sessionStorage.setItem('homeward-smoke-fixture','1');
  },key);
  const wallet=()=>homewardPage.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),home=homewardPage.locator('#homeward');
  await homewardPage.goto(url,{waitUntil:'domcontentloaded'});await home.waitFor({state:'visible',timeout:60000});
  assert.ok(await home.evaluate(n=>n.scrollHeight<=n.clientHeight),'the road home fits on one screen');
  const guns=home.locator('#homeward-guns button'),odds=async()=>parseInt(await home.locator('.homeward-risk b').textContent(),10),first=await odds();
  await homewardPage.keyboard.press('Escape');assert.ok(await home.isVisible(),'the decision cannot be skipped');
  await guns.first().click();assert.equal(await guns.first().getAttribute('data-fate'),'sell');assert.ok(await odds()<first);
  for(const gun of (await guns.all()).slice(1)){await gun.click();await gun.click();}assert.equal(await odds(),0);
  await home.locator('[data-homeward=cross]').click();await home.locator('[data-homeward=done]').click();
  const after=await wallet();assert.ok(after.balance>200);assert.equal(after.mercenary.homeward,undefined);assert.equal(after.weaponInstances.items.length,0);
  await homewardPage.locator('#mission-selection').waitFor({state:'visible'});
 }finally{await homewardPage.close();}
 // Travelling: the bags, the town, its counter, its jobs, and back to a full store.
 const travelPage=await fullHudPage({viewport:{width:1340,height:655}});
 try{
  const key='tactical-shadowops:economy:v1';
  await travelPage.addInitScript(key=>{
   sessionStorage.setItem('tactical-shadowops.main-menu.v1','seen');
   if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({version:1,starterWalletRepaired:true,balance:900,issued:3,settled:3,ownedWeapons:['kyonshang','ak47','tt33'],mercenary:{reputation:40},brokerTies:{goran:{trust:2},yusuf:{trust:1}}}));
  },key);
  const wallet=()=>travelPage.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),travel=travelPage.locator('#travel');
  await travelPage.goto(url,{waitUntil:'domcontentloaded'});await travelPage.locator('#hub-travel').click({timeout:60000});await travel.waitFor();
  assert.ok(await travel.evaluate(n=>n.scrollHeight<=n.clientHeight+1&&n.getBoundingClientRect().bottom<=innerHeight),'the board fits');
  await travel.locator('[data-city=Belgrado]').click();assert.match(await travel.locator('.travel-view').textContent(),/Belgrado.*Goran/);
  // Three ways over, each with its price and its odds; a gun under the pointer shows its figures.
  const odds=await travel.locator('.travel-pass em').evaluateAll(n=>n.map(e=>parseInt(e.textContent)));assert.equal(odds.length,3);assert.ok(odds[0]>odds[1]&&odds[1]>odds[2],odds.join());
  await travel.locator('.travel-gun').first().hover();assert.match(await travel.locator('.travel-tag').textContent(),/Daño.*Calibre.*Alcance/);await travel.locator('#travel-title').hover();assert.equal(await travel.locator('.travel-tag').count(),0);
  for(const gun of await travel.locator('.travel-gun[aria-pressed=true]').evaluateAll(n=>n.map(b=>b.dataset.serial)))await travel.locator('.travel-gun[data-serial="'+gun+'"]').click();
  // A gun posted by the cheap firm; on this trip somebody opens the crate.
  await travel.locator('[data-pack=crate]').click();await travel.locator('.travel-gun',{hasText:'Tokarev'}).click();
  assert.match(await travel.locator('[data-carrier=rayo]').textContent(),/\d+ €\d+ %/);assert.equal(await travel.locator('.travel-carrier').count(),3,'two firms and the one Goran trusts you with');
  assert.ok(await travel.evaluate(n=>n.scrollHeight<=n.clientHeight+1),'the board still fits');
  await travel.locator('[data-travel-go]').click();await travelPage.waitForFunction(()=>document.body.hasAttribute('data-away'));
  await travelPage.locator('#opened-crate').getByRole('button').click();
  let there=await wallet();assert.equal(there.away.city,'Belgrado');assert.deepEqual(there.weaponInstances.items,[]);assert.match(await travelPage.locator('#whereabouts').textContent(),/BELGRADO/);assert.ok(await travelPage.locator('#hub-open-comms').isVisible(),'the radio travels with the crew');
  await travelPage.locator('#open-fixer-selection').click();await travelPage.locator('#broker-market').waitFor();assert.match(await travelPage.locator('#broker-title').textContent(),/Goran/);
  await travelPage.locator('#broker-market .broker-row',{hasText:' mm'}).first().getByRole('button',{name:/Comprar/}).click();await travelPage.keyboard.press('Escape');
  await travelPage.locator('#hub-open-operations').click();assert.deepEqual(await travelPage.locator('.job-city').evaluateAll(n=>[...new Set(n.map(e=>e.textContent))]),['Belgrado']);await travelPage.keyboard.press('Escape');
  await travelPage.reload();await travelPage.waitForFunction(()=>document.body.hasAttribute('data-away'));there=await wallet();assert.equal(there.weaponInstances.items.length,1);
  await travelPage.locator('#hub-travel').click();await travel.locator('[data-travel-go]').click();await travelPage.waitForFunction(()=>!document.body.hasAttribute('data-away'));
  const back=await wallet();assert.equal(back.away,undefined);assert.ok(back.weaponInstances.items.length>=4);assert.ok(back.balance<there.balance);
 }finally{await travelPage.close();}
 // Funded contract: paid before deployment; a different URL must not erase the active save.
 const fundedPage=await fullHudPage({viewport:{width:1280,height:900}});
 try{
  const economyKey='tactical-shadowops:economy:v1',saveKey='tactical-shadowops.mission.v1';
  await fundedPage.addInitScript(key=>{
   if(sessionStorage.getItem('funding-smoke-fixture'))return;
   localStorage.setItem(key,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:4,settled:4,mercenary:{reputation:12,clients:{Rook:{attempts:4,completed:4,recent:[]}}}}));
   sessionStorage.setItem('funding-smoke-fixture','1');
  },economyKey);
  const wallet=()=>fundedPage.evaluate(key=>JSON.parse(localStorage.getItem(key)),economyKey);
  const openContracts=async()=>{await fundedPage.locator('#mission-selection').waitFor({state:'visible',timeout:60000});await fundedPage.locator('#hub-open-operations').click();};
  await fundedPage.goto(url,{waitUntil:'domcontentloaded'});
  await openContracts();
  const pickFunded=key=>fundedPage.locator('.job-folder[data-file-key="'+key+'"]').click();
  await pickFunded('job:rook-warehouse');
  const advanceOffer=fundedPage.locator('[data-nexo-advance="rook-warehouse"]');
  const advanceReview=fundedPage.locator('[data-nexo-advance-review="rook-warehouse"]');
  await advanceOffer.click();
  assert.match(await advanceReview.textContent(),/22 € ahora.*68 € al completar.*deuda.*22 €/);
  assert.equal((await wallet()).balance,100,'review does not grant an advance');
  assert.equal((await wallet()).mercenaryFinance?.advance,undefined);
  const reviewCancel=advanceReview.locator('[data-nexo-advance-back]');
  assert.equal(await reviewCancel.evaluate(button=>button===document.activeElement),true,'cancel holds the initial review focus');
  await reviewCancel.click();assert.ok(await advanceReview.isHidden());
  await advanceOffer.click();await fundedPage.locator('.job-folder:visible:not([data-file-key="job:rook-warehouse"])').first().click();await pickFunded('job:rook-warehouse');
  assert.ok(await advanceReview.isHidden(),'switching dossiers discards the unsigned offer');
  assert.equal((await wallet()).balance,100);
  await advanceOffer.click();
  // Simulate a concurrent run change immediately before the signature.
  await fundedPage.evaluate(key=>{
   const w=JSON.parse(localStorage.getItem(key));localStorage.setItem(key,JSON.stringify({...w,issued:w.issued+1,settled:w.settled+1}));
   document.querySelector('[data-nexo-advance-sign="rook-warehouse"]').click();
  },economyKey);
  assert.match(await fundedPage.locator('.nexo-service-status').textContent(),/condiciones del anticipo han cambiado/);
  assert.equal((await wallet()).balance,100);assert.equal((await wallet()).mercenaryFinance?.advance,undefined);
  await advanceOffer.click();await advanceReview.locator('[data-nexo-advance-sign]').click();
  await waitForLaunch(fundedPage,u=>u.searchParams.get('sidejob')==='rook-warehouse');
  await fundedPage.locator('#mission-briefing').waitFor({state:'visible',timeout:60000});
  assert.equal((await wallet()).balance,122);
  assert.match(await fundedPage.locator('#briefing-campaign').textContent(),/Anticipo recibido: 22 €; pendiente al completar: 68 €/);
  await fundedPage.reload({waitUntil:'domcontentloaded'});
  await fundedPage.locator('#mission-briefing').waitFor({state:'visible',timeout:60000});
  assert.equal((await wallet()).balance,122);
  // Cancelling removes the funded dossier itself. Keep keyboard navigation
  // in the archive and off the next binding financial action.
  await fundedPage.goto(url,{waitUntil:'domcontentloaded'});
  await openContracts();
  await pickFunded('funding');
  const cancelAdvance=fundedPage.locator('[data-nexo-cancel-advance]');
  fundedPage.once('dialog',d=>d.accept());
  await cancelAdvance.press('Enter');
  assert.match(await fundedPage.locator('.nexo-service-status').textContent(),/Anticipo cancelado/);
  assert.equal(await fundedPage.locator('.job-folder[aria-pressed=true]').evaluate(e=>e===document.activeElement),true,'focus returns to the open folder after the funding dossier disappears');
  assert.equal((await wallet()).balance,100,'cancellation returns the existing advance');
  await pickFunded('job:rook-warehouse');
  await fundedPage.locator('[data-nexo-advance="rook-warehouse"]').click();
  await fundedPage.locator('[data-nexo-advance-sign="rook-warehouse"]').click();
  await waitForLaunch(fundedPage,u=>u.searchParams.get('sidejob')==='rook-warehouse');
  await fundedPage.locator('#mission-briefing').waitFor({state:'visible',timeout:60000});
  await prepare(fundedPage);await fundedPage.locator('#deploy-squad').click();
  await fundedPage.locator('#abort-mission').waitFor({state:'visible'});
  await fundedPage.waitForFunction(k=>!!localStorage.getItem(k),saveKey);
  const run=(await wallet()).issued;
  await fundedPage.goto(url,{waitUntil:'domcontentloaded'});
  await openContracts();
  assert.equal((await wallet()).mercenaryFinance.advance.run,run);
  assert.equal(await fundedPage.evaluate(k=>JSON.parse(localStorage.getItem(k)).economyRun,saveKey),run);
  assert.equal(await fundedPage.locator('[data-nexo-recover-advance]').count(),0);
  assert.equal(await fundedPage.locator('.job-folder[aria-pressed=true]').getAttribute('data-file-key'),'funding');
  assert.equal(await fundedPage.locator('[data-nexo-dossier]:visible').count(),1);
  await fundedPage.locator('[data-nexo-funded-resume="rook-warehouse"]').click();
  await fundedPage.locator('#abort-mission').waitFor({state:'visible',timeout:60000});
  fundedPage.once('dialog',d=>d.accept());
  await fundedPage.locator('#abort-mission').click();
  await fundedPage.locator('#report').waitFor({state:'visible'});
  assert.equal((await wallet()).balance,122);
  assert.equal((await wallet()).mercenaryFinance.debt,22);
  assert.equal((await wallet()).mercenaryFinance.advance,undefined);
  assert.equal((await wallet()).settled,run);
 }finally{await fundedPage.close();}
 // Paid rescue uses the canonical contract, not the ordinary dossier scenario.
 const rescuePage=await fullHudPage({viewport:{width:1280,height:900}});
 try{
  const economyKey='tactical-shadowops:economy:v1',saveKey='tactical-shadowops.mission.v1';
  await rescuePage.addInitScript(key=>{
   if(sessionStorage.getItem('rescue-smoke-fixture'))return;
   localStorage.setItem(key,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:0,settled:0,mercenary:{reputation:25}}));
   sessionStorage.setItem('rescue-smoke-fixture','1');
  },economyKey);
  await rescuePage.route('**/hideout-crew.webp',abortArtworkFixture);
  await rescuePage.route('**/hideout-bg.webp',abortArtworkFixture);
  await rescuePage.goto(url,{waitUntil:'domcontentloaded'});
  await rescuePage.locator('#mission-selection').waitFor({state:'visible',timeout:60000});
  await rescuePage.locator('#hideout-scene[data-art-variant="unavailable"]').waitFor({state:'attached'});
  assert.match(await rescuePage.locator('#hideout-art-status:visible').textContent(),/Panorama no disponible/);
  assert.ok(await rescuePage.locator('#hideout-scene').isHidden());
  assert.ok(await rescuePage.locator('#open-fixer-selection').isVisible());
  assert.ok(await rescuePage.locator('#open-stock-selection').isVisible());
  await rescuePage.locator('#hub-vega').click();
  assert.equal(await rescuePage.locator('#dossier-name').textContent(),'Vega');
  await rescuePage.getByRole('button',{name:'Cerrar ficha'}).click();
  await rescuePage.locator('#hub-open-operations').click();
  await rescuePage.locator('.job-folder[data-file-key="job:iris-warehouse-rescue"]').click();await rescuePage.locator('[data-nexo-accept="iris-warehouse-rescue"]').click();
  await waitForLaunch(rescuePage,u=>u.searchParams.get('sidejob')==='iris-warehouse-rescue');
  await rescuePage.locator('#mission-briefing').waitFor({state:'visible',timeout:60000});
  assert.match(await rescuePage.locator('#briefing-campaign').textContent(),/Un testigo incómodo/);
  await prepare(rescuePage);await rescuePage.locator('#deploy-squad').click();
  await rescuePage.locator('#abort-mission').waitFor({state:'visible'});
  assert.match(await rescuePage.locator('#mission-objective').textContent(),/LOCALIZA AL INFORMANTE/);
  await rescuePage.waitForFunction(k=>!!localStorage.getItem(k),saveKey);
  await rescuePage.reload({waitUntil:'domcontentloaded'});
  await rescuePage.locator('#abort-mission').waitFor({state:'visible',timeout:60000});
  assert.match(await rescuePage.locator('#mission-objective').textContent(),/LOCALIZA AL INFORMANTE/);
  rescuePage.once('dialog',d=>d.accept());
  await rescuePage.locator('#abort-mission').click();
  await rescuePage.locator('#report').waitFor({state:'visible'});
  const wallet=await rescuePage.evaluate(k=>JSON.parse(localStorage.getItem(k)),economyKey);
  assert.equal(wallet.balance,100);
  assert.equal(wallet.mercenary.reputation,23);
  assert.equal(wallet.settled,wallet.issued);
  await rescuePage.locator('#report-missions').click();
  await waitForLaunch(rescuePage,u=>!u.searchParams.has('sidejob')&&!u.searchParams.has('scenario'));
  await rescuePage.locator('#hub-open-comms').click();
  await rescuePage.locator('#story-dossier').waitFor({state:'visible',timeout:60000});
  assert.equal(await rescuePage.locator('#free-operations').evaluate(e=>e.open),false);
  assert.match(await rescuePage.locator('#hub-company-status').textContent(),/Reputación: 23\/100/);
 }finally{await rescuePage.close();}
 // Campaign briefing regression: replicate a final-stage logistics preview,
 // require both collapsed views to fit at normal desktop sizes, and keep each
 // primary action reachable even with expanded intelligence on short screens.
 const docksPage=await fullHudPage({viewport:{width:1280,height:720}});
 try{
  await docksPage.route('**/*.webp',abortArtworkFixture);
  await docksPage.addInitScript(()=>{
   localStorage.setItem('tactical-shadowops:campaign:black-ledger:v1',JSON.stringify({version:1,stages:[{attempts:1,completed:true,evidence:'secured'},{attempts:1,completed:true,evidence:'missed',supplies:{Vega:{rounds:28,medkits:1},Echo:{rounds:28,medkits:2}}},{}]}));
  });
  const assertDockActionReachable=async(size,desktop,id)=>{
   const layout=await docksPage.locator('#'+id).evaluate(button=>{
    const r=button.getBoundingClientRect(),scroll=document.scrollingElement,hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
    return {reachable:!button.disabled&&r.height>=44&&r.top>=0&&r.bottom<=innerHeight&&button.contains(hit),outerOverflow:scroll.scrollHeight-scroll.clientHeight};
   });
   assert.ok(layout.reachable,size+' Muelle 9 '+id+' must be fully visible and clickable');
   if(desktop)assert.ok(layout.outerOverflow<=1,size+' desktop briefing must not scroll the entire page');
   if(size.startsWith('730×280')){
    const back=await docksPage.locator('#'+(id==='briefing-prepare'?'briefing-back':'briefing-mission-return')).evaluate(button=>{
     const r=button.getBoundingClientRect(),footer=button.parentElement;
     const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
     return {height:r.height,reachable:r.top>=0&&r.bottom<=innerHeight&&button.contains(hit),footerHeight:footer.getBoundingClientRect().height};
    });
    assert.ok(back.reachable&&back.height>=44&&back.footerHeight<80,size+' both actions must fit in one visible row');
   }
  };
  for(const [width,height] of [[1280,720],[1728,830],[1280,600],[730,280]]){
   const size=width+'×'+height,desktop=width>=1181;
   await docksPage.setViewportSize({width,height});
   await docksPage.goto(url+'/?scenario=docks-v1&campaign=black-ledger&stage=2',{waitUntil:'domcontentloaded'});
   await docksPage.locator('#mission-briefing').waitFor({state:'visible',timeout:60000});
   assert.match(await docksPage.locator('#briefing-campaign').textContent(),/Etapa 3\/3/);
   assert.doesNotMatch(await docksPage.locator('#briefing-campaign').textContent(),/atención médica|Logística|botiquín/);
   await assertDockActionReachable(size,desktop,'briefing-prepare');
   if(desktop&&height>=720)await assertPreparationFits(docksPage,['briefing-map','briefing-contract-short','briefing-contract-details'],'briefing-prepare',size+' campaign mission');
   await docksPage.locator('#briefing-settings-details > summary').click();
   await assertDockActionReachable(size+' with intelligence open',desktop,'briefing-prepare');
   await docksPage.locator('#briefing-settings-details > summary').click();
   await prepare(docksPage);
   assert.ok(await docksPage.locator('#briefing-map').isHidden());
   assert.ok(await docksPage.locator('#briefing-campaign-logistics').isVisible());
   assert.match(await docksPage.locator('#briefing-step-label').textContent(),/BRIEFING.*PREPARATIVOS/);
   assert.ok(await docksPage.locator('#briefing-requisition').isVisible());
   assert.equal(await docksPage.locator('#briefing-requisition .prep-supply-item .loot-thumbnail').count(),2);
   assert.equal(await docksPage.locator('#briefing-campaign-supplies .briefing-supply-row').count(),2);
   await assertDockActionReachable(size,desktop,'deploy-squad');
   if(desktop&&height>=720)await assertPreparationFits(docksPage,['briefing-0','briefing-1','briefing-logistics','briefing-requisition'],'deploy-squad',size+' campaign equipment');
   if(width===1728){
    await docksPage.waitForFunction(()=>['open-fixer-market','open-stock-briefing'].every(id=>document.getElementById(id).dataset.prepArt==='fallback'));
    assert.ok(await docksPage.locator('#open-fixer-market .prep-prop').isVisible());
    assert.ok(await docksPage.locator('#open-stock-briefing .prep-prop').isVisible());
    await capture(docksPage,{path:'artifacts/campaign-equipment.png'});
    await returnToBriefing(docksPage);await capture(docksPage,{path:'artifacts/campaign-briefing.png'});
    // Deterministic local fixture tests the illustrated controls independently of CDN availability.
    await docksPage.route('**/market-bg.webp',route=>route.fulfill({contentType:'image/png',body:Buffer.from(png,'base64')}));
    await docksPage.route('**/hideout-crew.webp',route=>route.fulfill({contentType:'image/png',body:Buffer.from(png,'base64')}));
    await docksPage.reload({waitUntil:'domcontentloaded'});
    await docksPage.locator('#mission-briefing').waitFor({state:'visible',timeout:60000});
    await prepare(docksPage);
    await docksPage.waitForFunction(()=>['open-fixer-market','open-stock-briefing'].every(id=>document.getElementById(id).dataset.prepArt==='ready'));
    assert.ok(await docksPage.locator('#open-fixer-market .prep-scene-art').isVisible());
    assert.ok(await docksPage.locator('#open-stock-briefing .prep-scene-art').isVisible());
    await assertPreparationFits(docksPage,['briefing-0','briefing-1','briefing-logistics','briefing-requisition'],'deploy-squad','illustrated preparation fit');
    await docksPage.unroute('**/market-bg.webp');await docksPage.unroute('**/hideout-crew.webp');
    // Capture live art separately; outage coverage above remains deterministic.
    await docksPage.unroute('**/*.webp');
    await docksPage.reload({waitUntil:'domcontentloaded'});
    await docksPage.locator('#mission-briefing').waitFor({state:'visible',timeout:60000});await prepare(docksPage);
    await docksPage.waitForFunction(()=>['open-fixer-market','open-stock-briefing'].every(id=>['ready','fallback'].includes(document.getElementById(id).dataset.prepArt)),null,{timeout:10000}).catch(()=>{});
    await capture(docksPage,{path:'artifacts/campaign-equipment-live-art.png'});
    await docksPage.route('**/*.webp',route=>route.abort());
   }
  }
  await docksPage.locator('#deploy-squad').click();
  await docksPage.locator('#abort-mission').waitFor({state:'visible'});
 }finally{await docksPage.close();}
 await assertStagingAccountBrowser(browser);
  console.log('TACTICAL_BROWSER_SHARD_PASSED contracts');
 }
 assert.deepEqual(errors,[]);
 if(selectedShard==='all')console.log('Browser smoke passed: render, canvas selection, camera, pause, restart, mobile layout');
 console.log('TACTICAL_BROWSER_SMOKE_COMPLETE shard='+selectedShard+' elapsed_seconds='+Math.round((Date.now()-shardStarted)/1000));
}finally{
 console.log('Intentional WebP fixture aborts:',fixtureAbortCount);
 evidence.report();
 await browser?.close();server.kill();
}
