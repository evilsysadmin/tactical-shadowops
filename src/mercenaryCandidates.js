// Canonical authored candidate catalog. Identity is independent of squad slot.
export const recruitmentContacts=Object.freeze([
 Object.freeze({id:'marea',alias:'Marea',trade:'Sanitaria de campo',history:'Montó una enfermería en el sótano de un hotel sitiado. Cuando llegaron los camiones, se negó a salir hasta que subió el último herido.',terms:'Antes de aceptar pregunta quién se queda atrás si la extracción sale mal.'}),
 Object.freeze({id:'lince',alias:'Lince',trade:'Explorador',history:'Se crió reparando balizas en la frontera. Había dejado el oficio hasta que empezó a reconocer su propio trabajo en las rutas de contrabando.',terms:'Quiere ver el plano antes de hablar del dinero.'}),
 Object.freeze({id:'bruma',alias:'Bruma',trade:'Técnica de comunicaciones',history:'Mantuvo un repetidor clandestino con baterías de taxi. Ahora acepta encargos para pagar el taller a la gente que la escondió.',terms:'No acepta contratos que dejen a un barrio entero sin comunicaciones.'}),
 Object.freeze({id:'hire-sable',alias:'Sable',name:'Mara Voss',trade:'Comunicaciones',history:'Antigua especialista en comunicaciones de una expedición privada. Abandonó su empresa tras una disputa por el rescate de su equipo.',terms:'Exige un canal de comunicaciones fiable antes del despliegue.'}),
 Object.freeze({id:'hire-brick',alias:'Brick',name:'Dario Kovac',trade:'Protección de equipo',history:'Trabajó durante años en escoltas comerciales. Desconfía de los clientes que cambian las condiciones a mitad de camino.',terms:'Prefiere condiciones de servicio claras.'}),
 Object.freeze({id:'hire-lumen',alias:'Lumen',name:'Inés Salvat',trade:'Asistencia médica',history:'Procede de un equipo de asistencia de emergencia. Se incorporó al sector privado para financiar su propia clínica.',terms:'Pregunta por los recursos médicos disponibles.'})
]);

export function mercenaryCandidate(id){
 return recruitmentContacts.find(row=>row.id===id)??null;
}
export function candidateDirectory(roster){
 if(!roster||!Array.isArray(roster.fallen))return [];
 const living=roster.version===2?roster.members:roster.active;
 if(!Array.isArray(living))return [];
 const known=new Set([...living,...roster.fallen].map(row=>row.serviceId));
 return recruitmentContacts.filter(candidate=>!known.has(candidate.id));
}
