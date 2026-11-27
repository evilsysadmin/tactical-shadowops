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
