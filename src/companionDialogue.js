import {serviceIdentity} from './operativeIdentity.js';
import {operativeCallsign} from './campaignIdentity.js';
import {operativeCareer} from './career.js';

// Authored voices belong to service identities, not the tactical seat.
// Every line describes only the category of evidence selected below.
const VOICES=Object.freeze({
 'Vega':Object.freeze({extraction:p=>'Me sacaste de allí, '+p+'. No lo olvido.',revive:p=>p+', aquella reanimación cuenta. Gracias.',veteran:p=>'Otra operación juntos, '+p+'. Volvemos los dos.'}),
 'Echo':Object.freeze({extraction:p=>p+', recibida la extracción. Y la deuda.',revive:p=>p+', gracias por devolverme a la frecuencia.',veteran:p=>'Canal conocido, '+p+'. Ya sabemos cómo trabaja el otro.'}),
 'merc-marea':Object.freeze({extraction:p=>'Gracias por sacarme de allí, '+p+'. Hoy me toca cuidar de ti.',revive:p=>p+', te debo un botiquín. Procuraré no hacerte gastar otro.',veteran:p=>'Ya hemos vuelto juntos varias veces, '+p+'. Vamos a por otra.'}),
 'merc-lince':Object.freeze({extraction:p=>'Buena salida, '+p+'. Esta vez intentaré encontrarla por mi cuenta.',revive:p=>p+', gracias por levantarme. Prefiero observar desde arriba.',veteran:p=>'Ya conozco tu forma de trabajar, '+p+'. Eso ahorra palabras.'}),
 'merc-bruma':Object.freeze({extraction:p=>'Extracción confirmada gracias a ti, '+p+'. Eso sí que es una buena conexión.',revive:p=>p+', me devolviste la señal. Gracias.',veteran:p=>'Varias salidas juntos, '+p+'. Contigo la comunicación funciona.'}),
 'merc-sable':Object.freeze({extraction:p=>p+', tu extracción fue decisiva. Queda anotado.',revive:p=>p+', agradezco aquella reanimación. Sin más.',veteran:p=>'Procedimientos conocidos, '+p+'. Mantengamos el nivel.'}),
 'merc-brick':Object.freeze({extraction:p=>'Me cargaste hasta la salida, '+p+'. La próxima vez cuento contigo y tú conmigo.',revive:p=>p+', me pusiste de nuevo en pie. Te lo agradezco.',veteran:p=>'Ya hemos salido de varias, '+p+'. Al trabajo.'}),
 'merc-lumen':Object.freeze({extraction:p=>p+', gracias por evitarme una estancia permanente en el suelo.',revive:p=>p+', gracias por retrasar mi inscripción en el registro de bajas.',veteran:p=>'Varias operaciones juntos, '+p+'. Sigamos siendo malos clientes de la morgue.'})
});
const GENERIC=Object.freeze({extraction:p=>'Gracias por sacarme de allí, '+p+'.',revive:p=>p+', gracias por reanimarme.',veteran:p=>'Ya hemos vuelto juntos varias veces, '+p+'.'});
function voiceLine(id,event,partner){
 const voice=Object.hasOwn(VOICES,id)?VOICES[id]:GENERIC;
 return voice[event](partner);
}

// One optional, stable briefing line. Only the currently selected pair;
// no random chatter, fictional incidents, combat bonuses or timers.
export function companionBriefingRemark(agents,career){
 if(!Array.isArray(agents)||agents.length!==2)return null;
 const ids=agents.map(serviceIdentity);
 if(ids.some(id=>!id)||ids[0]===ids[1])return null;
 const records=agents.map((a,i)=>operativeCareer(career,a).companions?.find(row=>row.serviceId===ids[1-i]));
 const candidates=[];
 for(let i=0;i<2;i++){
  const row=records[i],other=records[1-i];
  if(!row||!other)continue;
  const partner=operativeCallsign(agents[1-i]),speaker=operativeCallsign(agents[i]);
  // Require corroboration from both service records. No invented rescue
  // if only a stale or partially imported career row claims it.
  if(row.carriedBy>0&&other.carriedOut>0)candidates.push({priority:3,speakerId:ids[i],speaker,text:voiceLine(ids[i],'extraction',partner)});
  else if(row.revivedBy>0&&other.revived>0)candidates.push({priority:2,speakerId:ids[i],speaker,text:voiceLine(ids[i],'revive',partner)});
  else if(Math.min(row.operations,other.operations)>=5&&Math.min(row.successes,other.successes)>=3)candidates.push({priority:1,speakerId:ids[i],speaker,text:voiceLine(ids[i],'veteran',partner)});
 }
 // Stable under seat changes: select by evidence, then service ID.
 candidates.sort((a,b)=>b.priority-a.priority||a.speakerId.localeCompare(b.speakerId));
 return candidates[0]??null;
}
