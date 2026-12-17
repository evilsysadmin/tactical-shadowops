import test from 'node:test';
import assert from 'node:assert/strict';
import {personnelArchive,personnelContactDirectory,recruitmentBlockMessage,contactStartingAptitudes} from '../src/personnelView.js';
import {initialRoster,planRosterReplacement} from '../src/operativeRoster.js';
test('archive preserves independent veteran and replacement records',()=>{
 const roster=planRosterReplacement(initialRoster(),['Vega'],'Black Envelope').roster;
 const career={Vega:{xp:900,missions:12,successes:10},Echo:{xp:100,missions:2,successes:1}};
 const before=JSON.stringify({roster,career}),archive=personnelArchive(roster,career);
 assert.equal(archive.active[0].serviceId,'op-vega-2');
 assert.equal(archive.active[0].xp,0);
 assert.equal(archive.active[1].xp,100);
 assert.equal(archive.fallen[0].serviceId,'Vega');
 assert.equal(archive.fallen[0].xp,900);
 assert.equal(archive.fallen[0].operation,'Black Envelope');
 assert.equal(archive.fallen[0].successes,10);
 assert.equal(JSON.stringify({roster,career}),before);
});
test('archive never fabricates casualties for fresh or invalid records',()=>{
 assert.deepEqual(personnelArchive(initialRoster(),{}).fallen,[]);
 assert.equal(personnelArchive(null,{}),null);
 assert.equal(personnelArchive({...initialRoster(),version:2},{}),null);
});

test('contact files show canonical fees and distinguish signed contracts from unknown data',()=>{
 const wallet={issued:2,recruitment:{version:1,hired:[{id:'marea',serviceId:'merc-marea',signedAfterRun:1}]}};
 const before=JSON.stringify(wallet),rows=personnelContactDirectory(wallet);
 assert.equal(rows.find(r=>r.id==='marea').contractStatus,'signed');
 assert.equal(rows.find(r=>r.id==='lince').fee,55);
 assert.equal(rows.find(r=>r.id==='lince').contractStatus,'unsigned');
 assert.ok(personnelContactDirectory({issued:0}).every(r=>r.contractStatus==='unsigned'));
 assert.ok(personnelContactDirectory({...wallet,recruitment:null}).every(r=>r.contractStatus==='unknown'));
 assert.ok(personnelContactDirectory(undefined).every(r=>r.contractStatus==='unknown'));
 assert.equal(JSON.stringify(wallet),before);
});

test('unavailable recruitment explains the actual transaction reason without claiming admission',()=>{
 assert.match(recruitmentBlockMessage('funds'),/Créditos insuficientes/);
 assert.match(recruitmentBlockMessage('deployed'),/misión activa/);
 assert.match(recruitmentBlockMessage('stale'),/condiciones han cambiado/);
 assert.match(recruitmentBlockMessage('storage'),/guardar el contrato/);
 for(const reason of ['invalid-company','invalid-roster','roster-changed','legacy-contracts','invalid-wallet','invalid-recruitment'])assert.match(recruitmentBlockMessage(reason),/verificar la plantilla/);
 assert.match(recruitmentBlockMessage('fallen'),/baja/);
 assert.match(recruitmentBlockMessage('capacity'),/capacidad/);
 assert.match(recruitmentBlockMessage(undefined),/no disponible/);
 assert.match(recruitmentBlockMessage('constructor'),/no disponible/);
});

import {baseSkills,SKILL_BASE} from '../src/skills.js';
import {recruitmentContacts} from '../src/mercenaryRecruitment.js';
test('every contact dossier projects the real engine starting aptitudes without inventing training',()=>{
 for(const profile of recruitmentContacts){
  const rows=contactStartingAptitudes(profile.id),skills=baseSkills('merc-'+profile.id);
  assert.equal(rows.length,2);
  assert.equal(rows.reduce((sum,row)=>sum+row.bonus,0),16);
  for(const row of rows){assert.equal(row.value,skills[row.id]);assert.equal(row.bonus,row.value-SKILL_BASE);assert.ok(row.effect);}
 }
 assert.deepEqual(contactStartingAptitudes('Vega'),[]);
 assert.deepEqual(contactStartingAptitudes('constructor'),[]);
 const marea=personnelContactDirectory({issued:0}).find(row=>row.id==='marea');
 assert.equal(marea.aptitudes[0].name,'Medicina');assert.equal(marea.aptitudes[0].value,62);
});

test('shared history resolves fallen individuals rather than their replacement and hides unrecorded history',()=>{
 const roster=planRosterReplacement(initialRoster(),['Vega'],'Helix').roster;
 const career={Echo:{companions:[{serviceId:'Vega',operations:4,successes:3,revived:1},{serviceId:'merc-marea',operations:2,successes:1}]}};
 const archive=personnelArchive(roster,career),echo=archive.active.find(row=>row.serviceId==='Echo');
 assert.equal(echo.companions[0].name,'Vega');assert.equal(echo.companions[0].fallen,true);
 assert.equal(echo.companions[0].revived,1);
 assert.equal(echo.companions[1].name,'Compañero no identificado');
 assert.deepEqual(archive.active.find(row=>row.serviceId==='op-vega-2').companions,[]);
 assert.deepEqual(personnelArchive(initialRoster(),{}).active.map(row=>row.companions),[[],[]]);
});

import {companyFromLegacyRoster,planCompanyCasualties} from '../src/companyRoster.js';
test('archive fails closed for an explicit invalid or stale company checkpoint',()=>{
 const legacy=initialRoster(),company=companyFromLegacyRoster(legacy);
 const loss=planCompanyCasualties(company,company.revision,['Vega'],'Helix');
 assert.ok(loss.ok);
 const checkpoint={legacyRevision:legacy.revision,roster:loss.company};
 const wallet={companyCheckpoint:checkpoint};
 const before=JSON.stringify(wallet);
 const archive=personnelArchive(legacy,{},wallet);
 assert.deepEqual(archive.active.map(row=>row.serviceId),['Echo']);
 assert.deepEqual(archive.fallen.map(row=>row.serviceId),['Vega']);
 for(const invalid of [null,undefined,{}, {...checkpoint,legacyRevision:legacy.revision+1},{...checkpoint,roster:null},{...checkpoint,roster:company}]){
  assert.equal(personnelArchive(legacy,{}, {companyCheckpoint:invalid}),null);
 }
 assert.deepEqual(personnelArchive(legacy,{},{}).active.map(row=>row.serviceId),['Vega','Echo']);
 assert.equal(JSON.stringify(wallet),before);
});
