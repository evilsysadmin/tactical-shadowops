// A suspended document never grants access based on an expired or absent lease.
export function sessionLocked(doc=globalThis.document,now=()=>Date.now()){
 const state=doc?.documentElement?.dataset;
 if(!state)return false;
 const expiry=Number(state.sessionExpiresAt);
 return state.sessionCheck==='suspended'||state.sessionCheck==='blocked'||
  (Number.isFinite(expiry)&&expiry*1000<=now());
}
export function suspendedRetryDelay(failures){
 return Math.min(30000,1000*2**Math.min(Math.max(0,failures-1),5));
}
export function mayResumeSession(previous,next,now){
 return !!previous&&!!next&&previous.subject===next.subject&&next.expiresAt>now;
}

// Local builds have no managed session. Protected boot installs its existing
// single-flight verifier before loading game code; no new token client here.
let verifyNavigation=async()=>true;
export function configureSessionNavigation(verify){
 if(typeof verify!=='function')throw Error('Session verifier required');
 verifyNavigation=verify;
}
export async function verifySessionNavigation(){
 return Boolean(await verifyNavigation())&&!sessionLocked();
}
