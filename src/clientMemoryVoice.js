import {looseEndWord} from './looseEnds.js';
import {clientHistory,closedSideJobFiles} from './mercenarySideJobs.js';
// Authored patron voices. The selected line reflects only validated outcomes
// with that patron, not global reputation, other clients or assumed motives.
const voices=Object.freeze({
 Rook:{first:'El trabajo se cobra cuando está hecho. Lo que saquéis de allí es cosa vuestra.',good:'La última entrega llegó. Eso facilita mucho esta conversación.',trusted:'Ya sé que puedo contar con vosotros. Veamos cuánto nos cuesta este pequeño problema.',bad:'La última entrega quedó sin cumplir. Esta vez necesito resultados, no explicaciones.',strained:'Demasiados encargos sin resolver. No confundáis una nueva oferta con un cheque en blanco.'},
 Mantis:{first:'El objetivo está especificado. Las preguntas que no figuran en el contrato no se remuneran.',good:'El último expediente se cerró conforme a las condiciones. Procedamos.',trusted:'Vuestro historial de entregas justifica mantener este canal operativo.',bad:'El último contrato no se cumplió. No necesito un informe de excusas.',strained:'El historial de incumplimientos es difícil de defender ante quienes autorizan los pagos.'},
 Iris:{first:'Leed las condiciones con cuidado. El resultado importa tanto como la forma de conseguirlo.',good:'Cumplisteis las condiciones del último encargo. Lo tendré presente.',trusted:'Habéis demostrado que sabéis respetar condiciones delicadas. Tengo otro asunto.',bad:'El último encargo quedó incumplido. Leed bien las condiciones de este.',strained:'Hay demasiados incumplimientos en nuestro historial. Necesito que este asunto se resuelva correctamente.'},
 Ferran:{first:'No hace falta que nos conozcamos. Yo os digo qué, vosotros no me decís cómo.',good:'Salió bien. Hay gente que hoy ha dormido por vosotros. Tengo otra cosa.',trusted:'Llevo muchos años haciendo las cosas como se deben hacer. Con vosotros acabo antes.',bad:'Os pedí una cosa. Una.',strained:'No sé por qué sigo llamando.'},
 Cipher:{first:'Necesito pruebas, no suposiciones. Traed exactamente lo que figura en el encargo.',good:'La última entrega cumplió el contrato. Podemos seguir trabajando.',trusted:'Las entregas verificadas pesan más que cualquier promesa. Tengo otro expediente.',bad:'El último contrato no se cumplió. No voy a dar por hecho que esta vez será diferente.',strained:'El historial contiene más fallos que entregas válidas. Necesito evidencia, no confianza.'}
});
export function clientMemoryVoice(wallet,client){
 if(!Object.hasOwn(voices,client))return null;
 const voice=voices[client],history=clientHistory(wallet,client);
 const last=closedSideJobFiles(wallet).find(file=>file.client===client);
 let tone='first';
 if(history?.failed>=2&&history.failed>history.completed)tone='strained';
 else if(last?.success===false)tone='bad';
 else if(history?.completed>=2&&history.completed>history.failed)tone='trusted';
 else if(last?.success===true)tone='good';
 // Aggregate-only legacy records can establish broad trust, not a last incident.
 return {tone,message:looseEndWord(wallet,client,last?.id)??voice[tone],last:last?{id:last.id,title:last.title,success:last.success}:null};
}
