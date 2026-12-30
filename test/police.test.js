import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assetUrl} from '../src/assetUrl.js';
import {crewIdleTargets} from '../src/directionalIdle.js';
import {makeSim} from '../src/sim.js';
import {levelById,makeLevel,LEVELS} from '../src/levels.js';
import {siteCivilians} from '../src/civilians.js';
import {POLICE_GANG,callPolice,policeCountdown,policeGuards,policeOutcome,policeResponse} from '../src/police.js';
import {squadObservesGuard} from '../src/guardKnowledge.js';
import {threatAssessment} from '../src/briefingView.js';
import {POLICE_BARKS,barkFor} from '../src/barks.js';
import {heatGain,HEAT_MOST} from '../src/heat.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
const open=(id,extra={})=>makeLevel(levelById(id),makeSim,{mode:'turns',encounterTier:'private',encounterSeed:7,civilians:siteCivilians(id,{seed:5}),...extra});
const spin=(sim,n=400)=>{for(let i=0;i<n&&!(sim.state.turn.stage==='player'&&i>3);i++)sim.tick(.05);};
const LAWFUL=LEVELS.filter(l=>policeResponse(l.id)!==null);
test('only lawful places have police, waiting where nobody sees them',()=>{
 assert.ok(LAWFUL.length>=5);for(const id of ['biker-club-v1','docks-v1','desert-town-v1','radio-station-v1','warehouse-v1'])assert.equal(open(id).state.police,undefined,id);
 for(const l of LAWFUL){const s=open(l.id).state,cops=policeGuards(s);assert.equal(cops.length,POLICE_GANG);assert.ok(cops.every(g=>g.outside&&g.profile.id==='police'&&g.inventory),l.id);assert.equal(s.guards.length,l.patrols.length+POLICE_GANG);}
 assert.equal(open('hotel-v1',{mode:'realtime'}).state.police,undefined);
});
test('until they arrive there is nothing to aim at',()=>{
 for(const l of LAWFUL){const sim=open(l.id),s=sim.state;for(let i=s.police.from;i<s.guards.length;i++){assert.equal(sim.previewAttack(i),null);assert.ok(!sim.previewStrike?.(i));assert.ok(!sim.previewBrawl?.(i));assert.equal(squadObservesGuard(sim,s.guards[i]),false,l.id);}}
});
test('called once, they come through the front door in every lawful place and look for the squad',()=>{
 for(const l of LAWFUL){
  const sim=open(l.id),s=sim.state,cops=policeGuards(s);for(const a of s.agents)a.hidden=null;
  // The squad has moved on from the entrance.
  const far=[...s.guards.filter(g=>!g.outside)].sort((a,b)=>Math.hypot(b.x-l.exit.x,b.y-l.exit.y)-Math.hypot(a.x-l.exit.x,a.y-l.exit.y));for(const g of far)g.hp=0;
  s.agents.forEach((a,i)=>{a.x=far[i].x;a.y=far[i].y;a.hp=a.maxHp=9999;});
  assert.equal(callPolice(s),'called');assert.equal(callPolice(s),null);assert.match(policeCountdown(s),/POLICÍA · \d/);assert.equal(policeOutcome(s),'called');
  for(let r=0;r<policeResponse(l.id);r++){assert.ok(cops.every(g=>g.outside));sim.endTurn();spin(sim);}
  assert.equal(policeOutcome(s),'arrived',l.id);assert.equal(policeCountdown(s),'POLICÍA DENTRO');
  assert.ok(cops.every(g=>!g.outside&&Number.isFinite(g.x)&&g.x>=1),l.id);assert.equal(new Set(cops.map(g=>g.x.toFixed(1)+g.y.toFixed(1))).size,POLICE_GANG);
  assert.ok(cops.some(g=>g.route.length||g.engaged||g.mode==='combat'),l.id+' they move');
 }
});
test('a loud shot rings the police; a suppressed one does not',()=>{
 const shoot=accessory=>{const sim=open('hotel-v1'),s=sim.state,[a]=s.agents,g=s.guards[0];s.selected=0;a.loadout.slots.primary={weapon:'glock17',magazine:10,reserve:0,...(accessory?{accessory}:{})};let ok=false;
  for(const [dx,dy] of [[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]]){a.x=g.x+dx;a.y=g.y+dy;if(sim.previewAttack(0)?.ok&&sim.attack(0)){ok=true;break;}}
  assert.ok(ok,'shot fired');return s;};
 assert.equal(policeOutcome(shoot(null)),'called');assert.equal(policeOutcome(shoot('suppressor')),null);
});
test('a save keeps them on their way, and older saves gain them',()=>{
 const sim=open('bank-v1');callPolice(sim.state);const snap=JSON.parse(JSON.stringify(sim.snapshot())),back=open('bank-v1');assert.equal(back.restore(snap),true);assert.equal(back.state.police.left,policeResponse('bank-v1'));
 const old=JSON.parse(JSON.stringify(open('bank-v1').snapshot()));old.state.guards.splice(-POLICE_GANG);delete old.state.police;const later=open('bank-v1');assert.equal(later.restore(old),true);assert.equal(policeGuards(later.state).length,POLICE_GANG);assert.ok(policeGuards(later.state).every(g=>g.outside));
 const bad=JSON.parse(JSON.stringify(snap));bad.state.police.from=0;assert.equal(open('bank-v1').restore(bad),false);
});
test('the client mentions the police without counting them, and they speak like police',()=>{
 const bank=threatAssessment(open('bank-v1').state),club=threatAssessment(open('biker-club-v1').state);assert.match(bank.note,/policía/);assert.doesNotMatch(club.note,/policía/);
 const with_=open('hotel-v1').state,n=with_.police.from;assert.equal(bank.guards.level>=1,true);assert.equal(threatAssessment(with_).guards.level,n<=3?1:n<=5?2:3);
 for(const kind of ['combat','investigate','suspect'])for(let i=0;i<4;i++)assert.ok(POLICE_BARKS[kind].includes(barkFor('patrol',kind,i,'police')));
});
test('trading shots with the police leaves the town at its hottest',()=>{
 const job=SIDE_JOBS.find(j=>j.scenario==='hotel-v1'),report={compromised:true,shots:3};assert.equal(heatGain(job,{...report,police:'arrived'}),HEAT_MOST);assert.ok(heatGain(job,{...report,police:'called'})>heatGain(job,report));
});
test('every rival face in the order strip is asked for where the drawings are published',()=>{
 const src=readFileSync(new URL('../src/initiativeStrip.js',import.meta.url),'utf8');assert.match(src,/assetUrl\(e\.art\)/);
 for(const t of crewIdleTargets('/art/enemies'))assert.match(assetUrl(t.url,true),/^https:/,t.key);
});
