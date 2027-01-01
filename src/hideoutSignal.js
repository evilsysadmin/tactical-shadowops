// Project only actionable canonical story signals, never unread counts.
export function hideoutCommsState(signal){
 if(signal?.status==='DECISIÓN PENDIENTE')return {state:'decision',label:'Comunicaciones · Decisión pendiente'};
 if(signal?.status==='CONTINUACIÓN PENDIENTE')return {state:'followup',label:'Comunicaciones · Continuación pendiente'};
 return {state:'quiet',label:''};
}
