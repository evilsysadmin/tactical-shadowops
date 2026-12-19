import test from 'node:test';
import assert from 'node:assert/strict';
import {briefingSummary,drawBriefingMap,knownMapContacts,reconPlanLayout} from '../src/briefingView.js';
import {makeOperation} from '../src/operation.js';
import {makeWarehouse} from '../src/warehouse.js';
test('briefing describes actual objective and extraction metadata for both scenarios',()=>{for(const sim of [makeOperation(0,{mode:'turns'}),makeOperation(4821,{mode:'turns',extraction:'alternate',security:'reinforced'}),makeWarehouse({mode:'realtime'})]){const r=briefingSummary(sim);assert.ok(r.objective.includes(sim.operation.room));assert.ok(r.extraction.includes(sim.operation.exitRoom));const n=sim.state.guards.length;assert.equal(r.threat.guards.level,n<=3?1:n<=5?2:3);assert.equal(!!r.optional,!!sim.state.intel);if(sim.state.intel)assert.ok(r.optional.includes(sim.state.intel.room));assert.equal(r.kits.length,2);}});
test('briefing updates only actual assigned gear and reports empty slot',()=>{const s=makeOperation(0,{mode:'turns'});assert.match(briefingSummary(s).kits[0],/Sin secundaria/);assert.ok(s.armoryEquip(0,'primary','mp5'));assert.match(briefingSummary(s).kits[0],/HK MP5 · Glock 18/);assert.match(briefingSummary(s).kits[1],/Sin secundaria/);});
import {makeLab} from '../src/lab.js';
import {applyCareer} from '../src/career.js';
test('briefing rates the threat without inventorying the building',()=>{
 const be=makeOperation(0,{mode:'turns'}),lab=makeLab(),wh=makeWarehouse();
 for(const sim of [be,lab,wh]){const r=briefingSummary(sim);assert.ok(r.threat.security.level>=1);assert.doesNotMatch(r.security,/\d/);
  for(const room of [...sim.state.security.terminals,...sim.state.security.computers,...sim.state.security.alarms].map(t=>t.room))assert.ok(!r.security.includes(room),room);}
 assert.equal(briefingSummary(be).threat.security.label,'Reforzada');assert.equal(briefingSummary(wh).threat.security.label,'Avanzada');
 const quiet=makeOperation(0);quiet.state.security={sensors:[],terminals:[],computers:[],locks:[],alarms:[]};assert.deepEqual([briefingSummary(quiet).threat.security.level,briefingSummary(quiet).security],[0,'']);
});
test('briefing shows each operative standing, skills and perks',()=>{
 const be=makeOperation(0,{mode:'turns'});assert.deepEqual(briefingSummary(be).service,['Recluta · 100 HP · 100 XP para Agente · Próximo perk: Recarga rápida','Recluta · 100 HP · 100 XP para Agente · Próximo perk: Recarga rápida']);assert.deepEqual(briefingSummary(be).perks,[[],[]]);
 const career={Vega:{xp:260,shots:60,damageTaken:100}};applyCareer(be,career);const r=briefingSummary(be,career);
 assert.equal(r.service[0],'Especialista · 105 HP · 240 XP para Veterano · Próximo perk: Iniciativa');assert.equal(r.skills[0].find(k=>k.id==='marksmanship').value,60);assert.equal(r.skills[0].length,5);
 assert.deepEqual(r.perks[0].map(p=>p.name),['Recarga rápida','Ojo de halcón']);
});

test('briefing equipment reflects each operative actual consumables',()=>{
 const s=makeOperation(0,{mode:'turns'});s.state.agents[0].loadout.medkits=0;
 const r=briefingSummary(s);assert.match(r.kits[0],/Botiquines: 0$/);assert.match(r.kits[1],/Botiquines: 1$/);
});
test('reconnaissance blueprint is independent of live actor positions and facing',()=>{
 for(const sim of [makeOperation(0),makeWarehouse(),makeLab()]){
  function trace(){
   const calls=[];const ctx=new Proxy({},{
    get(_target,key){if(key==='measureText')return text=>({width:text.length*6});return (...args)=>calls.push([key,...args]);},
    set(_target,key,value){calls.push([key,value]);return true;}
   });
   const canvas={clientWidth:640,getContext:()=>ctx};assert.ok(drawBriefingMap(canvas,sim));return calls;
  }
  const original=trace();for(const a of [...sim.state.agents,...sim.state.guards]){a.x+=.37;a.y-=.21;a.angle+=1.3;a.hp=1;a.exposure=1;}
  assert.deepEqual(trace(),original);assert.equal(original.filter(c=>c[0]==='arc').length,4,'only objective and extraction markers');
 }
});

test('briefing training progress reflects committed individual practice and caps',()=>{
 const s=makeOperation(0,{mode:'turns'});
 const career={Vega:{shots:8,damageTaken:19,healing:14,doors:2,takedowns:1},Echo:{shots:10000}};
 applyCareer(s,career);
 const r=briefingSummary(s,career),get=(i,id)=>r.skills[i].find(k=>k.id===id);
 assert.deepEqual(get(0,'marksmanship').progress,{earned:2,required:6,next:52,maxed:false});
 assert.deepEqual(get(0,'resistance').progress,{earned:19,required:20,next:51,maxed:false});
 assert.deepEqual(get(0,'medicine').progress,{earned:14,required:15,next:51,maxed:false});
 assert.deepEqual(get(0,'intelligence').progress,{earned:2,required:3,next:51,maxed:false});
 assert.deepEqual(get(0,'stealth').progress,{earned:0,required:2,next:52,maxed:false});
 assert.deepEqual(get(1,'marksmanship').progress,{earned:6,required:6,next:null,maxed:true});
 assert.deepEqual(get(1,'medicine').progress,{earned:0,required:15,next:51,maxed:false});
});

test('briefing recommends actual comparative advantages without breaking ties or revealing devices',()=>{
 const s=makeOperation(0,{mode:'turns'}),[a,b]=s.state.agents;
 assert.equal(briefingSummary(s).advice,'');
 a.skills.intelligence=64;assert.equal(briefingSummary(s).advice,'');
 a.skills.intelligence=65;assert.match(briefingSummary(s).advice,/Vega.*2 AP/);
 s.state.security={};assert.equal(briefingSummary(s).advice,'');
 b.skills.stealth=70;assert.match(briefingSummary(s).advice,/Echo.*exposición/);
 b.skills.stealth=50;a.skills.medicine=80;
 assert.match(briefingSummary(s).advice,/Vega.*41 HP/);
 a.loadout.medkits=0;assert.match(briefingSummary(s).advice,/Echo.*botiquín/);
 b.loadout.medkits=0;assert.match(briefingSummary(s).advice,/No hay botiquines/);
});
test('realtime advice reflects faster hacking even below the AP threshold',()=>{
 const s=makeOperation(0,{mode:'realtime'});s.state.agents[1].skills.intelligence=60;
 assert.match(briefingSummary(s).advice,/Echo.*2\.18 s/);
});

test('live known plan includes allies and currently observed contacts only',()=>{
 const a={x:2,y:2,name:'Vega',hp:100},b={x:4,y:2,name:'Echo',hp:100},g={x:3,y:2,hp:100,weapon:'hidden-data'},body={x:3,y:3,hp:0},hidden={x:7,y:2,hp:100};
 const sim={w:20,h:13,state:{agents:[a,b],guards:[g,body,hidden]},sight:(_a,p)=>p!==hidden,smokeBlocks:()=>false};
 const before=JSON.stringify(sim.state);
 assert.deepEqual(knownMapContacts(sim),[{x:2,y:2,kind:'ally',label:'Vega'},{x:4,y:2,kind:'ally',label:'Echo'},{x:3,y:2,kind:'hostile'},{x:3,y:3,kind:'body'}]);
 assert.equal(JSON.stringify(sim.state),before);
 sim.smokeBlocks=()=>true;assert.equal(knownMapContacts(sim).length,2);
});
test('known plan drawing never changes when an unobserved patrol moves',()=>{
 const sim=makeOperation(0,{mode:'turns'});
 const originalSight=sim.sight;sim.sight=()=>false;
 const trace=()=>{const calls=[],ctx=new Proxy({},{get(_t,k){if(k==='measureText')return t=>({width:t.length*6});return (...args)=>calls.push([k,...args]);},set(_t,k,v){calls.push([k,v]);return true;}});
  assert.ok(drawBriefingMap({clientWidth:360,getContext:()=>ctx},sim,{}, {live:true}));return calls;};
 const before=trace();
 for(const g of sim.state.guards){g.x+=.2;g.y+=.1;g.angle+=1;}
 assert.deepEqual(trace(),before);
 assert.ok(before.some(c=>c[0]==='fillText'&&c[1]==='Vega'));
 sim.sight=originalSight;
});

test('live map follows the dossier carrier, then marks the dropped dossier',()=>{
 const sim=makeOperation(0,{mode:'turns'});
 const original=[sim.objective.x,sim.objective.y];
 const labels=live=>{
  const calls=[],ctx=new Proxy({},{get(_t,k){if(k==='measureText')return t=>({width:t.length*6});return (...args)=>calls.push([k,...args]);},set(){return true;}});
  assert.ok(drawBriefingMap({clientWidth:360,getContext:()=>ctx},sim,{}, {live}));
  return calls.filter(c=>c[0]==='fillText');
 };
 const xOf=(calls,label)=>calls.find(c=>c[1]===label)?.[2];
 assert.equal(xOf(labels(true),'OBJETIVO'),original[0]*28);
 sim.state.carrier=0;
 sim.state.agents[0].x=4.5;
 assert.equal(xOf(labels(true),'EXPEDIENTE'),4.5*28);
 assert.equal(xOf(labels(true),'OBJETIVO'),undefined);
 assert.ok(labels(false).some(c=>c[1]==='OBJETIVO'),'static plan retains the original target rather than following the carrier');
 sim.state.agents[0].x=7.5;
 assert.equal(xOf(labels(true),'EXPEDIENTE'),7.5*28);
 sim.state.carrier=null;sim.objective.x=7.5;
 assert.equal(xOf(labels(true),'OBJETIVO'),7.5*28);
 assert.equal(xOf(labels(true),'EXPEDIENTE'),undefined);
});

test('live objective label stays on the plan near either edge without moving the pin',()=>{
 const sim=makeOperation(0,{mode:'turns'}),carrier=sim.state.agents[0];
 sim.state.carrier=0;
 for(const x of [.5,sim.w-.5]){
  carrier.x=x;carrier.y=.5;
  const calls=[],ctx=new Proxy({},{get(_t,k){if(k==='measureText')return t=>({width:t.length*6});return (...args)=>calls.push([k,...args]);},set(){return true;}});
  assert.ok(drawBriefingMap({clientWidth:360,getContext:()=>ctx},sim,{}, {live:true}));
  const index=calls.findIndex(c=>c[0]==='fillText'&&c[1]==='EXPEDIENTE');
  assert.ok(index>0);
  const [op,left,top,width,height]=calls[index-1],W=sim.w*28,H=sim.h*28;
  assert.equal(op,'fillRect');
  assert.ok(left>=0&&top>=0&&left+width<=W&&top+height<=H);
  assert.notEqual(calls[index][2],x*28,'label shifts off the edge');
  assert.ok(calls.some(c=>c[0]==='arc'&&c[1]===x*28&&c[2]===.5*28&&c[3]===28*.42),'pin remains on the operative');
 }
});

test('live map marks only the active living operative, never a group or the static briefing',()=>{
 const sim=makeOperation(0,{mode:'realtime'}),[vega,echo]=sim.state.agents;
 const rings=(live=true)=>{
  const calls=[],ctx=new Proxy({},{get(_t,k){if(k==='measureText')return t=>({width:t.length*6});return (...args)=>calls.push([k,...args]);},set(){return true;}});
  assert.ok(drawBriefingMap({clientWidth:360,getContext:()=>ctx},sim,{}, {live}));
  return calls.filter(c=>c[0]==='arc'&&c[3]===28*.34).map(([,x,y])=>[x,y]);
 };
 const at=p=>[[p.x*28,p.y*28]];
 assert.deepEqual(rings(),at(vega));
 sim.select(1);assert.deepEqual(rings(),at(echo));
 assert.deepEqual(rings(false),[]);
 echo.hp=0;assert.deepEqual(rings(),[]);
 sim.select(-1);assert.deepEqual(rings(),[]);
});

test('recon sheet fits wide, tall and narrow canvases without distorting world geometry',()=>{
 for(const [w,h,W,H] of [[20,13,920,540],[32,23,620,450],[20,13,340,220],[20,13,920,280]]){
  const p=reconPlanLayout(w,h,W,H);
  assert.equal(p.W,W);assert.equal(p.H,H);
  assert.ok(p.x>=0&&p.y>=0&&p.x+p.mapW<=W+.01&&p.y+p.mapH<=H+.01);
  assert.ok(Math.abs(p.mapW/w-p.cell)<1e-8);assert.ok(Math.abs(p.mapH/h-p.cell)<1e-8);
  assert.ok(p.mapW/(W-p.margin*2)>.98||p.mapH/(H-p.header-p.footer-p.margin*2)>.98,'one axis uses the maximum available space');
 }
});
test('recon canvas uses its actual viewport, not a letterboxed intrinsic size',()=>{
 const sim=makeOperation(0),calls=[],ctx=new Proxy({},{get(_t,k){if(k==='measureText')return t=>({width:t.length*6});return (...args)=>calls.push([k,...args]);},set(){return true;}});
 const canvas={clientWidth:920,clientHeight:540,dataset:{},getContext:()=>ctx};
 assert.ok(drawBriefingMap(canvas,sim));assert.equal(canvas.width,920);assert.equal(canvas.height,540);
 assert.equal(canvas.dataset.planLayout,'recon-sheet');
 const p=reconPlanLayout(sim.w,sim.h,920,540);
 const target=calls.filter(c=>c[0]==='arc').at(-4);
 assert.ok(Math.abs(target[1]-sim.objective.x*p.cell)<1e-8&&Math.abs(target[2]-sim.objective.y*p.cell)<1e-8,'target marker is tied to actual plan coordinates');
 assert.ok(calls.some(c=>c[0]==='fillText'&&c[1].includes('TRAZADO TEÓRICO')));
});

test('briefing exposes actual carried-over health rather than maximum HP alone',()=>{
 const sim=makeOperation(0,{mode:'turns'}),[a,b]=sim.state.agents;
 a.hp=55;
 assert.match(briefingSummary(sim).service[0],/55\/100 HP · Recuperación incompleta/);
 assert.doesNotMatch(briefingSummary(sim).service[1],/Recuperación incompleta/);
 a.hp=a.maxHp;
 assert.doesNotMatch(briefingSummary(sim).service[0],/Recuperación incompleta/);
 assert.equal(b.hp,b.maxHp);
});
test('replacement briefing career and training follow service identity, not callsign',()=>{
 const sim=makeOperation(0,{mode:'turns'}),a=sim.state.agents[0];
 a.serviceId='op-recruit-1';
 const career={Vega:{xp:900,shots:10000},'op-recruit-1':{xp:100,shots:8}};
 applyCareer(sim,career);
 const r=briefingSummary(sim,career);
 assert.match(r.service[0],/^Agente · /);
 assert.deepEqual(r.skills[0].find(k=>k.id==='marksmanship').progress,{earned:2,required:6,next:52,maxed:false});
 const fresh=briefingSummary(sim,{Vega:career.Vega});
 assert.match(fresh.service[0],/^Recluta · /);
 assert.equal(fresh.skills[0].find(k=>k.id==='marksmanship').progress.earned,0);
});

import {companionBriefingRemark} from '../src/companionDialogue.js';
test('briefing uses the actual contracted operative name in tactical advice',()=>{
 const sim=makeOperation(0,{mode:'turns'}),[a]=sim.state.agents;
 a.serviceId='merc-marea';sim.state.security={};a.skills.stealth=70;
 assert.match(briefingSummary(sim).advice,/^Marea para explorar/);
});
test('one stable optional line uses reciprocal rescue evidence from the selected pair',()=>{
 const sim=makeOperation(0,{mode:'turns'}),[a,b]=sim.state.agents;
 a.serviceId='merc-marea';
 const career={'merc-marea':{companions:[{serviceId:'Echo',operations:3,successes:2,revivedBy:1,carriedBy:1}]},Echo:{companions:[{serviceId:'merc-marea',operations:3,successes:2,revived:1,carriedOut:1}]}};
 const line=briefingSummary(sim,career).companionRemark;
 assert.equal(line.speaker,'Marea');assert.match(line.text,/Gracias por sacarme.*Echo/);
 assert.deepEqual(companionBriefingRemark([b,a],career),line);
 assert.equal(companionBriefingRemark([a,b],{'merc-marea':career['merc-marea']}),null);
 assert.equal(companionBriefingRemark([a,b],{}),null);
 a.serviceId='Vega';assert.equal(briefingSummary(sim,career).companionRemark,null);
});

test('each contracted operative has a distinct voice grounded in the same corroborated event',()=>{
 const ids=['merc-marea','merc-lince','merc-bruma','merc-sable','merc-brick','merc-lumen'];
 const lines=new Set();
 for(const id of ids){
  const pair=[{name:'Vega',serviceId:id},{name:'Echo',serviceId:'Echo'}];
  const career={[id]:{companions:[{serviceId:'Echo',operations:1,successes:1,revivedBy:1}]},Echo:{companions:[{serviceId:id,operations:1,successes:1,revived:1}]}};
  const line=companionBriefingRemark(pair,career);
  assert.equal(line.speakerId,id);assert.equal(line.priority,2);
  assert.match(line.text,/Echo/);lines.add(line.text);
  assert.deepEqual(companionBriefingRemark([...pair].reverse(),career),line);
  pair[0].serviceId='op-vega-2';
  assert.equal(companionBriefingRemark(pair,career),null);
 }
 assert.equal(lines.size,ids.length);
});

test('live map keeps ally names legible near opposite map edges',()=>{
 const sim=makeOperation(0,{mode:'turns'}),calls=[];
 Object.assign(sim.state.agents[0],{x:.05,y:.05});
 Object.assign(sim.state.agents[1],{x:sim.w-.05,y:sim.h-.05});
 const ctx=new Proxy({},{
  get(_target,key){if(key==='measureText')return text=>({width:text.length*6});return (...args)=>calls.push([key,...args]);},
  set(_target,key,value){calls.push([key,value]);return true;}
 });
 const canvas={clientWidth:360,getContext:()=>ctx};
 assert.ok(drawBriefingMap(canvas,sim,{}, {live:true}));
 const W=sim.w*28,H=sim.h*28;
 for(const [i,name] of ['Vega','Echo'].entries()){
  const idx=calls.findIndex(c=>c[0]==='fillText'&&c[1]===name);
  assert.ok(idx>1);
  const [op,left,top,width,height]=calls[idx-2];
  assert.equal(op,'fillRect');
  assert.ok(left>=0&&top>=0&&left+width<=W&&top+height<=H);
  assert.ok(i===0?top>=sim.state.agents[i].y*28:top+height<=sim.state.agents[i].y*28);
 }
});

test('live map separates adjacent allied names when the opposite side is free',()=>{
 const sim=makeOperation(0,{mode:'turns'}),calls=[];
 Object.assign(sim.state.agents[0],{x:.5,y:2.5,name:'Vanguardia'});
 Object.assign(sim.state.agents[1],{x:1.5,y:2.5,name:'Retaguardia'});
 const ctx=new Proxy({},{
  get(_target,key){if(key==='measureText')return text=>({width:text.length*6});return (...args)=>calls.push([key,...args]);},
  set(_target,key,value){calls.push([key,value]);return true;}
 });
 // Keep landmarks away so this fixture only exercises contact-to-contact overlap.
 const far={x:sim.w-.5,y:sim.h-.5};
 const map=new Proxy(sim,{get:(target,key)=>key==='exit'||key==='objective'?far:Reflect.get(target,key)});
 assert.ok(drawBriefingMap({clientWidth:360,getContext:()=>ctx},map,{}, {live:true}));
 const boxes=['Vanguardia','Retaguardia'].map(name=>{
  const idx=calls.findIndex(c=>c[0]==='fillText'&&c[1]===name);
  assert.ok(idx>1);
  const [op,left,top,width,height]=calls[idx-2];
  assert.equal(op,'fillRect');
  return {left,top,right:left+width,bottom:top+height};
 });
 assert.ok(boxes[0].left<boxes[1].right&&boxes[0].right>boxes[1].left,'fixture requires horizontal overlap');
 assert.ok(boxes[0].top>=boxes[1].bottom,'the second name flips above its marker');
});

test('live map keeps the extraction label readable when an operative approaches it',()=>{
 const sim=makeOperation(0,{mode:'turns'}),calls=[];
 Object.assign(sim.state.agents[0],{x:2.5,y:3});
 Object.assign(sim.state.agents[1],{x:6.5,y:3});
 const map=new Proxy(sim,{get:(target,key)=>key==='exit'?{x:2.5,y:4.5}:Reflect.get(target,key)});
 const ctx=new Proxy({},{
  get(_target,key){if(key==='measureText')return text=>({width:text.length*6});return (...args)=>calls.push([key,...args]);},
  set(_target,key,value){calls.push([key,value]);return true;}
 });
 assert.ok(drawBriefingMap({getContext:()=>ctx},map,{}, {live:true}));
 const boxes=['EXTRACCIÓN','Vega'].map(name=>{
  const idx=calls.findIndex(c=>c[0]==='fillText'&&c[1]===name);
  assert.ok(idx>1);
  const [op,left,top,width,height]=calls[idx-2];
  assert.equal(op,'fillRect');
  return {left,top,right:left+width,bottom:top+height};
 });
 assert.ok(boxes[0].left<boxes[1].right&&boxes[0].right>boxes[1].left,'fixture requires horizontal overlap');
 assert.ok(boxes[1].bottom<=boxes[0].top,'the operative name stays clear of the extraction label');
});
