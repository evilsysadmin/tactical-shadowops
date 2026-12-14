// Project only actionable canonical story signals, never unread counts.
export function hideoutCommsState(signal){
 if(signal?.status==='DECISIÓN PENDIENTE')return {state:'decision',label:'Black Ledger · Decisión pendiente'};
 if(signal?.status==='CONTINUACIÓN PENDIENTE')return {state:'followup',label:'Black Ledger · Continuación pendiente'};
 return {state:'quiet',label:''};
}
