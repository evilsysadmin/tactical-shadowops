import {sideJobOffers,sideJobQuote,clientHistory} from './mercenarySideJobs.js';
import {advanceQuote} from './mercenaryAdvances.js';
import {clientDossierCopy} from './mercenaryDossiers.js';
import {clientAllowsConcessions} from './mercenaryNarrative.js';

const replies={
 Rook:{accept:'Bien. Ya sabes lo que hay que hacer.',refuse:'No voy a pagar más a una compañía que todavía no me ha demostrado nada.',advance:'Puedo adelantar una parte. El resto, cuando vuelvas.'},
 Mantis:{accept:'Las condiciones quedan registradas.',refuse:'La oferta no es objeto de revisión.',advance:'Se autoriza un adelanto descontable de la liquidación.'},
 Iris:{accept:'Confío en que respetéis las condiciones.',refuse:'Todavía no tengo garantías suficientes para modificar el acuerdo.',advance:'Puedo facilitar parte de los fondos, a cuenta del resultado.'},
 Cipher:{accept:'De acuerdo. Necesito resultados verificables.',refuse:'Los registros aún no justifican una concesión.',advance:'Transferencia parcial disponible. Se descontará al cierre.'}
};
// Read-only, deterministic conversation. Never changes the wallet.
export function contractConversation(wallet,id,topic='brief'){
 const job=sideJobOffers(wallet).find(j=>j.id===id);
 if(!job)return null;
 const copy=clientDossierCopy(job,wallet),voice=replies[job.client],standard=sideJobQuote(wallet,id),negotiated=sideJobQuote(wallet,id,'negotiated'),advance=advanceQuote(wallet,id);
 const blocked=!!wallet?.mercenaryFinance?.advance,history=clientHistory(wallet,job.client)?.completed??0,rep=wallet?.mercenary?.reputation??0,concessions=clientAllowsConcessions(wallet,job.client);
 let message=copy.voice;
 if(topic==='conditions')message=job.brief+' '+['Pago contra entrega. Saqueo permitido.',...copy.conditions].join(' · ');
 if(topic==='price')message=blocked?'Hay un anticipo pendiente. Resuelve primero ese compromiso.':negotiated?voice.accept+' Puedo ofrecer '+negotiated.fee+' CR.':!concessions?voice.refuse+' Este canal no admite contraofertas.':voice.refuse+' Reputación '+rep+'/20; encargos completados conmigo '+history+'/3.';
 if(topic==='advance')message=advance?voice.advance+' '+advance.amount+' CR ahora, descontados de los '+advance.fee+' CR del encargo.':!concessions?voice.refuse+' No habrá anticipos.':blocked?'Ya hay un anticipo pendiente.':wallet?.mercenaryFinance?.debt?'Primero liquida la deuda pendiente.':wallet.issued!==wallet.settled?'Primero liquida la operación en curso.':voice.refuse+' Reputación '+rep+'/10; encargos completados conmigo '+history+'/2.';
 return {job,copy,message,standard:standard?.fee??null,negotiated:!blocked&&negotiated?negotiated.fee:null,advance:advance?.amount??null,blocked};
}
