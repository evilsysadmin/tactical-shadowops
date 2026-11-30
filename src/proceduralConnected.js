import {securedFacilityBlueprint} from './proceduralSecurity.js';
import {parseLevel} from './levels.js';
import {mulberry32} from './operation.js';

// A new version, not a mutation of existing saved v1/v2 facilities.
export function connectedFacilityBlueprint(seed){
 const base=securedFacilityBlueprint(seed),grid=base.grid.map(row=>[...row]);
 const random=mulberry32((seed^0x9e3779b9)>>>0);
 const choose=items=>items[Math.floor(random()*items.length)];
 const [,control,servers,logistics,archive,research]=base.zones;
 const wall=logistics.x+logistics.w;
 const doors=[];
 for(let y=logistics.y;y<logistics.y+logistics.h;y++){
  if(grid[y][wall]==='#'&&grid[y][wall-1]==='.'&&grid[y][wall+1]==='.')doors.push(y);
 }
 if(!doors.length)throw new Error('Missing inter-room passage');
 grid[choose(doors)][wall]='+';
 // Optional path links different wings, never the deployment room.
 const source=choose([{zone:control,name:'Control'},{zone:servers,name:'Servidores'}]);
 const target=base.objectiveRoom==='Archivo'?archive:research;
 const occupied=new Set([
  ...base.patrols.flat().map(p=>p.join(',')),
  ...['sensors','terminals','computers','alarms','breakers'].flatMap(k=>base.security[k].map(p=>Math.floor(p.x)+','+Math.floor(p.y))),
  base.intel.x+','+base.intel.y
 ]);
 const entry=zone=>{
  const choices=[];
  for(let y=zone.y;y<zone.y+zone.h;y++)for(let x=zone.x;x<zone.x+zone.w;x++){
   if(grid[y][x]==='.'&&!occupied.has(x+','+y)&&(x===zone.x||x===zone.x+zone.w-1||y===zone.y||y===zone.y+zone.h-1))choices.push([x,y]);
  }
  if(!choices.length)throw new Error('Missing ventilation entry');
  return choose(choices);
 };
 return {...base,grid:grid.map(r=>r.join('')),id:'facility-v3-'+seed,name:'Instalación conectada '+seed,title:'INSTALACIÓN CONECTADA '+seed,subtitle:'Instalación procedural · Pasajes alternativos',bestKey:'tactical-shadowops.facility.v3.'+seed,
  vents:[{id:'vent-cross-wing',a:entry(source.zone),b:entry(target),rooms:[source.name,base.objectiveRoom]}]};
}
export const makeConnectedFacilityLevel=seed=>parseLevel(connectedFacilityBlueprint(seed));
