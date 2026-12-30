import {finishItem,isGhostly,normalizeTouch,priced,recordTouch} from './companyRate.js';
import {borderStop,stopCost} from './borderStop.js';
import {heatIn,normalizeHeat,normalizeHomeward,normalizeChecked,normalizeTraced,settleHeat} from './heat.js';
import {changerName,foreignMoney,inTheirMoney} from './currency.js';
import {expenseItems,jobExpenses,normalizeExpenses,jobRoute} from './jobExpenses.js';
import {contractFulfilled} from './mercenaryContractRequirements.js';
import {isBrute,normalizeConduct,recordConduct,redemptionDue} from './companyFame.js';
import {normalizeMercenaryStory,discoverMercenaryStory,HELIX_FOLLOWUPS,helixFollowupAvailable,clientAllowsConcessions} from './mercenaryNarrative.js';
// Paid side contracts bind to the existing economy run, never a second wallet.
// Early rates are deliberately modest; free operations remain salvage-funded.
// tier:'street' jobs are underworld work against poorly equipped rivals.
// odd: small change around the corner. There is always one, it never runs out,
// and it says nothing about anybody.
export const SIDE_JOBS=Object.freeze([
 {id:'odd-papers',scenario:'warehouse-v1',client:'Rook',title:'Los papeles de mi primo',brief:'Unos chavales se han quedado una carpeta de mi primo. Son tres y no saben ni atarse los zapatos. Traédmela.',minReputation:0,pay:60,odd:true,crew:'odd'},
 {id:'odd-docks',scenario:'docks-v1',client:'Rook',title:'Género mojado',brief:'Se me ha quedado un albarán en el muelle y hay unos listos cobrando por entrar. No da para más de lo que pago.',minReputation:0,pay:75,odd:true,crew:'odd'},
 {id:'odd-locker',scenario:'warehouse-v1',client:'Rook',title:'Trastero ajeno',brief:'Un trastero, una carpeta y cuatro críos bebiendo cerveza. Lo que llevéis en los bolsillos al salir no lo he visto.',minReputation:0,pay:55,odd:true,crew:'odd'},
 {id:'odd-stall',scenario:'docks-v1',client:'Rook',title:'Favor a un amigo',brief:'Le deben dinero a un amigo y los recibos están en el muelle. Poca cosa. Poco dinero también.',minReputation:0,pay:70,odd:true,crew:'odd'},
 {id:'rook-warehouse',scenario:'warehouse-v1',client:'Rook',title:'Documentación extraviada',brief:'Recupera el expediente del almacén. Pago contra entrega.',minReputation:0,pay:90,tier:'street',crew:'debut'},
 {id:'rook-docks',scenario:'docks-v1',client:'Rook',title:'Manifiesto de carga',brief:'Recupera el manifiesto retenido en el muelle.',minReputation:10,pay:230,tier:'street'},
 {id:'mantis-helix',scenario:'lab-v1',client:'Mantis',title:'Registro de acceso',brief:'Recupera el expediente de Helix. No hace falta que preguntéis de quién es.',minReputation:15,pay:550},
 {id:'iris-consulate',scenario:'consulate-v1',client:'Iris',title:'Valija sin ruido',brief:'Recupera el expediente del despacho del Consulado sin disparos ni contacto hostil confirmado. Una extracción comprometida no satisface el encargo.',minReputation:25,pay:780,requiresClean:true},
 {id:'cipher-bank-intel',scenario:'bank-v1',client:'Cipher',title:'Rastro contable',brief:'Recupera el expediente de la cámara y la inteligencia del Archivo. Necesito contrastar ambos registros.',minReputation:30,pay:740,requiresIntel:true},
 {id:'rook-docks-blackout',scenario:'docks-v1',client:'Rook',title:'Turno a oscuras',brief:'Recupera el expediente de Capitanía y mantén el apagón del taller hasta extraer. Los vigilantes pueden restablecer la iluminación; si lo hacen, el contrato queda incumplido.',minReputation:35,pay:370,requiresBreaker:Object.freeze({id:'breaker-workshop',label:'Taller'})},
 {id:'cipher-hotel-recon',scenario:'hotel-v1',client:'Cipher',title:'Plano de vigilancia',brief:'Recupera el expediente de la suite y descarga los datos del ordenador de Seguridad. Necesito conocer las patrullas del hotel. Evita disparos y contacto hostil confirmado.',minReputation:35,pay:1120,requiresClean:true,requiresComputer:Object.freeze({id:'computer-security',label:'Seguridad'})},
 {id:'iris-warehouse-rescue',scenario:'warehouse-v1',client:'Iris',title:'Un testigo incómodo',brief:'Un informante está retenido en el Archivo del almacén. Localízalo, libera al civil y extrae a los tres con vida. No hay expediente que recuperar; el saqueo sigue permitido.',minReputation:20,pay:620,rescue:Object.freeze({id:'warehouse-witness',name:'Informante',x:17.5,y:10.5})},
 // New work follows an actual successful contract, not a repeat of its fee.
 {id:'rook-warehouse-audit',scenario:'warehouse-v1',client:'Rook',title:'Inventario fantasma',brief:'El manifiesto del muelle contiene discrepancias. Recupera el expediente del Archivo, descarga los datos del ordenador de Almacén y mantén el apagón de ese sector hasta extraer.',minReputation:12,pay:320,tier:'street',requiresCompletedJob:'rook-docks',requiresComputer:Object.freeze({id:'computer-hall',label:'Almacén'}),requiresBreaker:Object.freeze({id:'breaker-east',label:'Almacén'})},
 // More underworld work before the first professional contract (Helix at 15).
 {id:'rook-docks-debt',scenario:'docks-v1',client:'Rook',title:'Cobro atrasado',brief:'Un club de moteros del muelle se ha quedado los papeles de alguien que me debe dinero. Recupera el expediente de Capitanía. Lo que lleven encima es vuestro.',minReputation:13,pay:240,tier:'street',crew:'bikers'},
 {id:'rook-warehouse-stash',scenario:'warehouse-v1',client:'Rook',title:'Mercancía caliente',brief:'Otra banda esconde en el almacén lo que nos robó. Recupera el expediente del Archivo y la inteligencia del Almacén: quiero saber a quién se lo venden.',minReputation:14,pay:270,tier:'street',requiresIntel:true},
 {id:'rook-docks-radio',scenario:'docks-v1',client:'Rook',title:'Quién da el aviso',brief:'Los del muelle se avisan por radio antes de cada entrega. Recupera el expediente de Capitanía y descarga los datos del ordenador de Oficinas.',minReputation:14,pay:300,tier:'street',crew:'bikers',requiresComputer:Object.freeze({id:'computer-office',label:'Oficinas'})},
 {id:'mantis-bank-ledger',scenario:'bank-v1',client:'Mantis',title:'Cuentas bajo custodia',brief:'El registro de acceso permite localizar una cuenta de custodia. Recupera el expediente de Cámara, la inteligencia adicional del Archivo y los datos del ordenador de Dirección. No se admiten entregas parciales.',minReputation:18,pay:500,requiresCompletedJob:'mantis-helix',requiresIntel:true,requiresComputer:Object.freeze({id:'computer-office',label:'Dirección'})},
 {id:'iris-consulate-archive',scenario:'consulate-v1',client:'Iris',title:'Identidades prestadas',brief:'El testigo extraído ha señalado el archivo del Consulado. Recupera el expediente del Despacho y descarga los datos del ordenador de Archivo sin disparos ni contacto hostil confirmado.',minReputation:23,pay:740,requiresCompletedJob:'iris-warehouse-rescue',requiresClean:true,requiresComputer:Object.freeze({id:'computer-archive',label:'Archivo'})},
 {id:'cipher-lab-audit',scenario:'lab-v1',client:'Cipher',title:'Cadena de custodia',brief:'La documentación bancaria necesita una segunda fuente. Recupera el expediente de Sala limpia, la inteligencia adicional de Biolab y los datos de su ordenador sin disparos ni contacto hostil confirmado.',minReputation:33,pay:760,requiresCompletedJob:'cipher-bank-intel',requiresClean:true,requiresIntel:true,requiresComputer:Object.freeze({id:'computer-biolab',label:'Biolab'})},
 // A recovered optional objective can unlock another playable contract.
 {id:'iris-docks-communications',scenario:'docks-v1',client:'Iris',title:'Ecos del Consulado',brief:'La inteligencia de Comunicaciones recuperada en el Consulado señala un registro en Radio de Muelle 9. Recupera el manifiesto y esa segunda prueba sin disparos ni contacto hostil confirmado.',minReputation:25,pay:350,requiresCompletedJob:'iris-consulate',requiresPredecessorIntel:true,requiresIntel:true,requiresClean:true},
 // Both patrons seek the same dossier. Committing to either is irreversible.
 {id:'mantis-disputed-file',scenario:'bank-v1',client:'Mantis',title:'Custodia exclusiva',brief:'Recupera el expediente de Cámara y los registros de Dirección para el cliente corporativo. Mantis exige exclusividad sobre la entrega.',minReputation:18,pay:780,conflictGroup:'disputed-file',requiresComputer:Object.freeze({id:'computer-office',label:'Dirección'})},
 {id:'cipher-disputed-file',scenario:'bank-v1',client:'Cipher',title:'Pruebas independientes',brief:'Recupera el mismo expediente de Cámara y la inteligencia adicional del Archivo. Cipher exige una copia independiente y una extracción limpia.',minReputation:18,pay:600,conflictGroup:'disputed-file',requiresIntel:true,requiresClean:true},
 {id:'rook-club-papers',scenario:'biker-club-v1',client:'Rook',title:'Visita al club',brief:'Los moteros guardan en el despacho del club unos papeles que no son suyos. No hay cámaras, pero va todo el mundo armado.',minReputation:12,pay:390,tier:'street',crew:'bikers'},
 // The evidence is on a bystander: find, subdue and search, never harm.
 {id:'cipher-mall-courier',scenario:'mall-v1',client:'Cipher',title:'El contable de la galería',brief:'Recupera el expediente de Joyería. La segunda prueba la lleva encima un oficinista que hace horas extra en las oficinas: redúcelo sin herirlo y regístralo antes de que dé la alarma.',minReputation:20,pay:830,requiresIntel:true,intelCarrier:true},
 {id:'iris-villa-letters',scenario:'villa-v1',client:'Iris',title:'Cartas sin remite',brief:'El dueño del chalé guarda en su despacho cartas que comprometen a otra persona. Recupera el expediente sin disparos ni contacto hostil confirmado. El servicio no tiene culpa de nada.',minReputation:22,pay:360,requiresClean:true},
 {id:'rook-den-strongbox',scenario:'biker-den-v1',client:'Rook',title:'La caja de los moteros',brief:'Los moteros guardan la recaudación y el libro de cuentas en el despacho de su nave. Media banda bebe dentro y la otra media está en la calle, detrás del portón: en cuanto se enteren, entran. Coge la caja y sal antes.',minReputation:14,pay:450,tier:'street',crew:'bikers'},
 {id:'mantis-barracks-roster',scenario:'barracks-v1',client:'Mantis',title:'Lista de guardias',brief:'Recupera el expediente de Mando y descarga los datos de su ordenador. La guarnición está bien armada y se cubre entre sí.',minReputation:28,pay:920,requiresComputer:Object.freeze({id:'computer-command',label:'Mando'})},
 // The room has to be held: loud by nature, so it says nothing about the crew's manners.
 {id:'cipher-radio-hold',scenario:'radio-station-v1',client:'Cipher',title:'Cinco minutos en antena',brief:'Tengo un mensaje que mucha gente quiere callar. Llegad al equipo de Emisión, ponedlo en marcha y que nadie lo apague hasta que termine. Vendrán. Elegid bien dónde os cubrís.',minReputation:18,pay:740,siege:true},
 // brute: only offered to a company known for making a mess (companyFame.js).
 {id:'rook-brute-warehouse',scenario:'warehouse-v1',client:'Rook',title:'Que se note',brief:'Una banda se ha instalado en mi almacén. Recupera el expediente del Archivo y deja claro que no fue buena idea.',minReputation:0,pay:220,tier:'street',brute:true,line:0,requiresNeutralized:3},
 {id:'rook-brute-club',scenario:'biker-club-v1',client:'Rook',title:'Última ronda',brief:'Los moteros se ríen de mis avisos. Entra por la puerta, llévate los papeles del despacho y que dejen de reírse.',minReputation:6,pay:380,tier:'street',crew:'bikers',brute:true,line:1,requiresNeutralized:3},
 {id:'rook-brute-docks',scenario:'docks-v1',client:'Rook',title:'Muelle cerrado',brief:'Quiero que el muelle deje de funcionar una temporada. Recupera el manifiesto de Capitanía y haz ruido.',minReputation:10,pay:330,tier:'street',crew:'bikers',brute:true,line:2,requiresNeutralized:3},
 {id:'mantis-brute-mall',scenario:'mall-v1',client:'Mantis',title:'Cierre por reforma',brief:'Recupera el expediente de Joyería. El cliente prefiere que parezca un asalto torpe y ruidoso.',minReputation:15,pay:600,brute:true,line:0,requiresNeutralized:3},
 {id:'mantis-brute-barracks',scenario:'barracks-v1',client:'Mantis',title:'Demostración de fuerza',brief:'Recupera el expediente de Mando. La guarnición debe recordar la visita.',minReputation:20,pay:940,brute:true,line:1,requiresNeutralized:4},
 // Against type. gentle: a brute is asked to behave, for once. message: ghosts
 // are asked to be heard. Neither is offered to anybody else.
 {id:'rook-gentle-papers',scenario:'warehouse-v1',client:'Rook',title:'Guante blanco',brief:'Unos papeles con mi firma, en un almacén que no es mío. Recuperad el expediente y que mañana nadie sepa que ha faltado.',minReputation:0,pay:280,tier:'street',gentle:true,requiresClean:true},
 {id:'iris-gentle-suite',scenario:'hotel-v1',client:'Iris',title:'No molestar',brief:'En la suite duerme gente que no ha hecho nada. Recuperad el expediente sin que nadie se despierte.',minReputation:12,pay:620,gentle:true,requiresClean:true},
 {id:'rook-message-docks',scenario:'docks-v1',client:'Rook',title:'Alto y claro',brief:'En el muelle se ríen de mí. Traed el manifiesto de Capitanía y que el que quede en pie lo cuente.',minReputation:8,pay:350,tier:'street',message:true,requiresNeutralized:3,requiresHeadshots:2},
 {id:'mantis-message-mall',scenario:'mall-v1',client:'Mantis',title:'Acuse de recibo',brief:'El cliente desea que cierto grupo entienda su posición. Recuperad el expediente de Joyería. El mensaje es lo demás.',minReputation:18,pay:880,message:true,requiresNeutralized:3,requiresHeadshots:2},
 // Combat zones: sent openly as enforcers. Loud by definition, so they never
 // count against the company's name.
 {id:'mantis-war-town',scenario:'desert-town-v1',client:'Mantis',title:'Norte de Irak',brief:'Una milicia ha tomado un pueblo del norte de Irak y vive de los peajes. No hay nada que robar ni nadie a quien engañar: id y acabad con todos.',minReputation:16,pay:690,crew:'warband',combat:true},
 {id:'mantis-war-fort',scenario:'mountain-fort-v1',client:'Mantis',title:'El fortín',brief:'Un señor de la guerra controla un paso en las montañas de Afganistán. El convoy sale mañana. El fortín tiene que estar vacío hoy.',minReputation:22,pay:900,crew:'warband',combat:true},
 {id:'mantis-war-mine',scenario:'sahel-mine-v1',client:'Mantis',title:'A tres días de todo',brief:'Una banda armada se ha quedado con una mina en mitad del Sahel. Nadie va a ir a ayudaros. Tampoco a ellos. No dejéis a ninguno en pie.',minReputation:30,pay:1150,crew:'warband',combat:true},
 ...HELIX_FOLLOWUPS
].map(Object.freeze));
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const jobFor=id=>SIDE_JOBS.find(j=>j.id===id);
// Only settled patron work is evidence. Existing global reputation never
// fabricates past encounters with an individual client.
export const CLIENT_HISTORY_LIMIT=8;
const clientNames=[...new Set(SIDE_JOBS.map(j=>j.client))];
function normalizeClients(raw,settled){
 const clients={};
 for(const client of clientNames){
  const source=raw?.[client];
  if(!source||typeof source!=='object')continue;
  const attempts=count(source.attempts),completed=Math.min(attempts,count(source.completed));
  if(!attempts)continue;
  let previous=count(settled)+1;
  const recent=[];
  for(const entry of (Array.isArray(source.recent)?source.recent.slice(0,CLIENT_HISTORY_LIMIT):[])){
   const job=jobFor(entry?.id);
   if(!job||job.client!==client||!Number.isSafeInteger(entry.run)||entry.run<1||
      entry.run>settled||entry.run>=previous||typeof entry.success!=='boolean'||
      !Number.isSafeInteger(entry.paid)||entry.paid<0||(!entry.success&&entry.paid!==0))continue;
   previous=entry.run;
   recent.push({id:job.id,run:entry.run,success:entry.success,paid:entry.paid});
  }
  clients[client]={attempts,completed,recent:recent.slice(0,attempts)};
 }
 return clients;
}
export function clientHistory(record,client){
 if(!clientNames.includes(client))return null;
 const row=normalizeClients(record?.mercenary?.clients,record?.settled)[client];
 return row?{...row,failed:row.attempts-row.completed}:null;
}
function recordClient(state,job,run,success,fee){
 const row=state.clients?.[job.client]??{attempts:0,completed:0,recent:[]};
 if(row.attempts===Number.MAX_SAFE_INTEGER)return null;
 return {...state.clients,[job.client]:{attempts:row.attempts+1,completed:row.completed+(success?1:0),
  recent:[{id:job.id,run,success,paid:success?fee:0},...row.recent].slice(0,CLIENT_HISTORY_LIMIT)}};
}
// Unlike the bounded client conversation history, closure is permanent per
// catalog ID. Import only evidenced legacy attempts, never infer from totals.
function normalizeClosed(raw,clients,settled){
 const closed={};
 const add=entry=>{
  const job=jobFor(entry?.id);
  if(!job||job.odd||!Number.isSafeInteger(entry.run)||entry.run<1||entry.run>settled||
     typeof entry.success!=='boolean'||!Number.isSafeInteger(entry.paid)||entry.paid<0||
     (!entry.success&&entry.paid!==0))return;
  if(!closed[job.id]||closed[job.id].run<entry.run)
   closed[job.id]={id:job.id,run:entry.run,success:entry.success,paid:entry.paid,...(job.id==='iris-consulate'&&entry.success&&entry.intelSecured===true?{intelSecured:true}:{})};
 };
 for(const job of SIDE_JOBS){
  if(raw&&Object.hasOwn(raw,job.id)&&raw[job.id]?.id===job.id)add(raw[job.id]);
 }
 for(const row of Object.values(clients))for(const entry of row.recent)add(entry);
 return closed;
}
// Read-only historical projection. The recorded fee is gross, before any
// advance/debt deduction; do not present it as a new wallet credit.
export function closedSideJobFiles(record){
 const state=normalizeMercenary(record?.mercenary,record?.issued,record?.settled);
 return Object.values(state.closed??{}).sort((a,b)=>b.run-a.run||a.id.localeCompare(b.id)).map(entry=>{
  const job=jobFor(entry.id);
  return {...entry,client:job.client,title:job.title,scenario:job.scenario};
 });
}
export function sideJobClosure(record,id){
 return normalizeMercenary(record?.mercenary,record?.issued,record?.settled).closed?.[id]??null;
}
// A commitment is distinct from a settled job: a rejected rival was never
// attempted, and must not affect success, reputation or payment statistics.
const conflictGroups=[...new Set(SIDE_JOBS.map(j=>j.conflictGroup).filter(Boolean))];
function normalizeCommitments(raw,issued){
 const commitments={};
 for(const group of conflictGroups){
  const row=raw?.[group],job=jobFor(row?.id);
  if(job?.conflictGroup===group&&Number.isSafeInteger(row.run)&&row.run>0&&row.run<=issued)
   commitments[group]={id:job.id,run:row.run};
 }
 return commitments;
}
export function sideJobConflict(record,id){
 const job=jobFor(id);
 if(!job?.conflictGroup)return null;
 const rival=SIDE_JOBS.find(j=>j.conflictGroup===job.conflictGroup&&j.id!==id);
 const chosen=normalizeCommitments(record?.mercenary?.commitments,record?.issued)[job.conflictGroup];
 return {rival:{id:rival.id,client:rival.client,title:rival.title,pay:rival.pay},chosen:chosen?.id??null,run:chosen?.run??null};
}
export function sideJobConflictWarning(id){
 const conflict=sideJobConflict(null,id);
 return conflict?'Exclusividad: al desplegar, renuncias permanentemente a '+conflict.rival.client+' · '+conflict.rival.title+' ('+conflict.rival.pay+' €), incluso si fallas. Si entregas las pruebas, el cliente rival podría retirar sus concesiones cuando se entere.':null;
}
// The rival learns of the successful handoff only after two subsequent
// distinct contracts have settled. Free operations and run-number gaps
// cannot accelerate this authored consequence; no extra mutable ledger.
export function disputedPatronFallout(record){
 const state=normalizeMercenary(record?.mercenary,record?.issued,record?.settled);
 const choice=state.commitments?.['disputed-file'];
 const delivered=choice&&state.closed?.[choice.id];
 if(!delivered?.success||delivered.run!==choice.run)return null;
 const chosen=jobFor(choice.id),rival=SIDE_JOBS.find(j=>j.conflictGroup===chosen.conflictGroup&&j.id!==chosen.id);
 const later=[...new Set(Object.values(state.closed??{}).filter(row=>row.run>choice.run).map(row=>row.run))].sort((a,b)=>a-b);
 const triggered=later.length>=2;
 return {client:rival.client,chosen:chosen.id,triggered,triggerRun:triggered?later[1]:null,
  message:triggered?(rival.client==='Mantis'?'He sabido quién recibió el expediente del banco. Los anticipos y las contraofertas se acabaron. Si volvemos a trabajar, será pago contra entrega.':'Me han confirmado que entregasteis el expediente a Mantis. No habrá anticipos ni negociaciones. Si queréis otro contrato, será bajo condiciones estrictas.'):null};
}
const activeCosts=(active,job)=>{const costs=normalizeExpenses(active.costs,Number.isSafeInteger(active.fee)&&active.fee>0?active.fee:job.pay);return costs?{costs}:{};};
export function normalizeMercenary(raw,issued,settled){
 const reputation=Math.min(100,count(raw?.reputation));
 const active=raw?.active,job=jobFor(active?.id);
 const clients=normalizeClients(raw?.clients,settled),story=normalizeMercenaryStory(raw?.story,settled),closed=normalizeClosed(raw?.closed,clients,settled);
 const commitments=normalizeCommitments(raw?.commitments,issued);
 const conduct=normalizeConduct(raw?.conduct),touch=normalizeTouch(raw?.touch);
 const heat=normalizeHeat(raw?.heat),traced=normalizeTraced(raw?.traced),checked=normalizeChecked(raw?.checked),homeward=normalizeHomeward(raw?.homeward,issued,settled);
 return {reputation,...(Object.keys(heat).length?{heat}:{}),...(raw?.raided===settled&&settled>0?{raided:settled}:{}),...(raw?.tip===settled&&settled>0?{tip:settled}:{}),...(checked.length?{checked}:{}),...(traced.length?{traced}:{}),...(homeward?{homeward}:{}),...(conduct.length?{conduct}:{}),...(touch.length?{touch}:{}),...(Object.keys(commitments).length?{commitments}:{}),...(story.helix?{story}:{}),...(Object.keys(clients).length?{clients}:{}),...(Object.keys(closed).length?{closed}:{}), ...(job&&active.run===issued&&issued>settled?{active:{id:job.id,run:issued,...(Number.isSafeInteger(active.fee)&&active.fee>0?{fee:active.fee}:{}),...(['negotiated','travel'].includes(active.terms)?{terms:active.terms}:{}),...activeCosts(active,job)}}:{})};
}
// Away from home, only the work of that town, and nobody pays for a trip.
export const jobIsHere=(record,job)=>!record?.away||jobRoute(job)?.city===record.away.city;
// What is on offer already carries the price the company can ask for.
export function sideJobOffers(record){const state=normalizeMercenary(record?.mercenary,record?.issued,record?.settled);return [...allOffers(record),...oddJobs(record)].filter(j=>jobIsHere(record,j)).map(j=>priced(state,j));}
// One at a time, and another one after every operation. An advance keeps its own.
const ODD=SIDE_JOBS.filter(j=>j.odd);
export function oddJobs(record){
 const turn=Number.isSafeInteger(record?.settled)&&record.settled>0?record.settled:0;return [ODD[turn%ODD.length]];
}
function allOffers(record){
 const state=normalizeMercenary(record?.mercenary,record?.issued,record?.settled);
 const brute=isBrute(state.conduct),ghosts=!brute&&isGhostly(state),funded=record?.mercenaryFinance?.advance?.id;
 const remaining=SIDE_JOBS.filter(j=>!j.odd&&(brute||!(j.brute||j.gentle)||j.id===funded)&&(ghosts||!j.message||j.id===funded)&&!state.closed?.[j.id]&&!(j.conflictGroup&&state.commitments?.[j.conflictGroup])&&helixFollowupAvailable(state.story,j)&&(!j.requiresCompletedJob||state.closed?.[j.requiresCompletedJob]?.success===true)&&(!j.requiresPredecessorIntel||state.closed?.[j.requiresCompletedJob]?.intelSecured===true));
 // Typecast: a brute is called for rough work. Now and then, or when there is
 // none left, one ordinary contract turns up as a chance to be seen otherwise.
 if(brute){
  const affordable=j=>state.reputation>=j.minReputation,rough=remaining.filter(j=>(j.brute||j.combat)&&affordable(j));
  const calm=remaining.filter(j=>!j.brute&&!j.combat&&!j.branch&&!j.conflictGroup).sort((a,b)=>Number(!!b.gentle&&affordable(b))-Number(!!a.gentle&&affordable(a))||a.minReputation-b.minReputation)[0];
  const chance=calm&&(redemptionDue(record.settled)||!rough.length)?calm.id:null;
  const typecast=remaining.filter(j=>rough.includes(j)||j.branch||j.id===chance||j.id===funded);
  if(typecast.length)return typecast;
 }
 const available=remaining.filter(j=>state.reputation>=j.minReputation);
 if(available.length||!remaining.length)return available;
 // No grinding the same job to unlock the next one: when all currently
 // eligible work has been closed, offer only the lowest remaining tier.
 const nextTier=Math.min(...remaining.map(j=>j.minReputation));
 return remaining.filter(j=>j.minReputation===nextTier);
}
// The three contracts pinned up in the hideout. Continuations and a brute's way
// back always show; then work that opens further work. The last place rotates
// after every operation, so standalone jobs are not buried by the catalogue.
const opensMore=job=>SIDE_JOBS.some(j=>j.requiresCompletedJob===job.id);
export function featuredSideJobs(record){
 const brute=isBrute(record?.mercenary?.conduct),rank=j=>j.branch?3:j.message?2:brute&&!j.brute&&!j.combat?2:opensMore(j)?1:0;
 const sorted=sideJobOffers(record).filter(j=>!j.odd).sort((a,b)=>rank(b)-rank(a)||b.minReputation-a.minReputation);
 const pinned=sorted.slice(0,2),rest=sorted.slice(2);
 if(rest.length&&rank(rest[0])<2){
  const others=rest.filter(j=>!rank(j)).slice(0,4),settled=Number.isSafeInteger(record?.settled)&&record.settled>0?record.settled:0;
  if(others.length)return [...pinned,others[settled%others.length]];
 }
 return sorted.slice(0,3);
}
// Prefer the earliest available tier, leaving exclusive choices until needed.
// A new crew that comes home hurt hears of something small first.
export const HURT=45;
export function crewIsHurt(record){
 const state=record?.mercenary,wounds=record?.mercenaryWounds;
 return (state?.reputation??0)<15&&!record?.mercenaryFinance?.advance&&!state?.active&&['Vega','Echo'].some(id=>wounds?.[id]>=HURT);
}
export function recommendedSideJob(record){
 const small=crewIsHurt(record)?-1:1;
 return [...sideJobOffers(record)].sort((a,b)=>small*(Number(!!a.odd)-Number(!!b.odd))||Number(!!a.conflictGroup)-Number(!!b.conflictGroup)||a.minReputation-b.minReputation)[0]??null;
}
// An unknown crew hears of few jobs; a good name brings more at the same time.
// Presentation only: sideJobOffers still decides what may be accepted. The rest
// of the catalogue takes turns after every operation.
export const deskSize=reputation=>3+Math.floor(Math.max(0,Math.min(100,reputation||0))/15);
export function deskJobs(record){
 const all=sideJobOffers(record),room=deskSize(record?.mercenary?.reputation),funded=record?.mercenaryFinance?.advance?.id,active=record?.mercenary?.active?.id;
 const chosen=new Set([...featuredSideJobs(record),recommendedSideJob(record),...all.filter(j=>j.branch||j.id===funded||j.id===active)].filter(Boolean).map(j=>j.id));
 const rivals=all.filter(j=>j.conflictGroup),rest=all.filter(j=>!chosen.has(j.id)&&!j.conflictGroup&&!j.odd);
 // Two patrons after the same file are always read side by side.
 if(rivals.some(j=>chosen.has(j.id))||chosen.size+rivals.length<=room)for(const j of rivals)chosen.add(j.id);
 const turn=Number.isSafeInteger(record?.settled)&&record.settled>0?record.settled:0;
 for(let i=0;i<rest.length&&chosen.size<room;i++)chosen.add(rest[(turn+i)%rest.length].id);
 return all.filter(j=>chosen.has(j.id)||j.odd);
}
// The one-shot catalog must permit concessions through distinct completed
// jobs, without requiring repeated payments or an unrelated reputation grind.
export function clientConcessionStatus(record,client){
 const history=clientHistory(record,client),last=closedSideJobFiles(record).find(file=>file.client===client);
 const completed=history?.completed??0,failed=history?.failed??0;
 if(!clientAllowsConcessions(record,client))return {advance:false,negotiated:false,reason:'narrative'};
 const fallout=disputedPatronFallout(record);
 if(fallout?.triggered&&fallout.client===client)return {advance:false,negotiated:false,reason:'conflict'};
 if(last?.success===false||failed>completed)return {advance:false,negotiated:false,reason:'trust'};
 return {advance:completed>=1,negotiated:completed>=2,reason:completed>=2?'earned':completed===1?'one-success':'new-client'};
}
// A deterministic counteroffer, not a random reroll. The actual history
// with this client matters independently of the company's global reputation.
export function sideJobQuote(record,id,terms='standard'){
 const job=sideJobOffers(record).find(j=>j.id===id);
 if(!job)return null;
 if(terms==='standard')return {fee:job.pay,terms};
 // Once trusted, the client may pay for the trip instead of a better fee.
 if(terms==='travel')return !record.away&&clientConcessionStatus(record,job.client).advance&&jobExpenses(job).total>0?{fee:job.pay,terms}:null;
 if(terms!=='negotiated'||!clientConcessionStatus(record,job.client).negotiated)return null;
 return {fee:Math.floor(job.pay*1.2),terms};
}
export function bindSideJob(record,request,run,guns=[]){
 const state=normalizeMercenary(record.mercenary,record.issued,record.settled);
 const {active:previous,homeward,...history}=state;
 if(homeward)return {ok:false};
 if(request===undefined)return record.away?{ok:false}:{ok:true,state:history};
 if(state.closed?.[request?.id]||previous?.id===request?.id)return {ok:false};
 const job=sideJobOffers(record).find(j=>j.id===request?.id&&j.scenario===request?.scenario);
 const quote=job?sideJobQuote(record,job.id,request.terms??'standard'):null;
 const away=record.away?.city??null;
 const stop=quote&&!away?borderStop(job,guns,run,{fee:quote.fee,wit:request.border?.wit,craft:request.craft,heat:heatIn(state,job)}):null;
 const costs=quote?normalizeExpenses({...jobExpenses(job,guns,{...quote,away,wallet:record}),stop:stopCost(stop,request.border?.choice)},quote.fee):null;
 return quote?{ok:true,state:{...history,...(job.conflictGroup?{commitments:{...history.commitments,[job.conflictGroup]:{id:job.id,run}}}:{}),active:{id:job.id,run,fee:quote.fee,...(quote.terms!=='standard'?{terms:quote.terms}:{}),...(costs?{costs}:{})}}}:{ok:false};
}
export function settleSideJob(record,run,report,context){
 const state=normalizeMercenary(record.mercenary,record.issued,record.settled);
 if(!state.active){
  // Free operations and the campaign are talked about just the same.
  const {conduct:before,heat:warm,...kept}=state,touch=recordTouch(state.touch,report),calm=touch.length?{...kept,touch}:kept,conduct=recordConduct(before,report),heat=settleHeat(warm),rest=Object.keys(heat).length?{...calm,heat}:calm;
  return {ok:true,state:conduct.length?{...rest,conduct}:rest,payment:null,...(conduct.length||before||touch.length||state.touch?{talked:true}:{})};
 }
 const job=jobFor(state.active.id);
 if(state.active.run!==run||context?.id!==job.id||context?.scenario!==job.scenario||
    report.funding!=='salvage'||typeof report.success!=='boolean')return {ok:false};
 if(!helixFollowupAvailable(state.story,job))return {ok:false};
 const contractSuccess=contractFulfilled(job,report);
 const reputation=Math.max(0,Math.min(100,state.reputation+(job.odd?contractSuccess?0:-1:contractSuccess?3:-2)));
 const asked=job.message&&contractSuccess; // noise the client ordered is not a habit
 const conduct=job.odd||asked?state.conduct??[]:recordConduct(state.conduct,report,{redeemed:contractSuccess&&report.clean===true&&!job.brute&&isBrute(state.conduct)});
 const fee=state.active.fee??job.pay;
 const touch=job.odd||asked?state.touch??[]:recordTouch(state.touch,report),finish=contractSuccess?finishItem(job,report,fee):null;
 const clients=recordClient(state,job,run,contractSuccess,fee);
 if(!clients)return {ok:false};
 const items=contractSuccess?[{label:'Contrato · '+job.title+(foreignMoney(job)?' · '+inTheirMoney(job,fee):''),credits:fee},...(finish?[finish]:[]),...expenseItems(job,state.active.costs,changerName(job,record,true))]:[];
 const story=discoverMercenaryStory(state,job,run,{...report,success:contractSuccess});
 const closed=job.odd?{...state.closed}:{...state.closed,[job.id]:{id:job.id,run,success:contractSuccess,paid:contractSuccess?fee:0,...(job.id==='iris-consulate'&&contractSuccess&&report.intelSecured===true?{intelSecured:true}:{})}};
 const heat=settleHeat(state.heat,job,report);
 return {ok:true,state:{reputation,...(Object.keys(heat).length?{heat}:{}),...(state.traced?{traced:state.traced}:{}),...(state.checked?{checked:state.checked}:{}),...(conduct.length?{conduct}:{}),...(touch.length?{touch}:{}),clients,closed,...(state.commitments?{commitments:state.commitments}:{}),...(story.helix?{story}:{})},contractSuccess,payment:{items,total:items.reduce((sum,item)=>sum+item.credits,0)}};
}
