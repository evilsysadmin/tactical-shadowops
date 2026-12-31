import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {missionReport} from '../src/report.js';
import {XP,XP_ACTION_LIMITS,RANKS,rankFor,missionExperience,applyMission,applyCareer,readCareer,writeCareer,operativeCareer,CAREER_KEY,serviceDecorations,SERVICE_DECORATIONS} from '../src/career.js';
const memory=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),m};};
function won(){const g=makeSim(MAP);g.state.guards=[];g.state.paused=false;Object.assign(g.state.agents[1],g.objective);g.tick(.01);g.state.agents.forEach(a=>Object.assign(a,g.exit));g.tick(.01);assert.equal(g.state.phase,'won');return g;}

test('ranks are ordered thresholds with next-rank information',()=>{
 assert.equal(rankFor(0).name,'Recluta');assert.equal(rankFor(-5).name,'Recluta');assert.equal(rankFor(NaN).xp,0);
 assert.equal(rankFor(99).name,'Recluta');assert.equal(rankFor(100).name,'Agente');assert.equal(rankFor(100).next,250);
 const top=rankFor(5000);assert.equal(top.name,RANKS.at(-1).name);assert.equal(top.next,null);
});
test('clean extraction credits success, stealth and only the actual carrier',()=>{
 const g=won(),report=missionReport(g.state);assert.ok(report.clean);assert.ok(report.ghost);
 const vega=missionExperience(g.state,0,report),echo=missionExperience(g.state,1,report);
 assert.equal(vega.total,XP.deployment+XP.success+XP.clean+XP.ghost);
 assert.equal(echo.total,vega.total+XP.carrier);
 assert.equal(missionExperience(g.state,5,report),null);
});
test('failed operation credits deployment and real neutralizations, never success',()=>{
 const s=makeSim(MAP,{mode:'turns'});s.state.combatRollSeed=11848;s.state.agents[0].x=2.5;s.state.agents[0].y=4.5;s.state.guards[0].hp=40;
 assert.ok(s.attack(0,'burst'));assert.equal(s.state.agents[0].record.neutralizations,1);
 s.state.agents[1].hp=0;s.state.phase='lost';
 const report=missionReport(s.state),{career,gains}=applyMission({},s.state,report);
 assert.equal(gains[0].xp,XP.deployment+XP.neutralization);assert.equal(gains[1].xp,XP.deployment);
 assert.equal(career.Vega.missions,1);assert.equal(career.Vega.successes,0);assert.equal(career.Vega.neutralizations,1);assert.equal(career.Vega.damageDealt,40);assert.equal(career.Vega.shots,2);
});
test('active missions award nothing and input career is never mutated',()=>{
 const s=makeSim(MAP),before={Vega:{missions:2,xp:90}};
 const out=applyMission(before,s.state,missionReport(s.state));assert.equal(out.career,before);assert.deepEqual(out.gains,[]);
 const g=won(),{career,gains}=applyMission(before,g.state,missionReport(g.state));
 assert.deepEqual(before,{Vega:{missions:2,xp:90}});assert.equal(career.Vega.missions,3);assert.equal(career.Vega.xp,90+gains[0].xp);
 assert.ok(gains[0].promoted);assert.equal(gains[0].rank,'Agente');assert.equal(gains[1].promoted,false);
});
test('career storage is versioned, sanitized and fails safely',()=>{
 const st=memory();assert.deepEqual(readCareer(st),{});
 const g=won(),{career}=applyMission({},g.state,missionReport(g.state));
 assert.ok(writeCareer(st,career));assert.deepEqual(readCareer(st),career);
 st.setItem(CAREER_KEY,JSON.stringify({version:2,operatives:career}));assert.deepEqual(readCareer(st),{});
 st.setItem(CAREER_KEY,'{broken');assert.deepEqual(readCareer(st),{});
 st.setItem(CAREER_KEY,JSON.stringify({version:1,operatives:{Vega:{xp:-4,missions:1.5,shots:'9',clean:2}}}));
 assert.deepEqual(readCareer(st).Vega,{...operativeCareer({},'Vega'),clean:2});
 assert.equal(writeCareer({setItem(){throw new Error('quota');}},career),false);assert.deepEqual(readCareer(null),{});
});
import {skillsFromTotals,detectionFactor,medkitHealing,SKILL_CAP} from '../src/skills.js';
test('skills grow with actual use, are capped and neutral for recruits',()=>{
 assert.deepEqual(skillsFromTotals({}),{resistance:50,marksmanship:50,stealth:50,medicine:50,intelligence:50});
 assert.deepEqual(skillsFromTotals({shots:12,neutralizations:2,clean:1,successes:1,healing:30,damageTaken:35,doors:7}),{resistance:52,marksmanship:53,stealth:52,medicine:52,intelligence:52});
 assert.equal(skillsFromTotals({shots:1e6}).marksmanship,SKILL_CAP);
 assert.equal(detectionFactor({stealth:50}),1);assert.equal(medkitHealing({medicine:50}),30);
 assert.ok(detectionFactor({stealth:80})<1);assert.equal(medkitHealing({medicine:80}),36);
});
test('veteran skills change preview and commit identically, recruits match baseline',()=>{
 const setup=career=>{const s=makeSim(MAP,{mode:'turns'});s.state.combatRollSeed=11848;applyCareer(s,career);s.state.agents[0].x=2.5;s.state.agents[0].y=4.5;return s;};
 const rookie=setup({}),vet=setup({Vega:{shots:180}});
 assert.equal(vet.state.agents[0].skills.marksmanship,80);assert.equal(vet.state.agents[1].skills.marksmanship,50);
 const base=rookie.previewAttack(0),pre=vet.previewAttack(0);assert.ok(pre.hitChance>base.hitChance);assert.equal(pre.damage,base.damage);
 const hp=vet.state.guards[0].hp;assert.ok(vet.attack(0));assert.equal(hp-vet.state.guards[0].hp,vet.state.agents[0].record.damageDealt);
 assert.equal(vet.state.agents[0].record.damageDealt,50);
 const medic=setup({Vega:{healing:450}});medic.state.agents[0].hp=40;assert.equal(medic.previewMedkit(0).healing,30+Math.floor((Math.min(SKILL_CAP,80)-50)/5));
});
test('a mission teaches nothing by itself; it says what was practised',()=>{
 const g=won(),{gains}=applyMission({Vega:{successes:0,clean:0}},g.state,missionReport(g.state));
 assert.deepEqual(gains[0].practised,['Sigilo']);assert.equal(gains[0].skills.stealth,50);
});
import {maxHealth,techFactor} from '../src/skills.js';
test('Resistencia raises max health and Medicina heals up to it; report stays normalized',()=>{
 const s=makeSim(MAP,{mode:'turns'});applyCareer(s,{Vega:{damageTaken:600}});const a=s.state.agents[0];
 assert.equal(a.skills.resistance,80);assert.equal(a.maxHp,130);assert.equal(a.hp,130);assert.equal(s.state.agents[1].maxHp,100);
 a.hp=120;assert.equal(s.previewMedkit(0).healing,10);
 s.state.phase='won';assert.equal(missionReport(s.state).health,Math.round(100*120/130)+100);
 assert.equal(maxHealth({}),100);assert.equal(techFactor({intelligence:80}),1.3);
});
test('Inteligencia credits operated doors and opens doors faster',()=>{
 const time=career=>{const g=makeSim(MAP);applyCareer(g,career);g.state.guards=[];g.select(0);assert.ok(g.order(4.5,8.5));g.state.paused=false;const door=g.doorAt(4,6);let t=0;while(!door.open&&t<20){g.tick(.02);t+=.02;}assert.ok(door.open);return {t,g};};
 const rookie=time({}),tech=time({Vega:{doors:90}});
 assert.ok(tech.t<rookie.t);assert.equal(rookie.g.state.agents[0].record.doors,1);
 const m=makeSim(MAP,{mode:'turns'});m.state.agents[0].x=4.5;m.state.agents[0].y=5.5;m.select(0);assert.ok(m.interactDoor(4,6));assert.equal(m.state.agents[0].record.doors,1);assert.equal(m.state.agents[1].record.doors,0);
});
import {PERKS,perksForRank} from '../src/perks.js';
test('each rank unlocks one deterministic perk applied to preview and commit',()=>{
 assert.deepEqual(perksForRank(0),[]);assert.deepEqual(perksForRank(4),PERKS.map(p=>p.id));
 const setup=xp=>{const s=makeSim(MAP,{mode:'turns'});applyCareer(s,{Vega:{xp}});return s;};
 const rookie=setup(0),elite=setup(900),r=rookie.state.agents[0],e=elite.state.agents[0];
 assert.deepEqual(r.perks,[]);assert.equal(r.apMax,6);assert.equal(r.ap,6);
 assert.equal(e.apMax,7);assert.equal(e.ap,7);assert.equal(elite.state.agents[1].apMax,6);
 // Recarga rápida: 1 AP instead of 2.
 for(const s of [rookie,elite]){const a=s.state.agents[0];a.loadout.magazine=1;}
 assert.equal(rookie.previewReload(0).ap,2);assert.equal(elite.previewReload(0).ap,1);
 // Ojo de halcón: +1 u range on attack previews.
 for(const s of [rookie,elite]){const a=s.state.agents[0],g=s.state.guards[0];a.loadout.magazine=a.loadout.magazine||12;Object.assign(a,{x:g.x-5.5,y:g.y});s.state.guards=[g];}
 assert.equal(elite.previewAttack(0)?.optimal,rookie.previewAttack(0)?.optimal+1);
 // Fantasma: crouched routes cost like standing ones.
 const ghost=s=>{s.state.guards=[];const a=s.state.agents[0];a.x=2.5;a.y=1.5;a.crouch=true;return s.previewMove(5.5,1.5).ap;};
 assert.ok(ghost(setup(0))>ghost(setup(900)));
 // Iniciativa restores 7 AP each round.
 elite.state.agents[0].ap=0;elite.state.turn.stage='enemy';elite.state.turn.remaining=0;elite.tick(.01);assert.equal(elite.state.agents[0].ap,7);
});
test('promotion reports newly unlocked perks',()=>{
 const g=won(),{gains}=applyMission({Vega:{xp:95}},g.state,missionReport(g.state));
 assert.ok(gains[0].promoted);assert.deepEqual(gains[0].unlocked,['Recarga rápida']);assert.deepEqual(gains[1].unlocked,[]);
});

test('trained Medicina improves revival preview and actual recovered HP, while recruits stay at 35',()=>{
 for(const [career,expected,mode] of [[{},35,'turns'],[{Vega:{healing:450}},41,'turns'],[{Vega:{healing:450}},41,'realtime']]){
  const s=makeSim(MAP,{mode});applyCareer(s,career);
  const [a,t]=s.state.agents;Object.assign(a,{x:2.5,y:1.5});Object.assign(t,{x:3.5,y:1.5,hp:0,downed:true,bleed:2});
  const before=a.loadout.medkits,ap=a.ap;
  const plan=s.previewRevive(0);assert.ok(plan.ok,JSON.stringify(plan));assert.equal(plan.hp,expected);
  assert.ok(s.revive(0));assert.equal(t.hp,expected);assert.equal(t.downed,false);assert.equal(a.record.healing,expected);assert.equal(a.loadout.medkits,before-1);
  if(mode==='turns')assert.equal(a.ap,ap-plan.ap);
 }
});
test('revival preview and medicine XP credit are bounded by the recipient max HP',()=>{
 const s=makeSim(MAP,{mode:'turns'});applyCareer(s,{Vega:{healing:450}});
 const [a,t]=s.state.agents;Object.assign(a,{x:2.5,y:1.5});Object.assign(t,{x:3.5,y:1.5,maxHp:39,hp:0,downed:true,bleed:2});
 assert.equal(s.previewRevive(0).hp,39);assert.ok(s.revive(0));assert.equal(t.hp,39);assert.equal(a.record.healing,39);
});

test('trained stealth makes takedown noise smaller without altering the recruit baseline',()=>{
 for(const [career,radius,heard] of [[{},1.6,true],[{Vega:{clean:15}},1.12,false]]){
  const s=makeSim(MAP,{mode:'turns'});s.state.combatRollSeed=11848;applyCareer(s,career);
  const a=s.state.agents[0];Object.assign(a,{x:2.5,y:1.5});
  const [target,witness]=s.state.guards;
  Object.assign(target,{x:3.5,y:1.5,angle:0,mode:'patrol',engaged:false});
  Object.assign(witness,{x:4,y:1.5,angle:0,mode:'patrol',engaged:false});
  s.state.guards=[target,witness];
  const plan=s.previewTakedown(0);assert.ok(plan.ok,JSON.stringify(plan));
  assert.ok(Math.abs(plan.noiseRadius-radius)<1e-9);
  assert.ok(s.takedown(0));assert.equal(target.hp,0);
  const event=s.state.noises.at(-1);assert.equal(event.kind,'takedown');assert.equal(event.radius,plan.noiseRadius);
  assert.equal(witness.mode==='investigate',heard);
 }
});

test('real takedowns are practice for only the operative performing them and survive career storage',()=>{
 const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0],g=s.state.guards[0];
 Object.assign(a,{x:2.5,y:1.5});
 Object.assign(g,{x:3.5,y:1.5,angle:0,mode:'patrol',engaged:false});
 s.state.guards=[g];
 assert.ok(s.takedown(0));assert.equal(a.record.takedowns,1);
 assert.deepEqual(applyMission({},s.state,missionReport(s.state)).gains,[]);
 s.state.phase='failed';
 const {career,gains}=applyMission({},s.state,missionReport(s.state));
 assert.equal(career.Vega.takedowns,1);assert.equal(career.Echo.takedowns,0);
 assert.equal(gains[0].skills.stealth,50);assert.deepEqual(gains[1].practised.includes('Cuerpo a cuerpo'),false);
 assert.ok(gains[0].practised.includes('Sigilo')&&gains[0].practised.includes('Cuerpo a cuerpo'));
 const st=memory();assert.ok(writeCareer(st,career));
 const next=makeSim(MAP,{mode:'turns'});applyCareer(next,readCareer(st));
 assert.equal(next.state.agents[0].skills.stealth,50);assert.ok(readCareer(st).Vega.practised.includes('stealth'));
 assert.equal(next.state.agents[1].skills.stealth,50);
});
test('legacy careers keep their previous skill level and never infer historic takedowns',()=>{
 const st=memory();st.setItem(CAREER_KEY,JSON.stringify({version:1,operatives:{Vega:{clean:3,successes:4,neutralizations:10},Echo:{takedowns:-2}}}));
 const career=readCareer(st);
 assert.equal(career.Vega.takedowns,0);assert.equal(career.Echo.takedowns,0);
 assert.equal(skillsFromTotals(career.Vega).stealth,58);
 assert.equal(skillsFromTotals({takedowns:1000}).stealth,SKILL_CAP);
 assert.equal(skillsFromTotals({takedowns:1.5}).stealth,50);
 assert.equal(skillsFromTotals({neutralizations:5}).stealth,50);
});

test('service records credit real revivals to the rescuer, not the recipient',()=>{
 const s=makeSim(MAP,{mode:'turns'}),[a,t]=s.state.agents;
 Object.assign(a,{x:2.5,y:1.5});Object.assign(t,{x:3.5,y:1.5,hp:0,downed:true,bleed:2});
 assert.ok(s.revive(0));assert.equal(a.record.revives,1);
 assert.deepEqual(applyMission({},s.state,missionReport(s.state)).gains,[]);
 s.state.phase='failed';
 const {career}=applyMission({},s.state,missionReport(s.state));
 assert.equal(career.Vega.revives,1);assert.equal(career.Echo.revives,0);
 const st=memory();assert.ok(writeCareer(st,career));assert.equal(readCareer(st).Vega.revives,1);
});
test('carried extraction credit requires successful extraction and a real carried teammate',()=>{
 const s=makeSim(MAP),[a,t]=s.state.agents;
 s.state.guards=[];Object.assign(a,s.exit);Object.assign(t,{...s.exit,hp:0,downed:true,bleed:20});
 assert.ok(s.carry(0));assert.ok(s.carry(0));assert.ok(s.carry(0));
 s.state.carrier=0;s.state.paused=false;s.tick(.01);
 assert.equal(s.state.phase,'won');
 const {career}=applyMission({},s.state,missionReport(s.state));
 assert.equal(career.Vega.carryExtractions,1);assert.equal(career.Echo.carryExtractions,0);
 s.state.phase='failed';assert.equal(applyMission({},s.state,missionReport(s.state)).career.Vega.carryExtractions,0);
 s.state.phase='won';t.carriedBy=null;assert.equal(applyMission({},s.state,missionReport(s.state)).career.Vega.carryExtractions,0);
 assert.equal(operativeCareer({Vega:{revives:-1,carryExtractions:2.5}},'Vega').revives,0);
 assert.equal(operativeCareer({Vega:{revives:-1,carryExtractions:2.5}},'Vega').carryExtractions,0);
});

test('service decorations have exact thresholds and use sanitized historical totals',()=>{
 assert.deepEqual(serviceDecorations({}),[]);
 for(const d of SERVICE_DECORATIONS){
  const totals=d.stat==='bestStandingStreak'?{successes:d.threshold}:{};
  assert.equal(serviceDecorations({...totals,[d.stat]:d.threshold-1}).some(x=>x.id===d.id),false);
  assert.equal(serviceDecorations({...totals,[d.stat]:d.threshold}).some(x=>x.id===d.id),true);
  assert.equal(serviceDecorations({...totals,[d.stat]:String(d.threshold)}).some(x=>x.id===d.id),false);
 }
});
test('a completed real takedown unlocks a decoration only for its operative and only once',()=>{
 const s=makeSim(MAP,{mode:'turns'}),[a]=s.state.agents,g=s.state.guards[0];
 Object.assign(a,{x:2.5,y:1.5});Object.assign(g,{x:3.5,y:1.5,angle:0,mode:'patrol',engaged:false});s.state.guards=[g];
 assert.ok(s.takedown(0));s.state.phase='failed';
 const out=applyMission({Vega:{takedowns:9}},s.state,missionReport(s.state));
 assert.deepEqual(out.gains[0].decorations.map(d=>d.id),['silent-service']);assert.deepEqual(out.gains[1].decorations,[]);
 const st=memory();assert.ok(writeCareer(st,out.career));
 assert.deepEqual(serviceDecorations(readCareer(st).Vega).map(d=>d.id),['silent-service']);
 const next=makeSim(MAP);next.state.phase='failed';
 assert.deepEqual(applyMission(readCareer(st),next.state,missionReport(next.state)).gains[0].decorations,[]);
});

test('replacement service identity never inherits the previous callsign career',()=>{
 const old={Vega:{xp:900,missions:50},Echo:{xp:100,missions:5}},s=makeSim(MAP);
 s.state.agents[0].serviceId='op-recruit-1';applyCareer(s,old);
 assert.equal(operativeCareer(old,s.state.agents[0]).xp,0);assert.equal(s.state.agents[0].perks.length,0);
 s.abortMission();const result=applyMission(old,s.state,missionReport(s.state),'Replacement');
 assert.equal(result.career.Vega.xp,900);assert.equal(result.career['op-recruit-1'].xp,XP.deployment);assert.equal(result.career['op-recruit-1'].missions,1);
 assert.equal(result.career.Echo.missions,6);
 const st=memory();assert.ok(writeCareer(st,result.career));assert.equal(operativeCareer(readCareer(st),s.state.agents[0]).xp,XP.deployment);
 s.state.agents[0].serviceId='Echo';assert.equal(applyMission(old,s.state,missionReport(s.state)).career,old);
 s.state.agents[0].serviceId='__proto__';assert.equal(applyMission(old,s.state,missionReport(s.state)).career,old);
});

 test('action XP has a per-operation ceiling while stealth remains rewarding',()=>{
  const state={agents:[{hp:100,record:{neutralizations:30,hacks:20}}],guards:[]};
  const result=missionExperience(state,0,{success:true,clean:true,ghost:true});
  assert.equal(result.total,XP.deployment+XP.success+XP.clean+XP.ghost+XP.neutralization*XP_ACTION_LIMITS.neutralization+XP.hack*XP_ACTION_LIMITS.hack);
  assert.equal(missionExperience({...state,agents:[{hp:100,record:{}}]},0,{success:true,clean:true,ghost:true}).total,60);
 });
