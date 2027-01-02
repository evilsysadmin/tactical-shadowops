// What a contract site has lying around besides what the client wants. The
// client's papers are only papers: a good piece in the same drawer is a stroke
// of luck, and the other papers are worth money to whoever ordered the job.
// The same night always deals the same, so trying again changes nothing.
export const LUCK=7,KNOWN=10,EXTRA_PAPERS=.25;
const LUCKY=Object.freeze(['extended-mag','optic']);
function dice(text){let n=2166136261;for(const ch of text)n=Math.imul(n^ch.charCodeAt(0),16777619);n=Math.imul(n^(n>>>15),0x5bd1e995);return (n^(n>>>13))>>>0;}
export function contractCache(job,run=1,reputation=0){
 if(!job)return null;const n=dice(job.id+'|'+run);
 return {find:!job.odd&&reputation>=KNOWN&&n%LUCK===0?LUCKY[(n>>>8)%LUCKY.length]:null};
}
export function extraPapersItem(job,report,fee){
 if(job?.requiresIntel||report?.intelSecured!==true||!(fee>0))return null;
 return {label:'Los otros papeles',credits:Math.max(5,Math.round(fee*EXTRA_PAPERS/5)*5)};
}
