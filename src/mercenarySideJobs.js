// Paid side contracts bind to the existing economy run, never a second wallet.
// Early rates are deliberately modest; free operations remain salvage-funded.
export const SIDE_JOBS=Object.freeze([
 {id:'rook-warehouse',scenario:'warehouse-v1',client:'Rook',title:'Documentación extraviada',brief:'Recupera el expediente del almacén. Pago contra entrega.',minReputation:0,pay:90},
 {id:'rook-docks',scenario:'docks-v1',client:'Rook',title:'Manifiesto de carga',brief:'Recupera el manifiesto retenido en el muelle.',minReputation:10,pay:230}
].map(Object.freeze));
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const jobFor=id=>SIDE_JOBS.find(j=>j.id===id);
export function normalizeMercenary(raw,issued,settled){
 const reputation=Math.min(100,count(raw?.reputation));
 const active=raw?.active,job=jobFor(active?.id);
 return {reputation, ...(job&&active.run===issued&&issued>settled&&reputation>=job.minReputation?{active:{id:job.id,run:issued}}:{})};
}
export function sideJobOffers(record){
 const state=normalizeMercenary(record?.mercenary,record?.issued,record?.settled);
 return SIDE_JOBS.filter(j=>state.reputation>=j.minReputation);
}
export function bindSideJob(record,request,run){
 const state=normalizeMercenary(record.mercenary,record.issued,record.settled);
 if(request===undefined)return {ok:true,state:{reputation:state.reputation}};
 const job=sideJobOffers(record).find(j=>j.id===request?.id&&j.scenario===request?.scenario);
 return job?{ok:true,state:{reputation:state.reputation,active:{id:job.id,run}}}:{ok:false};
}
export function settleSideJob(record,run,report,context){
 const state=normalizeMercenary(record.mercenary,record.issued,record.settled);
 if(!state.active)return {ok:true,state,payment:null};
 const job=jobFor(state.active.id);
 if(state.active.run!==run||context?.id!==job.id||context?.scenario!==job.scenario||
    report.funding!=='salvage'||typeof report.success!=='boolean')return {ok:false};
 const reputation=Math.max(0,Math.min(100,state.reputation+(report.success?3:-2)));
 const items=report.success?[{label:'Contrato · '+job.title,credits:job.pay}]:[];
 return {ok:true,state:{reputation},payment:{items,total:report.success?job.pay:0}};
}
