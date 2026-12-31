// Recruitment uses fictional squad credits. Personnel identities never use slots.
export const recruitmentContacts=Object.freeze([
 Object.freeze({id:'marea',fee:70,alias:'Marea',trade:'Sanitaria de campo',history:'Montó una enfermería en el sótano de un hotel sitiado. Cuando llegaron los camiones, se negó a salir hasta que subió el último herido.',terms:'Antes de aceptar pregunta quién se queda atrás si la extracción sale mal.'}),
 Object.freeze({id:'lince',fee:55,alias:'Lince',trade:'Explorador',history:'Se crió reparando balizas en la frontera. Había dejado el oficio hasta que empezó a reconocer su propio trabajo en las rutas de contrabando.',terms:'Quiere ver el plano antes de hablar del dinero.'}),
 Object.freeze({id:'bruma',fee:65,alias:'Bruma',trade:'Técnica de comunicaciones',history:'Mantuvo un repetidor clandestino con baterías de taxi. Ahora acepta encargos para pagar el taller a la gente que la escondió.',terms:'No acepta contratos que dejen a un barrio entero sin comunicaciones.'}),
 Object.freeze({id:'sable',fee:65,alias:'Sable',name:'Mara Voss',trade:'Comunicaciones',history:'Antigua especialista en comunicaciones de una expedición privada. Abandonó su empresa tras una disputa por el rescate de su equipo.',terms:'Exige un canal de comunicaciones fiable antes del despliegue.'}),
 Object.freeze({id:'brick',fee:60,alias:'Brick',name:'Dario Kovac',trade:'Protección de equipo',history:'Trabajó durante años en escoltas comerciales. Desconfía de los clientes que cambian las condiciones a mitad de camino.',terms:'Prefiere condiciones de servicio claras.'}),
 Object.freeze({id:'lumen',fee:70,alias:'Lumen',name:'Inés Salvat',trade:'Asistencia médica',history:'Procede de un equipo de asistencia de emergencia. Se incorporó al sector privado para financiar su propia clínica.',terms:'Pregunta por los recursos médicos disponibles.'})
]);
const byId=new Map(recruitmentContacts.map(contact=>[contact.id,contact]));
const serviceFor=id=>'merc-'+id;
export function normalizeRecruitment(value,issued){
 if(value?.version!==1||!Array.isArray(value.hired)||value.hired.length>byId.size)return null;
 const seen=new Set(),hired=[];
 for(const hire of value.hired){
  if(!byId.has(hire?.id)||seen.has(hire.id)||hire.serviceId!==serviceFor(hire.id)||
   !Number.isSafeInteger(hire.signedAfterRun)||hire.signedAfterRun<0||hire.signedAfterRun>issued)return null;
  seen.add(hire.id);hired.push({id:hire.id,serviceId:hire.serviceId,signedAfterRun:hire.signedAfterRun});
 }
 return {version:1,hired};
}
export function recruitmentQuote(wallet,id,{temporary=false}={}){
 const profile=byId.get(id);
 if(!profile)return {ok:false,reason:'unknown-contact'};
 const ledger=Object.hasOwn(wallet,'recruitment')?normalizeRecruitment(wallet.recruitment,wallet.issued):{version:1,hired:[]};
 if(!ledger)return {ok:false,reason:'invalid-roster'};
 if(ledger.hired.some(row=>row.id===id))return {ok:false,reason:'already-hired'};
 if(wallet.issued!==wallet.settled)return {ok:false,reason:'deployed'};
 const cost=temporary?Math.ceil(profile.fee*.5):profile.fee;
 if(wallet.balance<cost)return {ok:false,reason:'funds',cost};
 return {ok:true,id,serviceId:serviceFor(id),cost,issued:wallet.issued};
}
