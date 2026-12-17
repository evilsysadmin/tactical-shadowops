import {operativeCareer} from './career.js';
import {serviceIdentity} from './operativeIdentity.js';

// Describe reciprocal records, not an invented morale/affinity score.
// Legacy saves and incomplete writes may lack corroborating evidence.
export function companyPairSummary(selectedIds,career){
 if(!Array.isArray(selectedIds)||selectedIds.length!==2)return null;
 const ids=selectedIds.map(serviceIdentity);
 if(ids.some((id,i)=>!id||id!==selectedIds[i])||ids[0]===ids[1])return null;
 const rows=ids.map((id,i)=>operativeCareer(career,id).companions?.find(row=>row.serviceId===ids[1-i]));
 if(rows.every(row=>!row))return {status:'unrecorded'};
 const [a,b]=rows;
 if(!a||!b||a.operations!==b.operations||a.successes!==b.successes)return {status:'incomplete'};
 const revives=Math.min(a.revived,b.revivedBy)+Math.min(b.revived,a.revivedBy);
 const rescues=Math.min(a.carriedOut,b.carriedBy)+Math.min(b.carriedOut,a.carriedBy);
 return {status:'recorded',operations:a.operations,successes:a.successes,revives,rescues,
  familiarity:a.operations>=10?'Pareja veterana':a.operations>=3?'Compañeros habituales':'Primeras operaciones juntos'};
}
export function companyPairLabel(summary){
 if(!summary)return '';
 if(summary.status==='unrecorded')return 'Sin historial compartido registrado.';
 if(summary.status!=='recorded')return 'Historial compartido incompleto; sin valoración.';
 const facts=[summary.familiarity,summary.operations+' operaciones compartidas ('+summary.successes+' completadas)'];
 if(summary.revives)facts.push('Reanimaciones mutuas: '+summary.revives);
 if(summary.rescues)facts.push('Extracciones de compañero: '+summary.rescues);
 return facts.join(' · ');
}
