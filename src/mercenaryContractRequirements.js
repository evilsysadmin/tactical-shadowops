import {planRequirement} from './missionPlan.js';
// Objectives use measured debrief evidence, not the player's score or a
// random modifier. Successful extraction remains distinct from client success.
const who=job=>(job.rescue.name??'Informante').toLowerCase();
export function contractRequirements(job){
 const labels=[];
 if(job?.rescue)labels.push('Extraer con vida al '+who(job)+' y a ambos operativos');
 if(job?.plan)labels.push(planRequirement(job.plan));
 if(job?.siege)labels.push('Completar la transmisión y extraer a la escuadra');
 if(job?.combat)labels.push('Zona de combate: acabar con todos los rivales');
 if(job?.requiresComputer)labels.push('Descargar los datos de '+job.requiresComputer.label);
 if(job?.requiresBreaker)labels.push('Mantener el apagón de '+job.requiresBreaker.label+' hasta la extracción');
 if(job?.requiresNeutralized)labels.push('Dejar fuera de combate a '+job.requiresNeutralized+' rivales');
 if(job?.requiresDead)labels.push('Que no se levanten: '+job.requiresDead+' muertos');
 if(job?.showdown)labels.push('Que Los Puntuales no salgan de pie');
 if(job?.requiresNoDead)labels.push('Que no muera nadie');
 if(job?.requiresHeadshots)labels.push('Que quede claro: '+job.requiresHeadshots+' disparos a la cabeza');
 if(job?.requiresUntouched)labels.push('No tocar a nadie');
 if(job?.requiresIntel)labels.push('Inteligencia adicional obligatoria');
 if(job?.requiresClean)labels.push('Extracción limpia: sin disparos ni contacto hostil confirmado');
 return labels;
}
// What the client wants beyond the objective everybody can see, in the briefing.
export function extraDemands(job){
 if(!job)return '';const own=contractRequirements({...job,rescue:null,plan:null,siege:false,combat:false});
 return own.length?'Para cobrar: '+own.map(t=>t[0].toLowerCase()+t.slice(1)).join('; ')+'.':'';
}
// The same demands counted during the job, so nobody walks out one short.
export function contractTally(job,state){
 if(!job||!state)return '';const rows=[],down=Number(state.neutralized)||0,dead=(state.guards??[]).filter(g=>g.dead).length;
 if(job.requiresNeutralized)rows.push(['Tumbados',down,job.requiresNeutralized]);
 if(job.requiresDead)rows.push(['Muertos',dead,job.requiresDead]);
 if(job.requiresHeadshots)rows.push(['A la cabeza',Number(state.headshots)||0,job.requiresHeadshots]);
 if(job.showdown){const all=(state.guards??[]).filter(g=>g.face?.duel);rows.push(['Los Puntuales',all.filter(g=>g.hp<=0).length,all.length]);}
 const text=rows.map(([label,n,need])=>label+' '+Math.min(n,need)+'/'+need),broken=[];
 if(job.requiresNoDead&&dead)broken.push('Ha muerto alguien');
 if(job.requiresUntouched&&down)broken.push('Habéis tocado a alguien');
 if(job.requiresClean&&(state.compromised||state.playerShots>0))broken.push('Ya no es limpio');
 return [...text,...broken].join(' · ');
}
export function unmetContractRequirements(job,report){
 const missing=[];
 if(job?.rescue&&(report?.rescued?.id!==job.rescue.id||!Number.isFinite(report?.rescued?.hp)||report.rescued.hp<=0||report.rescued.hp>100))missing.push('el '+who(job)+' no fue extraído con vida');
 if(job?.plan&&report?.plan!==job.plan.kind)missing.push('no se hizo lo que pedía el encargo');
 if(job?.plan?.right&&report?.wrongCup)missing.push(job.plan.deed==='mole'?'no era su taquilla':'no era su taza');
 if(job?.requiresUntouched&&report?.neutralized>0)missing.push('alguien despertó en el suelo');
 if(job?.plan?.bring&&!['alive','dead'].includes(report?.capture))missing.push('no trajisteis a '+job.plan.name);
 if(job?.siege&&report?.siege!==true)missing.push('la transmisión no se completó');
 if(job?.requiresComputer&&(!Array.isArray(report?.downloadedComputers)||!report.downloadedComputers.includes(job.requiresComputer.id)))missing.push('faltan los datos de '+job.requiresComputer.label);
 if(job?.requiresBreaker&&(!Array.isArray(report?.disabledBreakers)||!report.disabledBreakers.includes(job.requiresBreaker.id)))missing.push('el apagón de '+job.requiresBreaker.label+' no seguía activo al extraer');
 if(job?.requiresNeutralized&&!(report?.neutralized>=job.requiresNeutralized))missing.push('menos de '+job.requiresNeutralized+' rivales fuera de combate');
 if(job?.requiresDead&&!(report?.dead>=job.requiresDead))missing.push('alguno vivirá para contarlo: menos de '+job.requiresDead+' muertos');
 if(job?.showdown&&report?.duel?.up!==0)missing.push('Los Puntuales siguen en pie');
 if(job?.requiresNoDead&&report?.dead>0)missing.push('ha muerto gente');
 if(job?.requiresHeadshots&&!(report?.headshots>=job.requiresHeadshots))missing.push('el mensaje no quedó claro: menos de '+job.requiresHeadshots+' disparos a la cabeza');
 if(job?.requiresIntel&&report?.intelSecured!==true)missing.push('falta la inteligencia requerida');
 if(job?.requiresClean&&report?.clean!==true)missing.push('no se mantuvo la discreción exigida');
 return missing;
}
export function contractFulfilled(job,report){
 return report?.success===true&&unmetContractRequirements(job,report).length===0;
}
