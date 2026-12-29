// Navigation and saved-mission identity for paid side jobs. Catalog is
// supplied by the wallet domain; no duplicate pricing or reputation here.
export const SPECIAL_TERMS=Object.freeze(['negotiated','travel']);
export function resolveSideJobSelection(params,scenario,catalog){
 if(!params.has('sidejob'))return params.has('sidejob_terms')?{requested:true,job:null}:{requested:false,job:null};
 if(params.getAll('sidejob').length!==1||params.has('campaign')||params.has('stage')||params.has('followup'))
  return {requested:true,job:null};
 const terms=params.get('sidejob_terms');
 if(params.getAll('sidejob_terms').length>1||(terms!==null&&!SPECIAL_TERMS.includes(terms)))return {requested:true,job:null};
 const job=catalog.find(c=>c.id===params.get('sidejob')&&c.scenario===scenario);
 return {requested:true,job:job??null,...(job&&terms?{terms}:{})};
}
export function sideJobLaunchUrl(href,job,terms='standard'){
 const url=new URL(href);
 for(const key of ['op','ex','sec','campaign','stage','followup','difficulty','sidejob','sidejob_terms'])url.searchParams.delete(key);
 url.searchParams.set('scenario',job.scenario);
 url.searchParams.set('sidejob',job.id);
 if(SPECIAL_TERMS.includes(terms))url.searchParams.set('sidejob_terms',terms);
 return url.href;
}
// A URL cannot relabel a saved free operation or another paid deployment.
// The run binding is stored in the canonical wallet, not inferred from URL.
export function sideJobSaveMatches(saved,selection,wallet){
 const active=wallet?.mercenary?.active;
 if(!selection.requested)return !saved.sideJobId&&!(active&&active.run===saved.economyRun);
 const job=selection.job;
 return !!job&&saved.sideJobId===job.id&&saved.scenario===job.scenario&&
  Number.isSafeInteger(saved.economyRun)&&saved.economyRun>0&&active?.id===job.id&&
  (selection.terms??'standard')===(saved.sideJobTerms??'standard')&&
  (selection.terms??'standard')===(active.terms??'standard')&&
  active.run===saved.economyRun&&wallet.issued===saved.economyRun&&wallet.settled<saved.economyRun;
}
// Report funding formerly depended on recovering the objective; explicit
// patron context must survive a defeat before that objective is reached.
export function sideJobSettlement(report,job){
 return job?{report:{...report,funding:'salvage'},context:{id:job.id,scenario:job.scenario}}:{report,context:undefined};
}
