// Navigation state (scenario, side job, campaign stage, operation code…)
// travels off the address bar. Behind the ShadowOps gate it is posted as a
// form and handed back once in a short-lived cookie (Post/Redirect/Get);
// without the gate (local, CI, compose) it goes through sessionStorage. The
// URL stays clean; history.state keeps it for reloads and back/forward.
export const FORM_COOKIE='__Host-shadowops_form';
export const PENDING_KEY='tactical-shadowops.launch.pending.v1';
let lastSource='fresh';
// Where the current state came from: url, form (gate), session, reload,
// history (back/forward) or fresh.
export const launchSource=()=>lastSource;
const PENDING_TTL=60000,MAX_QUERY=2048;
const fromBase64url=value=>{
 if(!/^[A-Za-z0-9_-]*$/.test(value))return null;
 try{return new TextDecoder().decode(Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));}catch{return null;}
};
export function readFormCookie(cookieText){
 const match=(cookieText??'').split(';').map(c=>c.trim()).find(c=>c.startsWith(FORM_COOKIE+'='));
 return match?fromBase64url(match.slice(FORM_COOKIE.length+1)):null;
}
function readPending(store,now){
 try{
  const raw=store?.getItem(PENDING_KEY);if(!raw)return null;
  store.removeItem(PENDING_KEY);
  const value=JSON.parse(raw);
  return value&&typeof value.query==='string'&&Number.isFinite(value.at)&&now-value.at>=0&&now-value.at<=PENDING_TTL?value.query:null;
 }catch{return null;}
}
// Priority: an explicit URL (old links, the ShadowOps hub) beats a one-shot
// handoff, which beats the state remembered for this history entry. That
// memory only applies to a reload or back/forward: a new visit to the bare
// URL starts clean, as it did with query strings.
const navigationType=()=>{try{return globalThis.performance?.getEntriesByType?.('navigation')?.[0]?.type??'navigate';}catch{return 'navigate';}};
export function takeLaunchParams({loc=globalThis.location,hist=globalThis.history,doc=globalThis.document,store=globalThis.sessionStorage,now=Date.now(),type=navigationType()}={}){
 const fromUrl=loc?.search?.length>1?loc.search.slice(1):null;
 const fromCookie=readFormCookie(doc?.cookie);
 if(fromCookie!==null&&doc)doc.cookie=FORM_COOKIE+'=; Path=/; Secure; SameSite=Strict; Max-Age=0';
 const fromPending=readPending(store,now);
 const remembered=(type==='reload'||type==='back_forward')&&typeof hist?.state?.launch==='string'?hist.state.launch:null;
 const chosen=(fromUrl??fromCookie??fromPending??remembered??'').slice(0,MAX_QUERY);
 lastSource=fromUrl!==null?'url':fromCookie!==null?'form':fromPending!==null?'session':remembered!==null?(type==='reload'?'reload':'history'):'fresh';
 const params=new URLSearchParams(chosen);
 try{hist?.replaceState({...(hist.state&&typeof hist.state==='object'?hist.state:{}),launch:params.toString()},'',loc.pathname+(loc.hash??''));}catch{}
 if(doc?.documentElement)doc.documentElement.dataset.launch=params.toString();
 return params;
}
// Move to the same page with new navigation state, without a query string.
export async function navigateWithParams(params,{loc=globalThis.location,store=globalThis.sessionStorage,request=globalThis.fetch,now=Date.now()}={}){
 const query=new URLSearchParams(params).toString(),path=loc.pathname;
 // Always leave the local copy too: a gate that answers 303 without its
 // cookie (signed out mid-way) must not lose the player's choice.
 try{store?.setItem(PENDING_KEY,JSON.stringify({at:now,query}));}catch{}
 let handed=false;
 try{
  const response=await request(path,{method:'POST',credentials:'same-origin',cache:'no-store',redirect:'manual',
   headers:{'Content-Type':'application/x-www-form-urlencoded'},body:query,signal:AbortSignal.timeout(5000)});
  handed=response?.type==='opaqueredirect'||response?.status===303;
 }catch{}
 loc.assign(path);
 return handed?'form':'session';
}
// The current page's state as a URL (for the existing query-building code)
// and a quiet in-place update (operation code edits) without touching the bar.
export function launchUrl(params,loc=globalThis.location){const url=new URL(loc.pathname,loc.href);url.search=new URLSearchParams(params).toString();return url;}
export function rememberLaunch(params,{hist=globalThis.history,doc=globalThis.document}={}){
 const query=new URLSearchParams(params).toString();
 try{hist?.replaceState({...(hist.state&&typeof hist.state==='object'?hist.state:{}),launch:query},'');}catch{}
 if(doc?.documentElement)doc.documentElement.dataset.launch=query;
}
export const goToUrl=url=>navigateWithParams(new URL(url).searchParams);
