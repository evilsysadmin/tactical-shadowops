import test from 'node:test';import assert from 'node:assert/strict';import {missionReport,missionScoreBreakdown,bestScore,missionReportTitle,missionReportSummary,missionReportAdvice,operativeContributions,intelRecordKey,reportOperativeCondition,reportRescueStatus} from '../src/report.js';
const state={phase:'won',agents:[{hp:100},{hp:100}],time:25,compromised:false,playerShots:0,neutralized:0,alert:.15};
test('clean extraction ranks above a faster compromised extraction',()=>{const a=missionReport(state),b=missionReport({...state,time:2,compromised:true,playerShots:2});assert.equal(a.rank,'S');assert.ok(a.score>b.score);assert.equal(a.peak,15);assert.equal(b.clean,false);});
test('damage lowers score and failures cannot improve a record',()=>{const a=missionReport(state),b=missionReport({...state,agents:[{hp:60},{hp:100}]});assert.ok(a.score>b.score);assert.equal(missionReport({...state,phase:'active'}),null);const fail=missionReport({...state,phase:'failed'});assert.equal(fail.score,0);assert.equal(bestScore(900,fail),900);assert.equal(bestScore(NaN,a),a.score);assert.equal(bestScore(a.score+1,a),a.score+1);});


test('secondary distinction requires extraction and never changes the original score',()=>{
 const base=missionReport(state),secured=missionReport({...state,intel:{collected:true}}),skipped=missionReport({...state,intel:{collected:false}}),failed=missionReport({...state,phase:'failed',intel:{collected:true}});
 assert.equal(base.intelAvailable,false);assert.equal(secured.intelSecured,true);assert.equal(skipped.intelSecured,false);assert.equal(failed.intelSecured,false);
 assert.equal(secured.score,base.score);assert.equal(skipped.score,base.score);assert.equal(secured.rank,base.rank);
});
test('a ghost extraction needs no found bodies and no general alarm, and scores a bonus',()=>{
 const withTakedowns={...state,agents:[{hp:100,record:{takedowns:2}},{hp:100,record:{takedowns:1}}],bodiesFound:0,lockdownEvents:0};
 const ghost=missionReport(withTakedowns);assert.equal(ghost.ghost,true);assert.equal(ghost.takedowns,3);
 const found=missionReport({...withTakedowns,bodiesFound:1}),alarm=missionReport({...withTakedowns,lockdownEvents:1}),loud=missionReport({...withTakedowns,compromised:true});
 assert.equal(found.ghost,false);assert.equal(found.bodiesFound,1);assert.equal(alarm.ghost,false);assert.equal(alarm.alarm,true);assert.equal(loud.ghost,false);
 assert.equal(ghost.score-found.score,100);assert.equal(found.clean,true);
 assert.equal(missionReport({...withTakedowns,phase:'failed'}).ghost,false);
});

test('debrief title distinguishes actual general alarm from other compromised extractions',()=>{
 const ghost=missionReport(state),contact=missionReport({...state,compromised:true}),alarm=missionReport({...state,compromised:true,lockdownEvents:1}),found=missionReport({...state,bodiesFound:1});
 assert.equal(missionReportTitle(ghost),'Extracción fantasma');
 assert.equal(missionReportTitle(contact),'Hecho, pero os vieron');assert.equal(missionReportTitle({...contact,shots:3}),'Hecho, con ruido');
 assert.equal(missionReportTitle(alarm),'Extracción bajo alarma');
 assert.equal(missionReportTitle(found),'Extracción limpia');
 assert.equal(missionReportTitle(missionReport({...state,phase:'failed'})),'Operación fallida');
});
test('debrief summary separates contract closure from a successful extraction',()=>{
 const win=missionReport(state),fail=missionReport({...state,phase:'failed'});
 assert.equal(missionReportSummary(win,false),'Extracción completada · Contrato incumplido');
 assert.equal(missionReportSummary(win,true),'Extracción completada · Contrato cumplido');
 assert.equal(missionReportSummary(win),'Objetivo asegurado · Extracción completada');
 assert.equal(missionReportSummary(fail,false),'Objetivo no asegurado');
 assert.match(missionReportSummary({...fail,aborted:true},false),/Retirada registrada/);
 assert.doesNotMatch(missionReportAdvice(fail),/repetir/);
});
test('contract refusal takes precedence over generic extraction advice',()=>{
 const win=missionReport({...state,compromised:true});
 assert.match(missionReportAdvice(win,{contracted:true,contractSuccess:false}),/Faltó una condición/);
 assert.match(missionReportAdvice(win,{contracted:true,contractSuccess:true}),/Os vieron/);
 assert.match(missionReportAdvice(win,{contracted:true}),/Os vieron/);
});
test('debrief names a missed extraction deadline without changing the result',()=>{
 const expired=missionReport({...state,phase:'failed',extractionExpired:true});
 assert.equal(missionReportSummary(expired,false),'Se agotó el plazo de extracción');
 assert.match(missionReportAdvice(expired),/se cerró antes de llegar/);
 assert.equal(expired.score,0);
 assert.equal(expired.rank,'—');
 assert.match(missionReportSummary({...expired,aborted:true}),/Retirada registrada/);
 assert.equal(missionReport({...state,extractionExpired:true}).extractionExpired,undefined);
});
test('rescue loss is visible in the debrief summary without changing the outcome',()=>{
 const loss={...state,phase:'failed',rescueOnly:true,rescue:{hp:0,released:true}};
 const report=missionReport(loss);
 assert.equal(missionReportSummary(report,false),'No salió con vida · Rescate fallido');
 assert.equal(report.score,0);
 assert.equal(report.rank,'—');
 assert.match(missionReportAdvice(report,{contracted:true}),/no paga/);
 assert.doesNotMatch(missionReportAdvice(report,{contracted:true}),/desplegar/);
 assert.equal(missionReportSummary(missionReport({...loss,rescue:{hp:25,released:true}})),'Objetivo no asegurado');
 assert.equal(missionReportSummary(missionReport({...loss,rescueOnly:false})),'Objetivo no asegurado');
});
test('debrief advice prioritizes measured alarm, discovered bodies, damage and optional intel',()=>{
 const advice=changes=>missionReportAdvice(missionReport({...state,...changes}));
 assert.match(advice({compromised:true,lockdownEvents:1,bodiesFound:1}),/alarma general/);
 assert.match(advice({bodiesFound:1}),/cuerpos/);
 const healthAdvice=advice({agents:[{hp:70},{hp:100}]});
 assert.match(healthAdvice,/no volvió con toda su salud/);
 assert.doesNotMatch(healthAdvice,/perdió salud|cobertura/);
 assert.match(advice({intel:{collected:false}}),/inteligencia secundaria/);
 assert.match(advice({}),/Sin alarma/);
 assert.match(advice({compromised:true}),/Os vieron/);
 assert.match(advice({playerShots:1}),/Hubo disparos/);
 assert.match(advice({playerShots:1,lockdownEvents:1}),/alarma general/);
 assert.match(advice({phase:'failed'}),/se quedó allí/);
 assert.doesNotMatch(advice({compromised:true}),/alarma general/);
});

test('missed intel is stated without suggesting another attempt',()=>{
 const report=missionReport({...state,intel:{collected:false}});
 assert.match(missionReportAdvice(report),/se quedó allí/);
 assert.equal(missionReportAdvice(report,{contracted:true}),'No se recuperó la inteligencia secundaria en este contrato.');
});

test('individual debrief credits actual carrier, rescuer and recorded actions without ranking the team',()=>{
 const s={...state,carrier:0,agents:[{name:'Vega',hp:80,maxHp:120,carrying:1,record:{revives:1,healing:35,hacks:2,neutralizations:3,takedowns:2}},{name:'Echo',hp:0,downed:true,carriedBy:0,record:{}}]};
 const rows=operativeContributions(s,missionReport(s));
 assert.deepEqual(rows[0],{name:'Vega',health:80,maxHealth:120,facts:['Extrajo a Echo a cuestas','Extrajo el expediente','1 reanimación','3 neutralizaciones (2 derribos silenciosos)','2 hackeos','35 HP recuperados mediante sus acciones']});
 assert.deepEqual(rows[1],{name:'Echo',health:0,maxHealth:100,facts:[]});
 const fail={...s,phase:'failed'};
 assert.ok(operativeContributions(fail,missionReport(fail))[0].facts.every(f=>!f.startsWith('Extrajo')));
 assert.deepEqual(operativeContributions({...s,phase:'active'},null),[]);
});

test('intelligence distinctions are scoped by scenario, operation and record suffix',()=>{
 assert.equal(intelRecordKey('black-envelope',4821,'.turns.alt.high'),'tactical-shadowops.black-envelope.intel.v1:4821.turns.alt.high');
 const keys=['lab-v1','bank-v1','docks-v1'].flatMap(id=>['','.turns','.alert','.turns.alert'].map(suffix=>intelRecordKey(id,0,suffix)));
 assert.equal(new Set(keys).size,12);
 const store=new Map();store.set(intelRecordKey('lab-v1',0,'.turns'),1);
 assert.equal(store.get(intelRecordKey('bank-v1',0,'.turns')),undefined);
 assert.equal(store.get(intelRecordKey('lab-v1',0,'.turns')),1);
});


test('combined difficulty medals reflect completed operations and never alter scores',()=>{
 const ids=r=>r.medals.map(m=>m.id),base=missionReport(state);
 for(const difficulty of [undefined,'standard','high-alert','scarce-resources','timed-extraction','high-alert,high-alert','high-alert,unknown']){
  assert.ok(!ids(missionReport({...state,difficulty})).some(id=>['double-challenge','triple-challenge','triple-ghost'].includes(id)));
 }
 for(const difficulty of ['high-alert,scarce-resources','timed-extraction,high-alert','scarce-resources,timed-extraction']){
  const r=missionReport({...state,difficulty});assert.ok(ids(r).includes('double-challenge'));assert.ok(!ids(r).includes('triple-challenge'));assert.equal(r.score,base.score);
 }
 const difficulty='timed-extraction,scarce-resources,high-alert';
 const triple=missionReport({...state,difficulty});assert.ok(ids(triple).includes('triple-challenge'));assert.ok(ids(triple).includes('triple-ghost'));assert.ok(!ids(triple).includes('double-challenge'));assert.equal(triple.score,base.score);
 const loud=missionReport({...state,difficulty,compromised:true});assert.ok(ids(loud).includes('triple-challenge'));assert.ok(!ids(loud).includes('triple-ghost'));
 assert.deepEqual(missionReport({...state,difficulty,phase:'failed'}).medals,[]);
 assert.equal(missionReport({...state,difficulty,phase:'active'}),null);
});

test('debrief distinguishes a downed operative at extraction from a permanent casualty',()=>{
 const downed={hp:0,maxHp:110,downed:true};
 assert.deepEqual(reportOperativeCondition(downed,true),{percent:0,condition:'wounded',label:'Abatido · Extraído'});
 assert.deepEqual(reportOperativeCondition(downed,false),{percent:0,condition:'wounded',label:'Abatido · Sin extraer'});
 assert.deepEqual(reportOperativeCondition(downed,false,{aborted:true}),{percent:0,condition:'wounded',label:'Abatido · Retirada aceptada'});
 assert.deepEqual(reportOperativeCondition({...downed,downed:false},false),{percent:0,condition:'lost',label:'No volvió'});
 assert.equal(reportOperativeCondition({...downed,downed:false},false,{mortal:false}).label,'Muy grave · Enfermería');
 assert.deepEqual(reportOperativeCondition({hp:0,maxHp:110},false),{percent:0,condition:'lost',label:'Fuera de combate'});
 assert.deepEqual(reportOperativeCondition({hp:55,maxHp:110},true),{percent:50,condition:'wounded',label:'Herido'});
 assert.deepEqual(reportOperativeCondition({hp:110,maxHp:110},true),{percent:100,condition:'ready',label:'Operativo'});
});

test('rescue debrief distinguishes a lost, stranded, unreleased, and extracted informant',()=>{
 assert.equal(reportRescueStatus({hp:0,released:true},false),'Fallecido');
 assert.equal(reportRescueStatus({hp:70,released:true},false),'Liberado · Sin extraer');
 assert.equal(reportRescueStatus({hp:100,released:false},false),'Sin liberar');
 assert.equal(reportRescueStatus({hp:70,released:true},true),'Extraído');
});

test('the extraction ledger reports contact and shots independently without changing points',()=>{
 const detail=changes=>{
  const report=missionReport({...state,...changes});
  const ledger=missionScoreBreakdown(report);
  assert.equal(ledger.total,report.score);
  return ledger.rows.find(row=>row.label==='Extracción limpia').detail;
 };
 assert.equal(detail({compromised:true,playerShots:2}),'No concedida: contacto hostil confirmado y 2 disparos.');
 assert.equal(detail({compromised:true}),'No concedida: contacto hostil confirmado.');
 assert.equal(detail({playerShots:1}),'No concedida: 1 disparo.');
});

test('the report never tells the player what to do next time',()=>{
 for(const changes of [{},{compromised:true},{playerShots:1},{bodiesFound:1},{lockdownEvents:1},{phase:'failed'},{intel:{collected:false}},{agents:[{hp:70},{hp:100}]}])
  assert.doesNotMatch(missionReportAdvice(missionReport({...state,...changes})),/intenta|prueba|revisa|evita|consulta|próxima/i);
});
