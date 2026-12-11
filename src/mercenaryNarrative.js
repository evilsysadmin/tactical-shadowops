// Optional secondary intelligence in the authored Helix lab is the evidence
// source. The dossier is a copy; the original contract's fee is not reopened.
export const HELIX_CHAIN='mantis-helix';
export const HELIX_CHOICES=Object.freeze([
 {id:'deliver',label:'Entregar la copia a Mantis',detail:'Cumplir el acuerdo y mantener abierto el canal de Mantis.'},
 {id:'negotiate',label:'Retener la copia',detail:'Pedir nuevas condiciones antes de compartir la inteligencia adicional.'},
 {id:'cipher',label:'Contactar con Cipher',detail:'Buscar una segunda versión de los hechos fuera del canal de Mantis.'}
].map(Object.freeze));
export const HELIX_FOLLOWUPS=Object.freeze([
 {id:'helix-mantis-delivery',branch:'deliver',scenario:'hotel-v1',client:'Mantis',title:'Cierre discreto',brief:'Recupera el recibo de custodia de la suite del Hotel Meridian y extrae a la escuadra. Mantis quiere borrar el rastro administrativo.',minReputation:0,pay:350},
 {id:'helix-mantis-leverage',branch:'negotiate',scenario:'bank-v1',client:'Mantis',title:'Garantías por escrito',brief:'Recupera el expediente de la cámara y la inteligencia del Archivo. Sin ambas pruebas no hay pago.',minReputation:0,pay:420,requiresIntel:true},
 {id:'helix-cipher-trace',branch:'cipher',scenario:'docks-v1',client:'Cipher',title:'La otra versión',brief:'Recupera el manifiesto de Capitanía y los registros de Radio. Cipher exige ambas pruebas para verificar la transferencia.',minReputation:0,pay:400,requiresIntel:true}
].map(Object.freeze));
export function helixFollowupAvailable(story,job){
 return !job.branch||story?.helix?.choice===job.branch&&!story.helix.completedRun;
}
export function normalizeMercenaryStory(raw,settled){
 const helix=raw?.helix;
 if(!Number.isSafeInteger(helix?.run)||helix.run<1||helix.run>settled)return {};
 const choice=HELIX_CHOICES.some(c=>c.id===helix.choice)?helix.choice:null;
 const completed=choice&&Number.isSafeInteger(helix.completedRun)&&helix.completedRun>helix.run&&helix.completedRun<=settled;
 return {helix:{run:helix.run,...(choice?{choice}:{}),...(completed?{completedRun:helix.completedRun}:{})}};
}
export function discoverMercenaryStory(state,job,run,report){
 const story=state.story??{};
 if(job.branch&&helixFollowupAvailable(story,job)&&report.success===true&&run>story.helix.run)
  return {...story,helix:{...story.helix,completedRun:run}};
 if(story.helix||job.id!==HELIX_CHAIN||job.scenario!=='lab-v1'||
    report.success!==true||report.intelSecured!==true)return story;
 return {...story,helix:{run}};
}
export function helixDossier(record){
 const helix=normalizeMercenaryStory(record?.mercenary?.story,record?.settled).helix;
 if(!helix)return null;
 return {run:helix.run,choice:helix.choice??null,completedRun:helix.completedRun??null,title:'El expediente Helix',
  message:'La copia de inteligencia recuperada en Biolab documenta una transferencia no autorizada. No encaja con la recuperación rutinaria descrita por Mantis.',
  choices:helix.choice?[]:HELIX_CHOICES};
}
// The consequences are authored responses to an actual completed branch,
// not guesses based on global reputation or unsuccessful squad operations.
export function helixClientRelationship(record,client){
 const helix=normalizeMercenaryStory(record?.mercenary?.story,record?.settled).helix;
 if(!helix||!['Mantis','Cipher'].includes(client))return null;
 if(!helix.completedRun)return client==='Mantis'?{status:'unresolved',conduct:'Briefing contradicho por la copia extraída de Biolab.',concessions:true}:null;
 if(client==='Mantis'){
  if(helix.choice==='cipher')return {status:'restricted',conduct:'Briefing contradicho por la copia extraída de Biolab.',concessions:false,message:'Cipher me ha comunicado que dispone de los registros. Seguiremos haciendo negocios, pero no habrá anticipos ni contraofertas. Pago contra entrega.'};
  if(helix.choice==='deliver')return {status:'cooperative',conduct:'Briefing contradicho por la copia extraída de Biolab.',concessions:true,message:'El recibo de custodia ha llegado. El expediente está cerrado. Podemos seguir trabajando.'};
  return {status:'cautious',conduct:'Briefing contradicho por la copia extraída de Biolab.',concessions:true,message:'He recibido las garantías del banco. De ahora en adelante, todo por escrito.'};
 }
 if(helix.choice==='cipher')return {status:'established',conduct:'La continuación de Muelle 9 quedó completada.',concessions:true,message:'Registros verificados. He informado a Mantis de que existe una segunda copia. Ya no puede fingir que no sabe nada.'};
 return null;
}
export function clientAllowsConcessions(record,client){
 return helixClientRelationship(record,client)?.concessions!==false;
}
export function chooseHelix(record,expectedRun,choice){
 const story=normalizeMercenaryStory(record?.mercenary?.story,record?.settled);
 if(!story.helix||story.helix.choice||story.helix.run!==expectedRun||
    !HELIX_CHOICES.some(c=>c.id===choice))return null;
 return {...record,mercenary:{...record.mercenary,story:{...story,helix:{...story.helix,choice}}}};
}
