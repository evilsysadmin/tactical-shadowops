import {entryOf} from './entryPoints.js';
import {planBriefing,planPlaces,planRoute} from './missionPlan.js';
import {betranMapMarkers,betranBriefingText} from './betranRecon.js';
import {POLICE_GANG} from './police.js';
import {intelHidden} from './intelWindow.js';
import {renderBriefingWeaponArt} from './magazineLoaderView.js';
import {hasDifficultyModifier} from './difficultyModifiers.js';
import {difficultyLabel,difficultyDetail,deploymentReserve} from './difficulty.js';
import {missionContract,contractRecordLabel,contractContact,contractTrustProgress,contractAdvancedIntel} from './contracts.js';
import {equipmentSlotLabel} from './accessoryLoadout.js';
import {operativeCareer,rankFor,operativeReputation} from './career.js';
import {operativeCallsign} from './campaignIdentity.js';
import {companionBriefingRemark} from './companionDialogue.js';
import {companionRecoveryBonus} from './companionRecovery.js';
import {SKILLS,detectionFactor,reviveHealing,operativeSpecialization} from './skills.js';
import {hackAp,hackSeconds} from './security.js';
import {PERKS} from './perks.js';
import {scenarioById} from './scenarios.js';
import {predeploymentArtUrl,marketArtCandidates} from './art.js';
import {observedGuards} from './guardKnowledge.js';
import {visibleRescue} from './rescueField.js';
import {CIVILIAN_NOTE} from './civilians.js';
import {STREET_ENEMY_PROFILES,CREW_ENEMY_PROFILES} from './enemyProfiles.js';
import {exploredTerrain,visibleTerrain} from './explorationMemory.js';
// Field intelligence is deliberately coarse: the briefing rates the threat,
// it does not inventory the building. Exact systems are discovered in play.
const SKILL_SHORT={resistance:'Aguante',marksmanship:'Puntería',stealth:'Sigilo',medicine:'Cura',intelligence:'Cabeza'};
const GUARD_LEVELS=['Baja','Moderada','Alta'];
const SECURITY_LEVELS=['Sin indicios','Básica','Reforzada','Avanzada'];
export const STREET_OPPOSITION_NOTE='Oposición: banda de los bajos fondos, con pocos recursos y equipo en mal estado. Lo habitual es recuperar hierro; un lugarteniente puede llevar algo mejor. Los matones se desmoronan si ven caer a uno de los suyos.';
// Named by the site, so the squad knows what kind of people to expect.
const CREW_NOTES=Object.freeze({
 militia:'Oposición: milicianos. Son muchos, con armas gastadas, y flojean si pierden a varios.',
 zealot:'Oposición: fanáticos. Disparan mal, pero ni se cubren ni se vienen abajo.',
 warlord:'Oposición: un señor de la guerra, bien armado. Mientras lo vean en pie, los suyos aguantan.',
 biker:'Oposición: club de moteros. Aguantan más que un matón y pelean a pecho descubierto, con hierro viejo.',
 soldier:'Oposición: soldados. Disciplinados, buscan cobertura y pueden llevar subfusil.',
 bodyguard:'Oposición: escoltas armados. Pocos nervios, buena puntería y mejores pistolas.',
 'private-guard':'Oposición: seguridad privada. Armas modestas; se vienen abajo si ven caer a un compañero.'
});
export function crewNotes(guards){
 const present=new Set((guards??[]).map(g=>g?.profile?.id));
 return CREW_ENEMY_PROFILES.filter(p=>present.has(p.id)).map(p=>CREW_NOTES[p.id]);
}
export function threatAssessment(s){
 const guards=s.guards.length-(s.police?POLICE_GANG:0),sec=s.security||{};
 const guard=guards<=3?1:guards<=5?2:3;
 const electronic=[sec.sensors?.length,sec.locks?.length,sec.alarms?.length].filter(Boolean).length;
 const notes=[];
 // The client says who the squad is hired against, never what each rival carries.
 const crew=crewNotes(s.police?s.guards.slice(0,s.police.from):s.guards),street=!crew.length&&s.guards.some(g=>STREET_ENEMY_PROFILES.some(p=>p.id===g.profile?.id));
 if(street)notes.push(STREET_OPPOSITION_NOTE);
 notes.push(...crew);
 if(s.guards.some(g=>g.dog))notes.push('Perro de vigilancia: detecta por el olfato incluso en la oscuridad y persigue deprisa. Una puerta cerrada puede detenerlo.');
 if(s.civilians?.length)notes.push(CIVILIAN_NOTE);
 if(s.police)notes.push('Zona céntrica: un disparo que se oiga en la calle, o la alarma, trae a la policía.');
 if(electronic)notes.push('Se esperan sistemas electrónicos; Terminal (F) permite manipularlos.');
 if(sec.alarms?.length)notes.push('Alarma centralizada: una detección puede movilizar todo el edificio.');
 return {...(street?{opposition:'street'}:{}),guards:{level:guard,max:3,label:GUARD_LEVELS[guard-1]},security:{level:electronic,max:3,label:SECURITY_LEVELS[electronic]},note:notes.join(' ')};
}
// Compare actual effects; ties never invent a preferred operative.
// Project the actual prepared mission state, not an independent eligibility guess.
export function briefingCompanionRecovery(s){
 if(s?.agents?.length!==2)return '';
 const bonus=companionRecoveryBonus(s,...s.agents);
 return bonus?'Cohesión de pareja: +'+bonus+' HP en la primera reanimación válida de la misión.':'';
}
export function squadAdvice(s,threat=threatAssessment(s)){
 const agents=s.agents;
 if(agents.length!==2)return '';
 const [a,b]=agents;
 const prefer=(metric,lower=true)=>{
  const x=metric(a),y=metric(b);
  if(x===y)return null;
  return (lower?x<y:x>y)?a:b;
 };
 if(threat.security.level>0){
  const metric=o=>s.mode==='turns'?hackAp(o.skills):hackSeconds(o.skills);
  const best=prefer(metric);
  if(best)return operativeCallsign(best)+' para hackear: '+(s.mode==='turns'?metric(best)+' AP':metric(best).toFixed(2)+' s')+' sin tarjeta.';
 }
 const scout=prefer(o=>detectionFactor(o.skills));
 if(scout)return operativeCallsign(scout)+' para explorar: acumula exposición más despacio.';
 const medics=agents.filter(o=>o.loadout.medkits>0);
 if(medics.length===1)return operativeCallsign(medics[0])+' conserva el único botiquín disponible en la escuadra.';
 if(medics.length===2){
  const medic=prefer(o=>reviveHealing(o.skills),false);
  if(medic)return operativeCallsign(medic)+' para reanimar: hasta '+reviveHealing(medic.skills)+' HP.';
 }
 if(!medics.length)return 'No hay botiquines en la escuadra: prioriza evitar daños.';
 return '';
}
function serviceLine(a,career){
 const service=operativeCareer(career,a),rank=rankFor(service.xp);
 const role=operativeSpecialization(a.skills),rep=operativeReputation(service);
 const health=Number.isFinite(a.hp)&&a.hp<a.maxHp?a.hp+'/'+a.maxHp+' HP · Recuperación incompleta':a.maxHp+' HP';
 return rank.name+' · '+health+(role?' · '+role.name:'')+(rep?' · '+rep.label+' ('+rep.successes+'/'+rep.attempts+' en pie)':'');
}
// Trusted handlers disclose exact predeployment inventory counts, never live
// positions or invented intelligence. No change to simulation or equipment.
export function trustedContactIntel(state,record,id){
 const contact=contractContact(record,id);
 if(contact?.trust!=='De confianza')return '';
 const sec=state.security||{},count=items=>Array.isArray(items)?items.length:null;
 const facts={
  'silent-extraction':[['Vigilantes',count(state.guards)]],
  'standing-team':[['Cerraduras electrónicas',count(sec.locks)]],
  'discreet-intel':[['Terminales',count(sec.terminals)],['Paneles de alarma',count(sec.alarms)]],
  pacifist:[['Sensores',count(sec.sensors)]]
 }[id];
 if(contractAdvancedIntel(record,id)?.unlocked){
  const extra={
   'silent-extraction':['Conductos',count(state.vents)],
   'standing-team':['Cuadros eléctricos',count(sec.breakers)],
   'discreet-intel':['Ordenadores',count(sec.computers)],
   pacifist:['Terminales',count(sec.terminals)]
  }[id];
  facts.push(extra);
 }
 const known=facts.filter(([,n])=>n!==null);
 return known.length?'Intel reservada de '+contact.name+': '+known.map(([label,n])=>label+' '+n).join(' · ')+'.':'';
}
// A collapsed dossier exposes the entire relationship network without
// changing the assigned contract or revealing unearned reconnaissance.
export function contactNetworkSummary(record,assignedId){
 return ['silent-extraction','standing-team','discreet-intel','pacifist'].map(id=>{
  const contact=contractContact(record,id),progress=contractTrustProgress(record,id),advanced=contractAdvancedIntel(record,id);
  return {id,...contact,assigned:id===assignedId,progress:progress.streak+'/'+progress.required,unlocked:progress.unlocked,advancedProgress:advanced.streak+'/'+advanced.required,advancedUnlocked:advanced.unlocked};
 });
}
// The predeployment map already exposes structure and endpoints. Estimate the
// tile route using that geometry only, assuming every door is passable.
// Cache per simulation and endpoints: briefing refresh runs on every frame.
const routeEstimates=new WeakMap();
export function briefingRouteEstimate(sim){
 const from=entryOf(sim)??sim.exit,to=sim.objective;
 const key=[sim.w,sim.h,from?.x,from?.y,to?.x,to?.y].join(':');
 const cached=routeEstimates.get(sim);
 if(cached?.key===key)return cached.value;
 const valid=Number.isSafeInteger(sim.w)&&sim.w>0&&Number.isSafeInteger(sim.h)&&sim.h>0;
 const route=sim.state?.plan?planRoute(sim):from&&to&&typeof sim.path==='function'?sim.path(from,to):null;
 const steps=Array.isArray(route)&&route.length?route.length-1:null;
 const value=Object.freeze({width:valid?sim.w:null,height:valid?sim.h:null,steps});
 routeEstimates.set(sim,{key,value});return value;
}
export function briefingRouteLabel(sim){
 const {width,height,steps}=briefingRouteEstimate(sim);
 return [width&&height?'Plano: '+width+' × '+height+' casillas':'',steps!==null?'Ruta mínima por casillas: '+steps+' ('+(sim.state?.plan?.kind==='breakout'?'hasta la salida':entryOf(sim)?'entrada–objetivo':'extracción–objetivo')+', puertas transitables)':''].filter(Boolean).join(' · ');
}
export function briefingSummary(sim,career={},contractRecord={}){
 const o=sim.operation,s=sim.state,threat=threatAssessment(s),contract=missionContract(sim),reserved=trustedContactIntel(s,contractRecord,contract.id);
 return {operation:o.label,scenario:sim.scenario||'black-envelope',objective:s.plan?planBriefing(s,o.exitRoom).objective:s.eliminateAll?'Zona de combate. Acabad con los '+s.guards.length+' rivales; nadie os pide discreción. En '+o.room+' guardan un alijo opcional.':s.rescueOnly?'Localiza y libera al '+(s.rescue?.name??'Informante').toLowerCase()+' retenido en '+o.room+'. No hay expediente que recuperar.':s.siege?'Llegad al equipo de '+o.room+' y transmitid: hay que aguantar '+s.siege.rounds+' turnos con alguien en la sala. Si salís todos, se para. En cuanto empiece vendrán '+s.siege.waves.length+' grupos por portones distintos.':'El expediente está en '+o.room+'. Traedlo.'+(sim.level?.requiresIntel?' La inteligencia de '+s.intel.room+' también es obligatoria.':'')+(s.raid?' Parte de la banda espera en '+sim.level.raid.room+': entra '+s.raid.rounds+' turnos después de que os descubran, o '+s.raid.afterGrab+' después de coger la caja en silencio.':''),extraction:s.plan?planBriefing(s,o.exitRoom).extraction:s.eliminateAll?'Con la zona despejada, volved los dos a '+o.exitRoom+'.':s.rescueOnly?'Extrae al '+(s.rescue?.name??'Informante').toLowerCase()+' y a ambos operativos con vida desde '+o.exitRoom+'.':'Se sale por '+o.exitRoom+', los dos.',intel:(s.mode==='turns'?'Modo por turnos · AP por operativo y ronda':'Tiempo real · pausa táctica disponible')+(difficultyLabel(s.difficulty)?' · '+difficultyLabel(s.difficulty)+': '+difficultyDetail(s.difficulty,s.mode):'')+(!s.plan&&briefingRouteLabel(sim)?' · '+briefingRouteLabel(sim):''),optional:s.intel?(intelHidden(s)?'Opcional: el ordenador de Archivo puede revelar una oportunidad adicional.':(sim.level?.requiresIntel?'Obligatorio: inteligencia secundaria en ':sim.contractIntel?'Los otros papeles están en ':'Si os da tiempo: hay más papeles en ')+s.intel.room+'.'+(s.intel.roundsAfterPrimary&&!s.intel.expiresAtRound?' Al recuperar el expediente comenzará una ventana de '+s.intel.roundsAfterPrimary+' rondas para la inteligencia pendiente.':'')+(s.intel.expiresAtRound?' Disponible hasta el final de la ronda '+(s.intel.expiresAtRound-1)+'.'+(s.intel.extensionDevice&&!s.intel.extensionUsed?' El terminal de Seguridad puede ampliar el plazo 3 rondas una sola vez.':''):'') ):'',threat,betranRecon:betranBriefingText(sim),security:[threat.note,reserved,s.powerEvent?.trigger==='intel'?'Recuperar la inteligencia activa un evento eléctrico temporal en '+s.powerEvent.label+' durante '+s.powerEvent.durationRounds+' rondas.':s.powerEvent?'Posible interrupción eléctrica temporal durante la operación.':''].filter(Boolean).join(' '),advice:squadAdvice(s,threat),companionRecovery:briefingCompanionRecovery(s),companionRemark:companionBriefingRemark(s.agents,career),contract,difficultyName:difficultyLabel(s.difficulty)||'Estándar',contractHistory:contractRecordLabel(contractRecord,contract.id),contacts:contactNetworkSummary(contractRecord,contract.id),
  service:s.agents.map(a=>serviceLine(a,career)),
  skills:s.agents.map(a=>{const on=operativeCareer(career,a).practised??[];return SKILLS.map(({id,name})=>({id,name,short:SKILL_SHORT[id],value:a.skills?.[id]??50,...(on.includes(id)?{fresh:true}:{})}));}),
  perks:s.agents.map(a=>PERKS.filter(p=>a.perks?.includes(p.id)).map(p=>({name:p.name,effect:p.effect}))),
  kits:s.agents.map(a=>[equipmentSlotLabel(a.loadout.slots.primary,'Sin principal'),equipmentSlotLabel(a.loadout.slots.secondary,'Sin secundaria')].join(' · ')+' · Botiquines: '+a.loadout.medkits+(hasDifficultyModifier(s.difficulty,'scarce-resources')?' · Reserva al desplegar: '+Object.values(a.loadout.slots).reduce((n,slot)=>n+deploymentReserve(slot.reserve,s.difficulty),0):''))};
}
// Blueprint-style reconnaissance plan: structure, doors, objective and exit only.
// Reserved reconnaissance marks static devices only, scoped to the assigned
// handler. Sable reveals counts, never live enemy locations.
export function trustedContactMapMarkers(sim,record){
 const id=missionContract(sim).id;
 if(contractContact(record,id)?.trust!=='De confianza')return [];
 const security={...(sim.state.security||{}),ventEntries:(Array.isArray(sim.state.vents)?sim.state.vents:[]).flatMap(v=>Array.isArray(v?.ends)?v.ends:[])},groups={
  'standing-team':[['locks','Cerradura']],
  'discreet-intel':[['terminals','Terminal'],['alarms','Alarma']],
  pacifist:[['sensors','Sensor']]
 }[id]||[];
 if(contractAdvancedIntel(record,id)?.unlocked){
  const extra={'silent-extraction':['ventEntries','Conducto'],'standing-team':['breakers','Cuadro eléctrico'],'discreet-intel':['computers','Ordenador'],pacifist:['terminals','Terminal']}[id];
  if(extra)groups.push(extra);
 }
 return groups.flatMap(([key,label])=>(Array.isArray(security[key])?security[key]:[]).flatMap(p=>{
  if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return [];
  const offset=key==='locks'?.5:0,x=p.x+offset,y=p.y+offset;
  return x>=0&&x<sim.w&&y>=0&&y<sim.h?[{x,y,label}]:[];
 }));
}
function briefingIntelMarkers(sim,record){
 const byPosition=new Map();for(const point of [...trustedContactMapMarkers(sim,record),...betranMapMarkers(sim)])if(!byPosition.has(point.x+','+point.y))byPosition.set(point.x+','+point.y,point);
 return [...byPosition.values()];
}
// The squad's known static briefing plan plus currently observable contacts.
// Do not copy full actor records, hidden patrols, or unearned device data.
export function knownMapContacts(sim){
 const inMap=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y)&&p.x>=0&&p.x<sim.w&&p.y>=0&&p.y<sim.h;
 const selected=sim.state.agents[sim.state.selected];
 const allies=sim.state.agents.filter(inMap).map(p=>({
  x:p.x,y:p.y,kind:'ally',label:p.name,...(p===selected&&p.hp>0?{selected:true}:{}),
 }));
 const hostiles=observedGuards(sim).filter(inMap).map(p=>({x:p.x,y:p.y,kind:p.hp>0?'hostile':'body'}));
 const rescue=visibleRescue(sim);
 return [...allies,...hostiles,...(rescue&&inMap(rescue)?[{x:rescue.x,y:rescue.y,kind:'rescue',label:rescue.name}]:[])];
}
// Shared with the live plan's legend so it always reflects the map.
export const KNOWN_MAP_COLORS=Object.freeze({
 uncharted:'#0d2430',explored:'#223d45',visible:'#315953',
 ally:'#78e3ba',hostile:'#ff8b79',rescue:'#e8c98a',body:'#c6a69a',
 objective:'#f0c46c',exit:'#6bd6a0',
});
// Fit the actual blueprint into the full available sheet, without stretching
// world geometry. A separate drawing path keeps the live map contract intact.
export function reconPlanLayout(w,h,width,height){
 const W=Math.max(1,Math.round(width||w*28)),H=Math.max(1,Math.round(height||W*h/w+48));
 const margin=Math.max(6,Math.min(22,W*.035,H*.045)),header=0,footer=0;
 const cell=Math.max(.01,Math.min((W-margin*2)/w,(H-header-footer-margin*2)/h));
 const mapW=w*cell,mapH=h*cell;
 return {W,H,cell,mapW,mapH,x:(W-mapW)/2,y:header+margin+(H-header-footer-margin*2-mapH)/2,margin,header,footer};
}
function drawReconPlan(canvas,sim,record,ctx){
 const {W,H,cell,mapW,mapH,x,y,margin,header,footer}=reconPlanLayout(sim.w,sim.h,canvas.clientWidth,canvas.clientHeight);
 const dpr=Math.min(2,globalThis.devicePixelRatio||1);
 canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
 ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.clearRect(0,0,W,H);
 const ink='#c6d2c2',muted='#859e96',paper='#192c30',gold='#efd193',exit='#8de1ba';
 const font=(size,bold=false)=>{ctx.font=(bold?'700 ':'500 ')+Math.round(size)+'px ui-monospace,monospace';};
 const line=(x1,y1,x2,y2)=>{ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();};
 ctx.fillStyle=paper;ctx.fillRect(0,0,W,H);
 // Deterministic faint paper grain, no random animation or baked text.
 ctx.fillStyle='rgba(212,224,193,.045)';
 for(let i=0;i<Math.min(1800,Math.floor(W*H/180));i++){
  const a=Math.imul(i+1,2654435761)>>>0,b=Math.imul(i+3,1597334677)>>>0;
  ctx.fillRect(a%W,b%H,1+(i%3===0?1:0),1);
 }
 ctx.strokeStyle='#6b847a';ctx.lineWidth=1;ctx.strokeRect(4.5,4.5,W-9,H-9);
 ctx.save();ctx.translate(x,y);
 ctx.fillStyle='#213b3d';ctx.fillRect(0,0,mapW,mapH);
 // Sparse major grid and coordinate ticks instead of a uniform dashboard mesh.
 ctx.strokeStyle='rgba(167,196,177,.13)';ctx.lineWidth=.75;
 for(let i=0;i<=sim.w;i+=2)line(i*cell,0,i*cell,mapH);
 for(let i=0;i<=sim.h;i+=2)line(0,i*cell,mapW,i*cell);
 for(const o of sim.geometry.obstacles){
  const ox=o.x*cell,oy=o.y*cell,ow=o.w*cell,oh=o.h*cell;
  if(o.kind==='furniture'){
   ctx.fillStyle='#84978a25';ctx.fillRect(ox+1,oy+1,Math.max(0,ow-2),Math.max(0,oh-2));
   ctx.strokeStyle='#9eafa380';ctx.lineWidth=.8;ctx.strokeRect(ox+1,oy+1,Math.max(0,ow-2),Math.max(0,oh-2));continue;
  }
  ctx.fillStyle=o.kind==='partition'?'#9cad9d':'#647c74';ctx.fillRect(ox,oy,ow,oh);
  ctx.strokeStyle='#a7b5a080';ctx.lineWidth=.8;ctx.strokeRect(ox,oy,ow,oh);
  // Hatching follows the real obstacle bounds.
  if(ow>5&&oh>5){ctx.save();ctx.beginPath();ctx.rect(ox,oy,ow,oh);ctx.clip();ctx.strokeStyle='#172c3048';
   for(let p=-oh;p<ow;p+=Math.max(6,cell*.3))line(ox+p,oy,ox+p+oh,oy+oh);
   ctx.restore();}
 }
 ctx.strokeStyle='#abb9a7';ctx.lineWidth=1.2;ctx.strokeRect(.5,.5,mapW-1,mapH-1);
 for(const d of sim.doors.values()){
  const dx=d.x*cell,dy=d.y*cell,p=cell*.23;
  ctx.fillStyle='#243332';ctx.fillRect(dx+p,dy+p,cell-2*p,cell-2*p);
  ctx.strokeStyle='#e3c88e';ctx.lineWidth=Math.max(1,cell*.07);ctx.strokeRect(dx+p,dy+p,cell-2*p,cell-2*p);
  line(dx+p,dy+cell/2,dx+cell-p,dy+cell/2);
 }
 // Same geometry-only route as briefingRouteEstimate: no guards, locks,
 // observed contacts or hidden security determine this theoretical line.
 const route=sim.state.plan?planRoute(sim):typeof sim.path==='function'?sim.path(entryOf(sim)??sim.exit,sim.objective):null;
 if(Array.isArray(route)&&route.length>1){
  ctx.strokeStyle='#dec58eaa';ctx.lineWidth=Math.max(1.2,cell*.075);ctx.setLineDash([Math.max(3,cell*.24),Math.max(3,cell*.2)]);
  ctx.beginPath();route.forEach((p,i)=>{if(i===0)ctx.moveTo(p.x*cell,p.y*cell);else ctx.lineTo(p.x*cell,p.y*cell);});ctx.stroke();ctx.setLineDash([]);
 }
 const roomSize=Math.max(8,Math.min(16,cell*.39));font(roomSize,true);
 ctx.textAlign='center';ctx.textBaseline='middle';
 for(const r of (sim.level?.rooms??scenarioById(sim.scenario||'black-envelope').rooms)||[]){
  const label=String(r.text).replace(/^\d+\s*\/\s*/,''),rx=r.x*cell,ry=r.y*cell;
  ctx.fillStyle='#203536dc';const tw=Math.min(mapW-4,ctx.measureText(label).width+6);
  ctx.fillRect(Math.max(0,Math.min(mapW-tw,rx-tw/2)),ry-roomSize*.65,tw,roomSize*1.3);
  ctx.fillStyle=ink;ctx.fillText(label,rx,ry,Math.min(mapW-4,Math.max(roomSize*4,cell*5)));
 }
 const mark=(p,color,label)=>{
  const px=p.x*cell,py=p.y*cell,r=Math.max(4,cell*.36);
  ctx.lineWidth=Math.max(1.2,cell*.065);ctx.strokeStyle=color;
  ctx.beginPath();ctx.arc(px,py,r,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(px,py,Math.max(1.5,cell*.08),0,Math.PI*2);ctx.fill();
  const size=Math.max(8,Math.min(15,cell*.44));font(size,true);
  const pad=4,bw=Math.min(mapW-2,ctx.measureText(label).width+2*pad),bh=size+6;
  const lx=Math.max(bw/2+1,Math.min(mapW-bw/2-1,px)),ly=Math.max(bh/2+1,Math.min(mapH-bh/2-1,py+(py<mapH*.22?1:-1)*(r+bh*.7)));
  ctx.strokeStyle=color;ctx.lineWidth=1;line(px,py+(ly>py?r:-r),lx,ly+(ly>py?-bh/2:bh/2));
  ctx.fillStyle='#14282df2';ctx.fillRect(lx-bw/2,ly-bh/2,bw,bh);
  ctx.fillStyle=color;ctx.fillText(label,lx,ly,bw-2*pad);
 };
 for(const p of briefingIntelMarkers(sim,record))mark(p,'#a6d9eb',p.label);
 if(sim.state.plan)for(const p of planPlaces(sim))mark(p,gold,p.label);
 else mark(sim.objective,gold,sim.state.eliminateAll?'ALIJO':sim.state.rescueOnly?'ÚLTIMA UBICACIÓN':'OBJETIVO');
 mark(sim.exit,exit,'EXTRACCIÓN');
 ctx.restore();
 // Small drafting marks occupy the sheet margins, not the playable geometry.
 ctx.strokeStyle='#9db0a480';ctx.lineWidth=1;
 for(let i=0;i<=sim.w;i+=2){const px=x+i*cell;line(px,y-4,px,y-1);}
 for(let i=0;i<=sim.h;i+=2){const py=y+i*cell;line(x-4,py,x-1,py);}
 if(canvas.dataset){canvas.dataset.planLayout='recon-sheet';canvas.dataset.planCell=String(cell);canvas.dataset.planBounds=[x,y,mapW,mapH].join(',');}
 return true;
}

export function drawBriefingMap(canvas,sim,contractRecord={}, {live=false}={}){
 const ctx=canvas.getContext?.('2d');if(!ctx)return false;
 if(!live)return drawReconPlan(canvas,sim,contractRecord,ctx);
 const dpr=Math.min(2,globalThis.devicePixelRatio||1),cell=Math.max(28,Math.floor((canvas.clientWidth||0)/sim.w)),W=sim.w*cell,H=sim.h*cell,k=cell/28;
 canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 ctx.fillStyle=KNOWN_MAP_COLORS.uncharted;ctx.fillRect(0,0,W,H);
 if(live){
  const explored=exploredTerrain(sim),visible=visibleTerrain(sim);
  for(const n of new Set([...explored,...visible])){
   ctx.fillStyle=visible.has(n)?KNOWN_MAP_COLORS.visible:KNOWN_MAP_COLORS.explored;ctx.fillRect(n%sim.w*cell,Math.floor(n/sim.w)*cell,cell,cell);
  }
 }
 ctx.strokeStyle='rgba(120,200,220,.08)';ctx.lineWidth=1;ctx.beginPath();
 for(let x=0;x<=sim.w;x++){ctx.moveTo(x*cell+.5,0);ctx.lineTo(x*cell+.5,H);}for(let y=0;y<=sim.h;y++){ctx.moveTo(0,y*cell+.5);ctx.lineTo(W,y*cell+.5);}ctx.stroke();
 for(const o of sim.geometry.obstacles){
  if(o.kind==='furniture'){ctx.strokeStyle='rgba(143,211,196,.28)';ctx.strokeRect(o.x*cell+2,o.y*cell+2,o.w*cell-4,o.h*cell-4);continue;}
  ctx.fillStyle=o.kind==='partition'?'rgba(143,211,196,.75)':'rgba(70,125,128,.42)';ctx.fillRect(o.x*cell,o.y*cell,o.w*cell,o.h*cell);
 }
 ctx.fillStyle='#e6c578';for(const d of sim.doors.values())ctx.fillRect(d.x*cell+cell*.3,d.y*cell+cell*.3,cell*.4,cell*.4);
 ctx.font='600 '+Math.round(10*k)+'px ui-monospace,monospace';ctx.textAlign='center';ctx.textBaseline='middle';
 for(const r of (sim.level?.rooms??scenarioById(sim.scenario||'black-envelope').rooms)||[]){ctx.fillStyle='rgba(190,230,225,.5)';ctx.fillText(r.text,r.x*cell,r.y*cell);}
 const contactLabels=[];
 const mark=(p,color,label)=>{
  const x=p.x*cell,y=p.y*cell;
  ctx.strokeStyle=color;ctx.lineWidth=2*k;ctx.beginPath();ctx.arc(x,y,cell*.42,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,3*k,0,Math.PI*2);ctx.fill();
  ctx.font='700 '+Math.round(11*k)+'px ui-monospace,monospace';
  const pad=4*k,halfHeight=8*k,boxWidth=Math.min(W-2*pad,ctx.measureText(label).width+2*pad);
  const labelX=Math.max(pad+boxWidth/2,Math.min(W-pad-boxWidth/2,x));
  const labelY=Math.max(pad+halfHeight,Math.min(H-pad-halfHeight,y+(p.y<2.2?cell*.8:-cell*.8)));
  contactLabels.push({left:labelX-boxWidth/2,right:labelX+boxWidth/2,top:labelY-halfHeight,bottom:labelY+halfHeight});
  ctx.fillStyle='rgba(6,16,22,.8)';ctx.fillRect(labelX-boxWidth/2,labelY-halfHeight,boxWidth,2*halfHeight);
  ctx.fillStyle=color;ctx.fillText(label,labelX,labelY,boxWidth-2*pad);
 };
 // Small labeled reconnaissance marks sit below the primary objective/exit.
 for(const p of briefingIntelMarkers(sim,contractRecord))mark(p,'#91d3ff',p.label);
 // The briefing shows the target; the live map follows the squad's dossier.
 const carrier=live&&!sim.state.rescueOnly?sim.state.agents[sim.state.carrier]:null;
 if(sim.state.plan)for(const p of planPlaces(sim))mark(p,KNOWN_MAP_COLORS.objective,p.label);
 else mark(carrier??sim.objective,KNOWN_MAP_COLORS.objective,sim.state.eliminateAll?'ALIJO':sim.state.rescueOnly?'ÚLTIMA UBICACIÓN':carrier?'EXPEDIENTE':'OBJETIVO');
 mark(sim.exit,KNOWN_MAP_COLORS.exit,'EXTRACCIÓN');
 if(live)for(const p of knownMapContacts(sim)){
  const x=p.x*cell,y=p.y*cell;
  ctx.fillStyle=KNOWN_MAP_COLORS[p.kind]??KNOWN_MAP_COLORS.body;
  ctx.strokeStyle='#0d2430';ctx.lineWidth=2*k;
  ctx.beginPath();ctx.arc(x,y,cell*.21,0,Math.PI*2);ctx.fill();ctx.stroke();
  if(p.selected){
   ctx.strokeStyle='#fff4d6';ctx.lineWidth=2*k;
   ctx.beginPath();ctx.arc(x,y,cell*.34,0,Math.PI*2);ctx.stroke();
  }
  if(p.kind==='ally'||p.kind==='rescue'){
   const size=Math.round(11*k),pad=3*k,halfHeight=size/2+2*k;
   ctx.font='700 '+size+'px ui-monospace,monospace';
   const width=Math.min(W-2*pad,ctx.measureText(p.label).width+2*pad);
   const cx=Math.max(pad+width/2,Math.min(W-pad-width/2,x));
   const offset=cell*.34+halfHeight+2*k;
   const below=y+offset+halfHeight<=H;
   const clampY=center=>Math.max(pad+halfHeight,Math.min(H-pad-halfHeight,center));
   const left=cx-width/2,right=cx+width/2;
   const overlaps=center=>contactLabels.some(box=>left<box.right&&right>box.left&&center-halfHeight<box.bottom&&center+halfHeight>box.top);
   const preferred=clampY(y+(below?offset:-offset));
   const alternate=clampY(y+(below?-offset:offset));
   const cy=overlaps(preferred)&&!overlaps(alternate)?alternate:preferred;
   contactLabels.push({left,right,top:cy-halfHeight,bottom:cy+halfHeight});
   ctx.fillStyle='rgba(6,16,22,.86)';ctx.fillRect(left,cy-halfHeight,width,2*halfHeight);
   ctx.fillStyle=KNOWN_MAP_COLORS[p.kind];ctx.fillText(p.label,cx,cy,width-2*pad);
  }
 }
 return true;
}
function meter(node,{level,max,label}){
 const segs=[...Array(max)].map((_,i)=>{const s=document.createElement('i');if(i<level)s.className='on';return s;});
 const text=document.createElement('span');text.textContent=label;node.replaceChildren(...segs,text);node.dataset.level=String(level);
}
function renderContactNetwork(anchor,contacts){
 let details=anchor.parentElement.querySelector('#briefing-contact-network');
 if(!details){
  details=document.createElement('details');details.id='briefing-contact-network';details.className='dossier-journal';
  const heading=document.createElement('summary');heading.textContent='Red de contactos';
  const list=document.createElement('ul');list.setAttribute('aria-label','Relaciones con los contactos');
  details.append(heading,list);anchor.after(details);
 }
 const list=details.querySelector('ul');
 list.replaceChildren(...contacts.map(c=>{
  const row=document.createElement('li'),name=document.createElement('strong'),info=document.createElement('span');
  name.textContent=c.name+(c.assigned?' · Enlace actual':'');
  info.textContent=' · '+c.role+' · '+c.trust+' · '+c.fulfilled+'/'+c.attempts+' contratos · '+(c.unlocked?'Intel reservada disponible':c.progress+' consecutivos')+(c.unlocked?' · '+(c.advancedUnlocked?'Intel ampliada disponible':'Intel ampliada: '+c.advancedProgress+' consecutivos'):'');
  row.append(name,info);return row;
 }));
}
// Reuse existing scene illustrations. Controls and CSS props survive CDN outages.
const prepHideoutBase='https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/hideout';
function mountPreparationArt(button,candidates){
 if(button.dataset.prepArt)return;
 button.dataset.prepArt='loading';
 const picture=button.ownerDocument.createElement('img');picture.className='prep-scene-art';picture.alt='';picture.setAttribute('aria-hidden','true');picture.decoding='async';picture.hidden=true;button.prepend(picture);
 const attempt=index=>{
  if(index>=candidates.length){button.dataset.prepArt='fallback';picture.remove();return;}
  picture.onload=()=>{picture.onload=picture.onerror=null;picture.hidden=false;button.dataset.prepArt='ready';};
  picture.onerror=()=>attempt(index+1);
  picture.src=candidates[index];
 };
 attempt(0);
}
export function createBriefingView(el,{onMap=null}={}){
 let lastPhase=null,lastSummary='',lastSim=null,lastRecord={},mapSize='';
 // Redraw the plan whenever its displayed width changes (entering the briefing, resizing).
 const redrawMap=(force=false)=>{const c=el('briefing-map');if(!lastSim||!c||!c.clientWidth)return;const size=c.clientWidth+'x'+c.clientHeight;if(!force&&size===mapSize)return;mapSize=size;drawBriefingMap(c,lastSim,lastRecord);onMap?.(c);};
 // Told when its size changes, so nobody has to measure the page on every frame.
 const watched=typeof globalThis.ResizeObserver==='function'&&!!el('briefing-map');
 if(watched)new ResizeObserver(()=>redrawMap()).observe(el('briefing-map'));else globalThis.addEventListener?.('resize',()=>redrawMap());
 const screen=el('mission-briefing');
 const recon=screen.ownerDocument.createElement('p');recon.className='briefing-note';recon.id='briefing-betran-recon';recon.hidden=true;el('briefing-settings-details').before(recon);
 const remark=screen.ownerDocument.createElement('p');remark.className=el('briefing-advice').className;remark.id='briefing-companion-remark';remark.hidden=true;el('briefing-advice').after(remark);
 const recovery=screen.ownerDocument.createElement('p');recovery.className=remark.className;recovery.id='briefing-companion-recovery';recovery.hidden=true;remark.after(recovery);
 const setStep=(step,focus=false)=>{
  const equipment=step==='equipment';screen.dataset.preparationStep=equipment?'equipment':'mission';
  el('briefing-step-label').textContent=equipment?'BRIEFING · PREPARATIVOS':'BRIEFING';
  el('briefing-title').textContent=equipment?'Preparación de escuadra':'Briefing de misión';
  screen.scrollTop=0;window.scrollTo(0,0);
  if(!equipment)redrawMap(true);
  else{mountPreparationArt(el('open-fixer-market'),marketArtCandidates());mountPreparationArt(el('open-stock-briefing'),[prepHideoutBase+'/v2/hideout-crew.webp',prepHideoutBase+'/v1/hideout-bg.webp']);}
  if(focus)el(equipment?'briefing-0':'briefing-prepare').focus({preventScroll:true});
 };
 el('briefing-go').onclick=()=>{setStep('equipment');el('deploy-squad').click();};
 el('briefing-prepare').onclick=()=>setStep('equipment',true);
 el('briefing-mission-return').onclick=()=>setStep('mission',true);
 const put=(id,value)=>{const node=el(id);if(node.textContent!==value)node.textContent=value;};
 return {redraw:()=>redrawMap(true),refresh(sim,phase,career={},contractRecord={}){
  if(lastPhase!==phase){lastPhase=phase;const deployed=phase==='deployed';el('predeployment-screen').hidden=deployed;el('mission-selection').hidden=phase!=='selection';el('mission-briefing').hidden=phase!=='briefing';if(phase==='briefing')setStep('mission');el('dossier-tab-armory').hidden=deployed;el('dossier-tab-inventory').hidden=!deployed;const shell=document.querySelector('.ops-shell');shell.inert=!deployed;shell.setAttribute('aria-hidden',String(!deployed));document.body.dataset.deployment=phase;if(deployed){el('combat-settings-anchor').after(el('operation-settings'));}else{el('setup-settings').append(el('operation-settings'));}window.scrollTo(0,0);const art=predeploymentArtUrl(phase);if(art)document.body.style.setProperty('--briefing-art','url("'+art+'")');}
  if(phase==='deployed')return;
  const summary=briefingSummary(sim,career,contractRecord),signature=JSON.stringify(summary),changed=signature!==lastSummary||sim!==lastSim;lastSim=sim;lastRecord=contractRecord;if(changed||!watched)redrawMap(changed);if(!changed)return;lastSummary=signature;
  recon.hidden=!summary.betranRecon;put('briefing-betran-recon',summary.betranRecon);
  const selectedCard=[...document.querySelectorAll('[data-scenario-option]')].find(button=>button.dataset.scenarioOption===summary.scenario);put('selected-operation','Seleccionado: '+(selectedCard?.querySelector('strong')?.textContent||summary.operation));{const place=selectedCard?.querySelector('strong')?.textContent;put('briefing-operation',!place?summary.operation:summary.operation==='Clásica'||summary.operation===place?place:place+' · '+summary.operation);}for(const button of document.querySelectorAll('[data-scenario-option]'))button.setAttribute('aria-pressed',String(button.dataset.scenarioOption===summary.scenario));put('briefing-objective',summary.objective);put('briefing-extraction',summary.extraction);put('briefing-intel',summary.intel);meter(el('briefing-threat-guards'),summary.threat.guards);meter(el('briefing-threat-security'),summary.threat.security);put('briefing-optional',summary.optional);el('briefing-optional').hidden=!summary.optional;put('briefing-contract-name',summary.contract.name);put('briefing-contract-short',summary.contract.detail);put('briefing-difficulty-count',summary.difficultyName);put('briefing-contract',summary.contractHistory);renderContactNetwork(el('briefing-contract'),summary.contacts);summary.kits.forEach((kit,i)=>{put('briefing-kit-'+i,kit);renderBriefingWeaponArt(el('briefing-kit-'+i),sim.state.agents[i].loadout.slots);});summary.service.forEach((line,i)=>put('briefing-service-'+i,line));summary.skills.forEach((list,i)=>el('briefing-skills-'+i).replaceChildren(...list.map(k=>{const row=document.createElement('span');row.className='op-skill';row.style.setProperty('--v',String(k.value));const name=document.createElement('i'),val=document.createElement('b');name.textContent=k.short;const training=document.createElement('small');training.className='op-skill-next';training.textContent=k.fresh?'+':'';row.title=k.name+': '+k.value+(k.fresh?' · Practicada':'');training.setAttribute('aria-label',k.fresh?'Practicada':'');val.textContent=String(k.value);row.append(name,val,training);if(k.value>50)row.dataset.trained='true';return row;})));summary.perks.forEach((list,i)=>{const node=el('briefing-perks-'+i);node.replaceChildren(...list.map(p=>{const chip=document.createElement('span');chip.textContent=p.name;chip.title=p.effect;return chip;}));node.hidden=!list.length;});put('briefing-security',summary.security);el('briefing-security').hidden=!summary.security;put('briefing-advice',summary.advice);el('briefing-advice').hidden=!summary.advice;recovery.hidden=!summary.companionRecovery;if(recovery.textContent!==summary.companionRecovery)recovery.textContent=summary.companionRecovery;remark.hidden=!summary.companionRemark;const copy=summary.companionRemark?summary.companionRemark.speaker+': «'+summary.companionRemark.text+'»':'';if(remark.textContent!==copy)remark.textContent=copy;
 }};
}
