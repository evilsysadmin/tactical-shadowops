import test from 'node:test';
import assert from 'node:assert/strict';
import {missionReport,missionScoreBreakdown,missionRankExplanation} from '../src/report.js';
const state={phase:'won',agents:[{hp:100},{hp:100}],time:25,compromised:false,playerShots:0,neutralized:0,alert:.15};
test('displayed points match the existing score exactly for clean, compromised, injured and failed missions',()=>{
 const cases=[[{},1225],[{bodiesFound:1},1125],[{lockdownEvents:1},1125],[{playerShots:2,compromised:true},775],[{agents:[{hp:60},{hp:100}],time:200},1040],[{phase:'failed'},0]];
 for(const [changes,expected] of cases){
  const report=missionReport({...state,...changes}),ledger=missionScoreBreakdown(report);
  assert.equal(report.score,expected);assert.equal(ledger.total,expected);
  assert.equal(ledger.rows.reduce((n,row)=>n+row.points,0),expected);
  assert.match(missionRankExplanation(report),report.success?new RegExp('Rango '+report.rank):/Sin rango/);
 }
});
test('unearned bonuses explain actual reasons and the time cap is explicit',()=>{
 const report=missionReport({...state,playerShots:3,bodiesFound:1,lockdownEvents:1,time:200});
 const rows=missionScoreBreakdown(report).rows;
 assert.match(rows[1].detail,/3 disparo/);assert.equal(rows[1].points,0);
 assert.match(rows[2].detail,/Requiere extracción limpia/);assert.equal(rows[2].points,0);
 assert.equal(rows[4].points,-150);
 const discovered=missionScoreBreakdown(missionReport({...state,bodiesFound:2,lockdownEvents:1}));
 assert.match(discovered.rows[2].detail,/2 cuerpo.*Alarma general/);
});

test('rank advice explains the actual non-clean score ceiling and the missing health for S',()=>{
 const loud=missionReport({...state,playerShots:10,compromised:true,time:54});
 assert.equal(loud.score,746);assert.equal(loud.rank,'B');
 const advice=missionRankExplanation(loud);
 assert.match(advice,/Faltan 104 puntos/);assert.match(advice,/máximo teórico es 800 puntos/);assert.match(advice,/evitar los disparos y el contacto hostil/);
 const injured=missionReport({...state,agents:[{hp:90},{hp:100}]});
 assert.equal(injured.rank,'A');assert.match(missionRankExplanation(injured),/10 puntos de salud normalizada/);
 const slow=missionReport({...state,playerShots:1,time:150,agents:[{hp:20},{hp:20}]});
 assert.equal(slow.rank,'C');assert.match(missionRankExplanation(slow),/máximo teórico es 800 puntos/);
 assert.doesNotMatch(missionRankExplanation(missionReport(state)),/máximo teórico/);
});
