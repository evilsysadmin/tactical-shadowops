import {difficultyModifiers} from './difficultyModifiers.js';
// Mission scoring is a pure function, independent from rendering or storage.
export const GHOST_BONUS=100;
export function missionReport(state){
 if(state.phase==="active")return null;
 const success=state.phase==="won";
 // Normalized to 100 per operative so higher Resistencia never inflates score.
 const health=state.agents.reduce((sum,a)=>sum+Math.round(100*Math.min(a.hp,a.maxHp??100)/(a.maxHp??100)),0);
 const seconds=Math.floor(state.time);
 const clean=success&&!state.compromised&&state.playerShots===0;
 // Ghost: a clean extraction where no body was found and no general alarm sounded.
 const takedowns=state.agents.reduce((n,a)=>n+(a.record?.takedowns||0),0),bodiesFound=state.bodiesFound||0,alarm=(state.lockdownEvents||0)>0;
 const ghost=clean&&bodiesFound===0&&!alarm;
 // Stealth and team survival outweigh speed. Failed operations never rank.
 const score=success?Math.max(0,500+(clean?350:0)+(ghost?GHOST_BONUS:0)+Math.round(health*1.5)-Math.min(150,seconds)):0;
 const rank=!success?"—":clean&&health===200?"S":score>=850?"A":score>=650?"B":"C";
 return {medals:success?missionMedals(state,{ghost,bodiesFound}):[],success,clean,score,rank,seconds,health,shots:state.playerShots,neutralized:state.neutralized,peak:Math.round(state.alert*100),intelAvailable:!!state.intel,takedowns,bodiesFound,alarm,ghost,intelSecured:success&&state.intel?.collected===true};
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
 if(!report.success)return 'Operación fallida';
 if(report.ghost)return 'Extracción fantasma';
 if(report.alarm)return 'Extracción bajo alarma';
 if(report.clean)return 'Extracción limpia';
 return 'Extracción comprometida';
}
// One actionable suggestion based on measured outcomes; never invent a cause.
export function missionReportAdvice(report){
 if(!report.success)return 'Revisa el estado de la escuadra y los objetivos antes de repetir.';
 if(report.alarm)return 'La alarma general se activó. Revisa los paneles de alarma en la próxima operación.';
 if(report.bodiesFound>0)return 'Se descubrieron cuerpos. Prueba los escondites o una ruta alternativa.';
 if(report.health<200)return 'La escuadra perdió salud. Revisa la cobertura y los botiquines antes de desplegar.';
 if(report.intelAvailable&&!report.intelSecured)return 'La inteligencia secundaria quedó pendiente. Puedes intentar recuperarla en otra operación.';
 if(report.ghost)return 'Extracción sin alarma ni cuerpos descubiertos: prueba otra operación.';
 if(!report.clean)return 'La extracción no fue limpia. Intenta una ruta con menos exposición en la próxima operación.';
 return 'Extracción completada. Intenta mejorar tu marca sin sacrificar la seguridad de la escuadra.';
}

// Individual contributions use only recorded actions, not inferred performance.
export function operativeContributions(state,report){
 if(!report)return [];
 const count=v=>Number.isSafeInteger(v)&&v>0?v:0;
 const quantity=(n,one,many)=>n+' '+(n===1?one:many);
 return state.agents.map((a,i)=>{
  const r=a.record||{},facts=[];
  const carried=Number.isInteger(a.carrying)?state.agents[a.carrying]:null;
  if(report.success&&carried&&carried!==a&&carried.downed&&carried.carriedBy===i)facts.push('Extrajo a '+carried.name+' a cuestas');
  if(report.success&&state.carrier===i)facts.push('Extrajo el expediente');
  const revives=count(r.revives),takedowns=count(r.takedowns),neutralizations=count(r.neutralizations),hacks=count(r.hacks),healing=count(r.healing);
  if(revives)facts.push(quantity(revives,'reanimación','reanimaciones'));
  if(neutralizations)facts.push(quantity(neutralizations,'neutralización','neutralizaciones')+(takedowns?' ('+quantity(takedowns,'derribo silencioso','derribos silenciosos')+')':''));
  else if(takedowns)facts.push(quantity(takedowns,'derribo silencioso','derribos silenciosos'));
  if(hacks)facts.push(quantity(hacks,'hackeo','hackeos'));
  if(healing)facts.push(healing+' HP recuperados mediante sus acciones');
  return {name:a.name,facts,health:Math.max(0,a.hp),maxHealth:a.maxHp??100};
 });
}

// Preserve the original Black Envelope key; authored scenarios own their own records.
export function intelRecordKey(scenario,code,suffix=''){
 return 'tactical-shadowops.'+(scenario||'black-envelope')+'.intel.v1:'+code+suffix;
}
