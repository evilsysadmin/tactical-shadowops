import {campaignFollowup,campaignEvidenceSummary} from './campaign.js';
import {isBrute} from './companyFame.js';
// The closing of Black Ledger is a projection of what was actually recovered
// and how the squad behaved along the way. It grants no new objective, reward
// or relationship that the completed operations did not already earn.
const NAMES=Object.freeze({cipher:'Cipher',iris:'Iris'});
const RECIPIENT_CLOSE=Object.freeze({
 cipher:'Cipher sella el expediente en los archivos reservados: la investigación queda fuera del alcance de quien la financió.',
 iris:'Iris remite el expediente por el canal diplomático: la investigación se convierte en presión internacional sobre quien la financió.'
});
export function campaignTrustRecipient(campaign){
 const route=campaignFollowup(campaign);
 return route?.completed?route.recipient:null;
}
// Evidence quality reads only completed stages; legacy gaps stay unknown.
function evidenceClose(evidence){
 if(evidence.unknown)return 'Parte del historial de pruebas no consta: el alcance real de la investigación queda incierto.';
 if(evidence.missed)return 'Las lagunas en las pruebas originales dejan al financiador parcialmente en la sombra.';
 if(evidence.available)return 'Con la cadena de custodia íntegra, el financiador de Black Ledger queda identificado.';
 return 'El expediente principal está cerrado, aunque sin pruebas secundarias que lo respalden.';
}
export function campaignAftermath(campaign,wallet){
 const recipient=campaignTrustRecipient(campaign);
 if(!recipient)return null;
 const evidence=campaignEvidenceSummary(campaign),brute=isBrute(wallet?.mercenary?.conduct);
 const conduct=brute?'El nombre de la compañía quedó marcado por la violencia del camino.':'La escuadra cerró la investigación sin dejar un rastro de sangre.';
 return {recipient,name:NAMES[recipient],brute,evidence,
  title:'Desenlace · Black Ledger',
  closing:RECIPIENT_CLOSE[recipient]+' '+evidenceClose(evidence)+' '+conduct,
  trustLabel:'Contacto de confianza: '+NAMES[recipient]};
}
