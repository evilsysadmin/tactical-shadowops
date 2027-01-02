import {planCapture,planRight} from './missionPlan.js';
import {duelOutcome,faceOutcome} from './oldFaces.js';
import {sparedOutcome} from './spared.js';
import {casingEvidence,cleanedWeaponSlots} from './casings.js';
import {deadCount,finishedCount} from './casualties.js';
import {operativeCallsign} from './campaignIdentity.js';
import {finalizedServiceLosses} from './operativeLossEvidence.js';
import {missionEquipmentUse} from './equipmentUse.js';
import {collectedSalvage,collectedWeaponSettlementRecords} from './missionSalvage.js';
import {difficultyModifiers} from './difficultyModifiers.js';
// Mission scoring is a pure function, independent from rendering or storage.
export const GHOST_BONUS=100;
// The displayed ledger and actual score share one calculation.
export function missionScoreBreakdown({success,clean,ghost,health,seconds,shots=0,bodiesFound=0,alarm=false,compromised=shots===0,combatZone=false,siege=false}){
 if(!success)return {rows:[{label:'Operación fallida',points:0,detail:'Sin extracción completada: no se conceden puntos ni rango.'}],total:0};
 const reasons=[compromised?'contacto hostil confirmado':'',shots>0?shots+(shots===1?' disparo':' disparos'):''].filter(Boolean);
 const rows=[
  {label:'Extracción completada',points:500,detail:'Objetivo principal y extracción.'},
  siege?{label:'Transmisión completa',points:350,detail:'Aguantasteis la sala hasta el final. Aquí nadie os pide discreción.'}:combatZone?{label:'Zona despejada',points:350,detail:'Ningún rival en pie. En una zona de combate no se pide discreción.'}:{label:'Extracción limpia',points:clean?350:0,detail:clean?'Sin contacto hostil confirmado ni disparos.':reasons.length?'No concedida: '+reasons.join(' y ')+'.':'No concedida.'},
  ...(combatZone||siege?[]:[{label:'Fantasma',points:ghost?GHOST_BONUS:0,detail:ghost?'Extracción limpia, sin cuerpos descubiertos ni alarma.':!clean?'Requiere extracción limpia.':[bodiesFound>0?bodiesFound+' cuerpo(s) descubierto(s)':'',alarm?'Alarma general activada':''].filter(Boolean).join(' · ')||'No concedida.'}]),
  {label:'Salud de la escuadra',points:Math.round(health*1.5),detail:health+'/200 de salud normalizada × 1,5; máximo 300.'},
  {label:'Tiempo empleado',points:-Math.min(150,seconds),detail:seconds+' s · −1 punto/s, penalización máxima de 150.'}
 ];
 const sum=rows.reduce((n,r)=>n+r.points,0);
 if(sum<0)rows.push({label:'Límite inferior',points:-sum,detail:'La puntuación no puede ser negativa.'});
 return {rows,total:Math.max(0,sum)};
}
export function missionRankExplanation(report){
 if(!report.success)return 'Sin rango: operación fallida.';
 if(report.siege)return report.rank==='S'?'Rango S: transmisión completa y la escuadra ilesa.':'Rango '+report.rank+': al aguantar una sala cuentan la salud y el tiempo. S exige salir ilesos.';
 if(report.combatZone)return report.rank==='S'?'Rango S: zona despejada y la escuadra ilesa.':'Rango '+report.rank+': en una zona de combate cuentan la salud y el tiempo. S exige salir ilesos.';
 if(report.rank==='S')return 'Rango S: extracción limpia y salud normalizada del equipo al 100 %.';
 if(report.rank==='A')return 'Rango A: 850 puntos o más. S exige extracción limpia y salud completa.'+(report.clean&&report.health<200?' Recupera los '+(200-report.health)+' puntos de salud normalizada que faltan.':'');
 const ceiling=missionScoreBreakdown({success:true,clean:false,ghost:false,health:200,seconds:0}).total;
 const stealth=' Sin extracción limpia el máximo teórico es '+ceiling+' puntos: para alcanzar A necesitas evitar los disparos y el contacto hostil confirmado.';
 if(report.rank==='B')return 'Rango B: 650–849 puntos. Faltan '+(850-report.score)+' puntos para A.'+(!report.clean?stealth:'');
 return 'Rango C: menos de 650 puntos. Faltan '+(650-report.score)+' puntos para B.'+(!report.clean?stealth:'');
}
export function missionReport(state){
 if(state.phase==="active")return null;
 const success=state.phase==="won";
 // Normalized to 100 per operative so higher Resistencia never inflates score.
 const health=state.agents.reduce((sum,a)=>sum+Math.round(100*Math.min(a.hp,a.maxHp??100)/(a.maxHp??100)),0);
 const seconds=Math.floor(state.time);
 const clean=success&&!state.compromised&&state.playerShots===0;
 const combatZone=state.eliminateAll===true,siege=!!state.siege;
 // Ghost: a clean extraction where no body was found and no general alarm sounded.
 const takedowns=state.agents.reduce((n,a)=>n+(a.record?.takedowns||0),0),bodiesFound=state.bodiesFound||0,alarm=(state.lockdownEvents||0)>0;
 const ghost=clean&&bodiesFound===0&&!alarm;
 // Stealth and team survival outweigh speed. Failed operations never rank.
 const score=missionScoreBreakdown({success,clean,ghost,health,seconds,combatZone,siege}).total;
 const rank=!success?"—":(clean||combatZone||siege)&&health===200?"S":score>=850?"A":score>=650?"B":"C";
 const salvage=collectedSalvage(state),conditions=success?collectedWeaponSettlementRecords(state):[],equipmentUse=missionEquipmentUse(state.agents);
 // A guard may restore the lights before extraction. Record the surviving
 // simulated outage, not the historical number of interactions.
 const cleaned=cleanedWeaponSlots(state,equipmentUse),casings=casingEvidence(state),casingsRecovered=(state.casings??[]).filter(c=>c.collected).length;
 const disabledBreakers=success?(state.security?.breakers??[]).filter(b=>b.hacked===true&&typeof b.id==='string').map(b=>b.id):[];
 const downloadedComputers=success?(state.security?.computers??[]).filter(c=>c.hacked===true&&typeof c.id==='string').map(c=>c.id):[];
 const serviceLosses=finalizedServiceLosses(state);
 const rescue=state.rescue;
 const rescued=success&&rescue?.extracted===true&&rescue.released===true&&rescue.hp>0?{id:rescue.id,hp:rescue.hp}:null;
 const spared=sparedOutcome(state);return {...(spared?{spared}:{}),...(state.prints?.length&&!combatZone&&!siege?{prints:state.prints.length}:{}),...(state.filmed>0&&!combatZone&&!siege?{filmed:state.filmed}:{}),...(casings.length?{casingEvidence:casings}:{}),...(casingsRecovered?{casingsRecovered,cleanedWeaponSlots:cleaned}:{}),...(state.headshots>0?{headshots:state.headshots}:{}),...(combatZone?{combatZone:true}:{}),...(siege?{siege:true}:{}),...(faceOutcome(state)?{face:faceOutcome(state)}:{}),...(duelOutcome(state)?{duel:duelOutcome(state)}:{}),...(state.plan?{plan:state.plan.kind,...(state.plan.deed?{deed:state.plan.deed,...(!planRight(state)?{wrongCup:true}:{})}:{})}:{}),...(success&&planCapture(state)?{capture:planCapture(state)}:{}),...(!success&&state.planFailed===true?{planFailed:true}:{}),...(serviceLosses.length?{serviceLosses}:{}),...(rescued?{rescued}:{}),...(!success&&state.rescueOnly===true&&rescue?.hp===0?{rescueLost:true}:{}),...(downloadedComputers.length?{downloadedComputers:[...new Set(downloadedComputers)]}:{}),...(disabledBreakers.length?{disabledBreakers:[...new Set(disabledBreakers)]}:{}),...(Object.keys(equipmentUse).length?{equipmentUse}:{}),...(state.objectiveSalvageRecovered===true?{funding:'salvage'}:{}),...(salvage.length?{salvage}:{}),...(!success&&state.extractionExpired===true?{extractionExpired:true}:{}),...(conditions.length?{salvageConditions:conditions}:{}),...(!success&&state.aborted===true?{aborted:true,casualties:state.agents.filter(a=>a.hp<=0).map(a=>a.name),survivors:state.agents.filter(a=>a.hp>0).map(a=>a.name)}:{}),medals:success?missionMedals(state,{ghost,bodiesFound}):[],success,clean,score,rank,seconds,health,compromised:!!state.compromised,shots:state.playerShots,neutralized:state.neutralized,dead:deadCount(state.guards),...(finishedCount(state.guards)?{finished:finishedCount(state.guards)}:{}),peak:Math.round(state.alert*100),intelAvailable:!!state.intel,takedowns,bodiesFound,alarm,ghost,intelSecured:success&&state.intel?.collected===true};
}
// Distinctions: how the mission was played, not how well it scored. They do
// not change the score; the report lists them and marks first-time ones.
export const MEDALS=Object.freeze([
 {id:'ghost',name:'Fantasma',detail:'Extracción limpia, sin cuerpos descubiertos ni alarma',test:(s,r)=>r.ghost},
 {id:'double-challenge',name:'Bajo presión',detail:'Extracción completada con dos modificadores de dificultad activos',test:s=>difficultyModifiers(s.difficulty).length===2},
 {id:'triple-challenge',name:'Operación infernal',detail:'Extracción completada con los tres modificadores de dificultad activos',test:s=>difficultyModifiers(s.difficulty).length===3},
 {id:'triple-ghost',name:'Fantasma imposible',detail:'Extracción fantasma con los tres modificadores de dificultad activos',test:(s,r)=>r.ghost&&difficultyModifiers(s.difficulty).length===3},
 {id:'ghost-intel',name:'Operación quirúrgica',detail:'Recuperaste la inteligencia secundaria en una extracción fantasma',test:(s,r)=>r.ghost&&s.intel?.collected===true},
 {id:'pacifist',name:'Sin bajas',detail:'Nadie fuera de combate y ni un disparo',test:s=>s.neutralized===0&&s.playerShots===0},
 {id:'no-trace',name:'Sin rastro',detail:'Todos los derribados guardados en archivadores y ninguno descubierto',test:(s,r)=>s.neutralized>0&&(s.bodiesStashed||0)>=s.neutralized&&r.bodiesFound===0},
 {id:'unnoticed',name:'Como si nada',detail:'Había civiles y ninguno llegó a asustarse',test:s=>s.civilians?.length>0&&s.civilians.every(c=>c.mode==='calm')},
 {id:'infiltrator',name:'Infiltrado',detail:'Un operativo se puso el uniforme enemigo',test:s=>(s.disguises||0)>0},
 {id:'crawler',name:'Ratón de conductos',detail:'Cruzaste por un conducto de ventilación',test:s=>(s.ventCrawls||0)>0},
 {id:'blackout',name:'A oscuras',detail:'Provocaste un apagón',test:s=>(s.blackouts||0)>0},
 {id:'master-key',name:'Llave maestra',detail:'Abriste una cerradura con una tarjeta robada',test:s=>(s.keycardOpens||0)>0},
 {id:'no-one-left',name:'Nadie se queda atrás',detail:'Reanimaste o cargaste con un compañero abatido y completaste la misión',test:s=>(s.rescues||0)>0},
 {id:'smoke-screen',name:'Cortina de humo',detail:'Usaste una granada de humo',test:s=>(s.smokesThrown||0)>0},
]);
export function missionMedals(state,facts){return MEDALS.filter(m=>m.test(state,facts)).map(({id,name,detail})=>({id,name,detail}));}
export function bestScore(previous,report){
 const safe=Number.isSafeInteger(previous)&&previous>=0?previous:0;
 return report?.success?Math.max(safe,report.score):safe;
}

 // The debrief distinguishes general alarm from ordinary contact or gunfire.
export function missionReportTitle(report){
 if(report.aborted&&!report.success)return 'Misión abandonada';
 if(!report.success)return 'Operación fallida';
 if(report.ghost)return 'Extracción fantasma';
 if(report.alarm)return 'Extracción bajo alarma';
 if(report.clean)return 'Extracción limpia';
 return report.shots===0?'Hecho, pero os vieron':'Hecho, con ruido';
}
// Zero HP may still mean an operative was extracted before bleeding out.
export function reportOperativeCondition(operative,extracted,{aborted=false,mortal=true}={}){
 const max=operative.maxHp??100;
 const percent=Math.max(0,Math.min(100,Math.round(operative.hp*100/max)));
 // Zero HP is not itself death: an incapacitated agent can be carried out.
 if(operative.downed)return {percent,condition:'wounded',label:extracted?'Abatido · Extraído':aborted?'Abatido · Retirada aceptada':'Abatido · Sin extraer'};
 if(operative.hp<=0)return {percent,condition:'lost',label:operative.downed===false?(mortal?'No volvió':'Muy grave · Enfermería'):'Fuera de combate'};
 if(operative.hp<max)return {percent,condition:'wounded',label:'Herido'};
 return {percent,condition:'ready',label:'Operativo'};
}
// Distinguish reaching the informant from bringing them back alive.
export function reportRescueStatus(rescue,extracted){
 if(rescue?.hp===0)return 'Fallecido';
 if(extracted)return 'Extraído';
 if(rescue?.released)return 'Liberado · Sin extraer';
 return 'Sin liberar';
}
// A successful extraction and a client's decision are separate outcomes.
export function missionReportSummary(report,contractOutcome){
 if(report.success){
  if(contractOutcome===false)return 'Extracción completada · Contrato incumplido';
  if(contractOutcome===true)return 'Extracción completada · Contrato cumplido';
  return 'Objetivo asegurado · Extracción completada';
 }
 if(report.aborted)return 'Retirada registrada · Sin avance de campaña';
 if(report.rescueLost)return 'No salió con vida · Rescate fallido';
 if(report.extractionExpired)return 'Se agotó el plazo de extracción';
 if(report.planFailed)return report.plan==='tail'?'Os vio o lo perdisteis · Encargo perdido':report.plan==='swoop'?'Se fueron antes · Encargo perdido':report.plan==='hunt'?'Se marchó antes · Encargo perdido':'No salisteis a tiempo';
 return 'Objetivo no asegurado';
}
// One line on how it went, from measured outcomes. No tips: players work that out.
export function missionReportAdvice(report,{contracted=false,contractSuccess}={}){
 if(report.aborted&&!report.success)return 'Retirada registrada · Bajas: '+(report.casualties.join(', ')||'ninguna')+' · Supervivientes: '+(report.survivors.join(', ')||'ninguno')+'. Objetivo no asegurado; sin pago ni avance de campaña.';
 if(!report.success&&report.extractionExpired)return 'La extracción se cerró antes de llegar.';
 if(!report.success)return contracted?'El cliente no paga por esto.':'El objetivo se quedó allí.';
 if(contracted&&contractSuccess===false)return 'Faltó una condición del contrato.';
 if(report.alarm)return 'Saltó la alarma general.';
 if(report.bodiesFound>0)return 'Encontraron cuerpos.';
 if(report.health<200)return 'La escuadra no volvió con toda su salud.';
 if(report.intelAvailable&&!report.intelSecured)return contracted?'No se recuperó la inteligencia secundaria en este contrato.':'La inteligencia secundaria se quedó allí.';
 if(report.ghost)return 'Sin alarma ni cuerpos descubiertos.';
 if(!report.clean&&report.shots>0)return 'Hubo disparos: no fue una extracción limpia.';
 if(!report.clean)return 'Os vieron: no fue una extracción limpia.';
 return 'Extracción limpia.';
}

// Individual contributions use only recorded actions, not inferred performance.
export function operativeContributions(state,report){
 if(!report)return [];
 const count=v=>Number.isSafeInteger(v)&&v>0?v:0;
 const quantity=(n,one,many)=>n+' '+(n===1?one:many);
 return state.agents.map((a,i)=>{
  const r=a.record||{},facts=[];
  const carried=Number.isInteger(a.carrying)?state.agents[a.carrying]:null;
  if(report.success&&carried&&carried!==a&&carried.downed&&carried.carriedBy===i)facts.push('Extrajo a '+operativeCallsign(carried)+' a cuestas');
  if(report.success&&state.carrier===i)facts.push('Extrajo el expediente');
  const revives=count(r.revives),takedowns=count(r.takedowns),neutralizations=count(r.neutralizations),hacks=count(r.hacks),healing=count(r.healing);
  if(revives)facts.push(quantity(revives,'reanimación','reanimaciones'));
  if(neutralizations)facts.push(quantity(neutralizations,'neutralización','neutralizaciones')+(takedowns?' ('+quantity(takedowns,'derribo silencioso','derribos silenciosos')+')':''));
  else if(takedowns)facts.push(quantity(takedowns,'derribo silencioso','derribos silenciosos'));
  if(hacks)facts.push(quantity(hacks,'hackeo','hackeos'));
  if(healing)facts.push(healing+' HP recuperados mediante sus acciones');
  return {name:operativeCallsign(a),facts,health:Math.max(0,a.hp),maxHealth:a.maxHp??100};
 });
}

// Preserve the original Black Envelope key; authored scenarios own their own records.
export function intelRecordKey(scenario,code,suffix=''){
 return 'tactical-shadowops.'+(scenario||'black-envelope')+'.intel.v1:'+code+suffix;
}
