import {ODD_CREW,isOddCrew} from './enemyProfiles.js';
import {policeResponse} from './police.js';
// Data-driven scenarios. Each map lives in src/maps/<name>.json: an ASCII grid
// drawn as-is plus the records placed on it. parseLevel validates the file and
// turns it into runtime data; makeLevel builds the simulation from it.
//
// Grid legend: '#' wall, '.' floor, '+' door, 'F' furniture (one record in
// "furniture" per F), 'E' extraction (exactly one), 'D' dossier (exactly one).
// Sensors face "facing" degrees (0 = east, 90 = south) and start their sweep
// "phase" degrees in; sweep and arc stay in radians. Zones are floor-art
// rectangles, first match wins, "floor" is the default; lights pool inside
// their zone; a breaker in security.breakers powers the lamps of its "zones"
// and hacking it puts them out. Colours are "#rrggbb". Optional: thinWalls (slim partitions drawn
// on '#' tiles), builtins (props mounted on '#' tiles) and operations (the
// seeded-operation generator's dossier sites, alternate extractions, doors that
// may start open and reinforcement loops), all checked against the grid.
import {planStart} from './missionPlan.js';
import {varyLevel} from './deploymentVariant.js';
import blackEnvelope from './maps/black-envelope.json' with {type:'json'};
import warehouse from './maps/warehouse.json' with {type:'json'};
import warehouseExpanded from './maps/warehouse-expanded.json' with {type:'json'};
import bikerClub from './maps/biker-club.json' with {type:'json'};
import barracks from './maps/barracks.json' with {type:'json'};
import villa from './maps/villa.json' with {type:'json'};
import mall from './maps/mall.json' with {type:'json'};
import lab from './maps/lab.json' with {type:'json'};
import consulate from './maps/consulate.json' with {type:'json'};
import hotel from './maps/hotel.json' with {type:'json'};
import bank from './maps/bank.json' with {type:'json'};
import docks from './maps/docks.json' with {type:'json'};
import desertTown from './maps/desert-town.json' with {type:'json'};
import mountainFort from './maps/mountain-fort.json' with {type:'json'};
import bikerDen from './maps/biker-den.json' with {type:'json'};
import radioStation from './maps/radio-station.json' with {type:'json'};
import nightTrain from './maps/night-train.json' with {type:'json'};
import smugglersCove from './maps/smugglers-cove.json' with {type:'json'};
import mountainPass from './maps/mountain-pass.json' with {type:'json'};
import coastRoad from './maps/coast-road.json' with {type:'json'};
import railYard from './maps/rail-yard.json' with {type:'json'};
import garage from './maps/garage.json' with {type:'json'};
import sahelMine from './maps/sahel-mine.json' with {type:'json'};

import {OBSTACLE_FRAMES} from './sprites.js';
const LEGEND=new Set(['#','.','+','F','E','D']);
const FRAMES=new Set([...OBSTACLE_FRAMES,'largeDesk','desk','cabinet','crate','dossier','lowCabinet','server','table','hedge']);
const deepFreeze=v=>{if(v&&typeof v==='object'){for(const x of Object.values(v))deepFreeze(x);Object.freeze(v);}return v;};
const colour=(c,where)=>{if(typeof c!=='string'||!/^#[0-9a-f]{6}$/i.test(c))throw new Error(where+': colour must be #rrggbb');return parseInt(c.slice(1),16);};

export function parseLevel(raw){
 const id=raw?.id,fail=msg=>{throw new Error('Map '+(id||'?')+': '+msg);};
 if(typeof id!=='string'||!id)fail('missing id');
 for(const k of ['name','title','subtitle','button','bestKey','objectiveRoom','exitRoom'])if(typeof raw[k]!=='string')fail('missing '+k);
 const grid=raw.grid;
 if(!Array.isArray(grid)||grid.length<3)fail('grid must be a list of rows');
 const w=grid[0].length,h=grid.length;
 grid.forEach((row,y)=>{if(typeof row!=='string'||row.length!==w)fail('row '+y+' must be '+w+' wide');for(const c of row)if(!LEGEND.has(c))fail('unknown tile "'+c+'" in row '+y);});
 for(let x=0;x<w;x++)if(grid[0][x]!=='#'||grid[h-1][x]!=='#')fail('outer wall open at column '+x);
 for(let y=0;y<h;y++)if(grid[y][0]!=='#'||grid[y][w-1]!=='#')fail('outer wall open at row '+y);
 const cell=(x,y)=>grid[y]?.[x]??'#',find=c=>{const out=[];grid.forEach((row,y)=>[...row].forEach((v,x)=>{if(v===c)out.push({x,y});}));return out;};
 const exits=find('E'),dossiers=find('D');
 if(exits.length!==1)fail('needs exactly one E (extraction)');
 if(dossiers.length!==1)fail('needs exactly one D (dossier)');
 const walkable=(x,y)=>['.','+','E','D'].includes(cell(Math.floor(x),Math.floor(y)));
 const intel=raw.intel??null;
 if(intel&&(!Number.isInteger(intel.x)||!Number.isInteger(intel.y)||cell(intel.x,intel.y)!=='.'||typeof intel.room!=='string'||!intel.room.trim()))fail('secondary intel needs a plain floor tile and room');
 if(raw.combatZone!=null&&typeof raw.combatZone!=='boolean')fail('combatZone must be boolean');
 if(raw.requiresIntel!=null&&typeof raw.requiresIntel!=='boolean')fail('requiresIntel must be boolean');
 if(raw.requiresIntel===true&&!intel)fail('required intelligence needs an intel tile');
 if(intel?.expiresAtRound!=null&&(!Number.isSafeInteger(intel.expiresAtRound)||intel.expiresAtRound<5||raw.requiresIntel===true))fail('intel deadline requires an optional objective and a valid round');
 const furniture=raw.furniture||[],placed=new Set(furniture.map(p=>p.x+','+p.y));
 for(const p of furniture){if(cell(p.x,p.y)!=='F')fail('furniture at '+p.x+','+p.y+' is not on an F tile');if(!FRAMES.has(p.frame))fail('unknown frame '+p.frame);if(!(p.w>0&&p.w<=1&&p.h>0&&p.h<=1))fail('furniture at '+p.x+','+p.y+' needs 0<w,h<=1');}
 if(placed.size!==furniture.length)fail('two furniture records share a tile');
 for(const f of find('F'))if(!placed.has(f.x+','+f.y))fail('F tile at '+f.x+','+f.y+' has no furniture record');
 const patrols=raw.patrols||[];
 patrols.forEach((loop,i)=>{if(!Array.isArray(loop)||!loop.length)fail('patrol '+i+' is empty');for(const [x,y] of loop)if(!walkable(x+.5,y+.5))fail('patrol '+i+' point '+x+','+y+' is not floor');});
 const dogPatrols=raw.dogPatrols??[];
 if(!Array.isArray(dogPatrols)||new Set(dogPatrols).size!==dogPatrols.length||dogPatrols.some(i=>!Number.isSafeInteger(i)||i<0||i>=patrols.length))fail('invalid security dog patrol');
 const raid=raw.raid??null;
 if(raid&&(!Number.isSafeInteger(raid.rounds)||raid.rounds<2||!Number.isSafeInteger(raid.afterGrab)||raid.afterGrab<2||!Number.isSafeInteger(raid.gang)||raid.gang<1||raid.gang>=patrols.length||!Array.isArray(raid.gate)||cell(...raid.gate)!=='+'||typeof raid.room!=='string'))fail('raid needs rounds, a gang smaller than the patrols, a gate door and a room');
 const siege=raw.siege??null;
 if(siege){
  const {area,waves}=siege,ok=n=>Number.isSafeInteger(n);
  if(!ok(siege.rounds)||siege.rounds<2||typeof siege.room!=='string'||!area||![area.x,area.y,area.w,area.h].every(ok)||!Array.isArray(waves)||!waves.length)fail('siege needs rounds, a room, its area and waves');
  if(!(dossiers[0].x>=area.x&&dossiers[0].x<area.x+area.w&&dossiers[0].y>=area.y&&dossiers[0].y<area.y+area.h))fail('the siege area must hold the dossier');
  if(waves.some(v=>!ok(v.after)||v.after<1||!ok(v.gang)||v.gang<1||!Array.isArray(v.gate)||cell(...v.gate)!=='+')||waves.reduce((n,v)=>n+v.gang,0)>=patrols.length)fail('every siege wave needs a turn, a gate door and fewer people than the patrols');
  if(raid)fail('a map has either a raid or a siege');
 }
 const sec=raw.security||{};
 if(intel?.revealDevice!=null&&(typeof intel.revealDevice!=='string'||!sec.computers?.some(c=>c.id===intel.revealDevice)||raw.requiresIntel===true||intel.expiresAtRound!=null||intel.roundsAfterPrimary!=null||intel.extensionDevice!=null))fail('hidden optional intel needs a known computer and no deadline');
 if(intel?.roundsAfterPrimary!=null&&(!Number.isSafeInteger(intel.roundsAfterPrimary)||intel.roundsAfterPrimary<4||intel.expiresAtRound!=null||intel.extensionDevice!=null||raw.requiresIntel===true))fail('reactive intel window needs a separate optional objective and valid duration');
 if(intel?.extensionDevice!=null&&(!intel.expiresAtRound||typeof intel.extensionDevice!=='string'||!sec.terminals?.some(t=>t.id===intel.extensionDevice)))fail('intel extension needs a deadline and a known terminal');
 const sensors=(sec.sensors||[]).map(s=>{if(!Number.isFinite(s.facing))fail('sensor '+s.id+' needs facing');const {facing,phase,...rest}=s;return {...rest,angle:facing*Math.PI/180,...(phase!=null?{phase:phase*Math.PI/180}:{})};});
 for(const d of [...sensors,...(sec.terminals||[]),...(sec.computers||[]),...(sec.alarms||[]),...(sec.breakers||[])])if(!(d.x>0&&d.x<w&&d.y>0&&d.y<h))fail('device '+d.id+' is outside the map');
 for(const b of sec.breakers||[]){if(!walkable(b.x,b.y))fail('breaker '+b.id+' is not on floor');if(!Array.isArray(b.zones)||!b.zones.length)fail('breaker '+b.id+' needs zones');const kinds=new Set([raw.floor||'service',...(raw.zones||[]).map(z=>z.kind)]);for(const z of b.zones)if(!kinds.has(z))fail('breaker '+b.id+' powers unknown zone '+z);}
 const ids=new Set(sensors.map(s=>s.id));
 for(const t of sec.terminals||[])for(const l of t.links||[])if(!ids.has(l))fail('terminal '+t.id+' links unknown sensor '+l);
 for(const [x,y] of sec.locks||[])if(cell(x,y)!=='+')fail('lock at '+x+','+y+' is not on a door');
 const thinWalls=raw.thinWalls||[];
 for(const t of thinWalls){if(cell(t.x,t.y)!=='#')fail('thin wall at '+t.x+','+t.y+' is not on a # tile');if(t.axis!=='vertical'&&t.axis!=='horizontal')fail('thin wall axis must be vertical or horizontal');}
 const builtins=raw.builtins||[];
 for(const b of builtins){if(!FRAMES.has(b.frame))fail('unknown frame '+b.frame);for(let n=0;n<(b.span||1);n++)if(cell(b.x+n,b.y)!=='#')fail('builtin at '+(b.x+n)+','+b.y+' is not on a # tile');}
 const ops=raw.operations||null;
 if(ops){
  const tile=(p,what)=>{if(!walkable(p.x+.5,p.y+.5))fail(what+' '+p.x+','+p.y+' is not floor');};
  for(const p of ops.sites||[])tile(p,'operation site');
  for(const p of ops.extractions||[])tile(p,'extraction site');
  for(const [x,y] of ops.doors||[])if(cell(x,y)!=='+')fail('operation door '+x+','+y+' is not a door');
  (ops.reinforcements||[]).forEach((loop,i)=>{for(const [x,y] of loop)tile({x,y},'reinforcement loop '+i+' point');});
 }
 const zones=raw.zones||[];
 const powerEvent=raw.powerEvent;
 if(powerEvent!=null&&((powerEvent.trigger==='intel'?(!intel||raw.requiresIntel===true||powerEvent.startRound!=null||powerEvent.endRound!=null||!Number.isSafeInteger(powerEvent.durationRounds)||powerEvent.durationRounds<1||powerEvent.durationRounds>4):(powerEvent.trigger!=null||powerEvent.durationRounds!=null||!Number.isSafeInteger(powerEvent.startRound)||!Number.isSafeInteger(powerEvent.endRound)||powerEvent.startRound<2||powerEvent.endRound<=powerEvent.startRound))||typeof powerEvent.label!=='string'||!powerEvent.label.trim()||!Array.isArray(powerEvent.zones)||!powerEvent.zones.length||powerEvent.zones.some(z=>![raw.floor||'service',...zones.map(p=>p.kind)].includes(z))))fail('invalid ambient power event');
 const vents=(raw.vents||[]).map((v,i)=>{
  const ends=[v.a,v.b];if(typeof v.id!=='string'||!ends.every(e=>Array.isArray(e)&&e.length===2))fail('vent '+i+' needs id, a and b');
  if(!Array.isArray(v.rooms)||v.rooms.length!==2)fail('vent '+v.id+' needs two rooms');
  for(const [x,y] of ends)if(cell(x,y)!=='.')fail('vent '+v.id+' end '+x+','+y+' is not on plain floor');
  if(v.a[0]===v.b[0]&&v.a[1]===v.b[1])fail('vent '+v.id+' ends coincide');
  return {id:v.id,ends:ends.map(([x,y],k)=>({x:x+.5,y:y+.5,room:v.rooms[k]}))};
 });
 const lights=(raw.lights||[]).map((l,i)=>({...l,color:colour(l.color,'light '+i)}));
 const interior=raw.interior||{};
 return deepFreeze({
  id,name:raw.name,title:raw.title,subtitle:raw.subtitle,button:raw.button,bestKey:raw.bestKey,
  objectiveRoom:raw.objectiveRoom,exitRoom:raw.exitRoom,intel:intel?{x:intel.x,y:intel.y,room:intel.room,...(intel.revealDevice?{revealDevice:intel.revealDevice}:{}),...(intel.roundsAfterPrimary!=null?{roundsAfterPrimary:intel.roundsAfterPrimary}:{}),...(intel.expiresAtRound!=null?{expiresAtRound:intel.expiresAtRound,...(intel.extensionDevice?{extensionDevice:intel.extensionDevice}:{})}:{})}:null,
  ...(raw.requiresIntel===true?{requiresIntel:true}:{}),...(raw.combatZone===true?{combatZone:true}:{}),...(raid?{raid:{rounds:raid.rounds,afterGrab:raid.afterGrab,gang:raid.gang,gate:[...raid.gate],room:raid.room}}:{}),...(siege?{siege:{rounds:siege.rounds,room:siege.room,area:{...siege.area},waves:siege.waves.map(v=>({after:v.after,gang:v.gang,gate:[...v.gate]}))}}:{}),
  grid:[...grid],w,h,exit:exits[0],objective:dossiers[0],
  furniture:furniture.map(p=>({...p})),thinWalls:thinWalls.map(t=>({...t})),builtins:builtins.map(b=>({...b})),patrols:patrols.map(l=>l.map(p=>[...p])),dogPatrols:[...dogPatrols],
  operations:ops?{sites:ops.sites||[],extractions:ops.extractions||[],doors:ops.doors||[],reinforcements:ops.reinforcements||[]}:null,
  security:{sensors,terminals:sec.terminals||[],computers:sec.computers||[],alarms:sec.alarms||[],breakers:sec.breakers||[],locks:sec.locks||[]},
  vents,rooms:raw.rooms||[],zones,floor:raw.floor||'service',lights,
  ...(powerEvent?{powerEvent:{...(powerEvent.trigger==='intel'?{trigger:'intel',durationRounds:powerEvent.durationRounds}:{startRound:powerEvent.startRound,endRound:powerEvent.endRound}),label:powerEvent.label,zones:[...powerEvent.zones]}}:{}),
  interior:{rugs:(interior.rugs||[]).map((r,i)=>({...r,color:colour(r.color,'rug '+i)})),markings:interior.markings||[],bays:(interior.bays||[]).filter(b=>[b.x,b.y,b.w,b.h].every(Number.isFinite)&&b.w>0&&b.h>0).map(b=>({x:b.x,y:b.y,w:b.w,h:b.h})),details:interior.details||[]}
 });
}

export const LEVELS=Object.freeze([parseLevel(blackEnvelope),parseLevel(warehouse),parseLevel(lab),parseLevel(consulate),parseLevel(hotel),parseLevel(bank),parseLevel(docks),parseLevel(warehouseExpanded),parseLevel(bikerClub),parseLevel(bikerDen),parseLevel(mall),parseLevel(barracks),parseLevel(villa),parseLevel(desertTown),parseLevel(mountainFort),parseLevel(sahelMine),parseLevel(radioStation),parseLevel(railYard),parseLevel(garage),parseLevel(coastRoad),parseLevel(nightTrain),parseLevel(smugglersCove),parseLevel(mountainPass)]);
// Black Envelope is the default for callers that pass no scenario id.
export const BLACK_ENVELOPE=LEVELS[0];
export const levelById=id=>LEVELS.find(l=>l.id===id)||null;
// Runtime-generated levels carry their parsed data directly; named authored maps remain compatible.
export const resolveLevel=source=>source&&typeof source==='object'&&Array.isArray(source.grid)?source:levelById(source)||BLACK_ENVELOPE;
// Floor-art zone of a tile: the first rectangle containing it, else the default.
export function zoneAt(level,x,y){for(const z of level.zones)if(x>=z.x&&x<z.x+z.w&&y>=z.y&&y<z.y+z.h)return z.kind;return level.floor;}

// makeSim is passed in to keep this module free of a sim.js import cycle
// (sim.js reads lighting through environment.js, which reads levels).
export function makeLevel(level,makeSim,{mode='realtime',rescue=null,plan=null,contractRequiresIntel=false,encounterTier='professional',encounterSeed=0,civilians=[],patrolsLate=0,extraMelee=false}={}){
 level=varyLevel(level,encounterSeed);
 const called=mode==='turns'&&!rescue?policeResponse(level.id):null,police=called===null?null:called+patrolsLate;
 const sim=makeSim(level.grid,{mode,civilians,police,rescue,plan,encounterTier,encounterSeed,extraMelee,dogPatrols:level.dogPatrols,rescueOnly:!!rescue,eliminateAll:level.combatZone===true&&mode==='turns'&&!rescue&&!plan,raid:mode==='turns'&&!rescue&&!plan?level.raid??null:null,siege:mode==='turns'&&!rescue&&!plan?level.siege??null:null,vents:level.vents,builtins:level.builtins,furniture:level.furniture,security:level.security,objectiveTile:level.objective,exitTile:level.exit,patrols:(isOddCrew(encounterTier)?level.patrols.slice(0,ODD_CREW):level.patrols).map(l=>l.map(p=>[...p]))});
 sim.scenario=level.id;sim.level=level;
 if(rescue)sim.state.message='Localiza al '+rescue.name.toLowerCase()+', escóltalo y extrae a los tres con vida.';
 else if(plan)sim.state.message=planStart(sim.state);
 else if(sim.state.eliminateAll)sim.state.message='Zona de combate: acabad con los '+sim.state.guards.length+' rivales y volved al punto de recogida.';
 else if(sim.state.siege)sim.state.message='Llegad al equipo de '+level.objectiveRoom+' y aguantad '+level.siege.rounds+' turnos mientras transmite.';
 else if(level.requiresIntel)sim.state.message='Recupera el expediente y la inteligencia requerida; después extrae a ambos agentes.';
 if(level.intel)sim.state.intel={x:level.intel.x+.5,y:level.intel.y+.5,room:level.intel.room,collected:false,...(mode==='turns'&&!rescue&&!level.requiresIntel&&level.intel.revealDevice?{revealDevice:level.intel.revealDevice}:{}),...(mode==='turns'&&!rescue&&!level.requiresIntel&&!contractRequiresIntel&&level.intel.roundsAfterPrimary?{roundsAfterPrimary:level.intel.roundsAfterPrimary}:{}),...(mode==='turns'&&!rescue&&!level.requiresIntel&&!contractRequiresIntel&&level.intel.expiresAtRound?{expiresAtRound:level.intel.expiresAtRound,...(level.intel.extensionDevice?{extensionDevice:level.intel.extensionDevice}:{})}:{})};
 // The evidence walks: it is on a bystander, not on a desk.
 if(sim.state.intel&&sim.state.civilians?.some(c=>c.item==='intel'))sim.state.intel.carried=true;
 if(mode==='turns'&&!rescue&&level.powerEvent)sim.state.powerEvent={...level.powerEvent,zones:[...level.powerEvent.zones]};
 // Every lamp can be put out by hand: more shadow, and a noise of glass.
 if(mode==='turns')sim.state.security.lamps=level.lights.map((l,i)=>({id:'lamp-'+i,x:l.x,y:l.y,radius:l.radius,zone:l.zone,hacked:false})).filter(l=>zoneAt(level,Math.floor(l.x),Math.floor(l.y))===l.zone&&l.zone!=='sand'&&level.grid[Math.floor(l.y)]?.[Math.floor(l.x)]==='.');
 // Somebody cut the whole block off: dark everywhere until the clock runs out.
 if(plan?.haul==='blackout')sim.state.powerEvent={startRound:1,endRound:1+plan.leaves,label:'Todo el edificio',zones:[...new Set([level.floor,...level.zones.map(z=>z.kind)])]};
 sim.operation={code:0,label:level.name,room:level.objectiveRoom,openDoors:0,extraction:'standard',exitRoom:level.exitRoom,security:'standard',guardCount:sim.state.police?.from??sim.state.guards.length};
 return sim;
}
