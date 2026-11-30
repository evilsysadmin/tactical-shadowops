import {facilityBlueprint} from './proceduralFacility.js';
import {parseLevel} from './levels.js';

// Preserve v1 seed identities and saved missions. The secured variant is v2.
export function securedFacilityBlueprint(seed){
 const base=facilityBlueprint(seed),grid=base.grid.map(row=>[...row]);
 const [,control,servers,logistics,archive,research]=base.zones;
 // A room-connecting door may otherwise open directly into a furniture tile.
 // Move only that furniture to its unused corner; leave v1 untouched.
 for(const p of base.furniture){
  if(grid[p.y][p.x-1]!=='+'||grid[p.y-1][p.x]!=='.')continue;
  grid[p.y][p.x]='.';p.y--;grid[p.y][p.x]='F';
 }
 const objective=base.objectiveRoom==='Archivo'?archive:research;
 const point=(zone,dx,dy)=>({x:zone.x+dx+.5,y:zone.y+dy+.5});
 const sensor=(zone,id)=>({
  id,...point(zone,zone.w-1,0),facing:135,sweep:.4,period:6,range:3.5,arc:.48
 });
 const sensors=[sensor(servers,'sensor-servers'),sensor(objective,'sensor-objective')];
 const lockY=objective.y-1;
 const lockX=Array.from({length:objective.w},(_,i)=>objective.x+i).find(x=>grid[lockY][x]==='+');
 if(lockX===undefined)throw new Error('Missing objective room entrance');
 return {...base,grid:grid.map(row=>row.join('')),id:'facility-v2-'+seed,name:'Instalación segura '+seed,title:'INSTALACIÓN SEGURA '+seed,
  subtitle:'Instalación procedural · Seguridad electrónica',bestKey:'tactical-shadowops.facility.v2.'+seed,
  security:{
   sensors,
   terminals:[{id:'terminal-control',...point(control,2,0),room:'Control',links:sensors.map(s=>s.id)}],
   computers:[{id:'computer-logistics',...point(logistics,2,0),room:'Logística'}],
   alarms:[{id:'alarm-archive',...point(archive,archive.w-1,1),room:'Archivo'}],
   breakers:[{id:'breaker-logistics',...point(logistics,logistics.w-1,0),room:'Logística',zones:['datacenter','archive','cleanroom']}],
   locks:[[lockX,lockY]]
  }
 };
}
export const makeSecuredFacilityLevel=seed=>parseLevel(securedFacilityBlueprint(seed));
