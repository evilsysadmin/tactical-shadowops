import {parseLevel} from './levels.js';
import {mulberry32} from './operation.js';

// Separate seed namespace. Two isolated server halls share redundant cross-passages.
export function datacenterBlueprint(seed){
 if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)throw new RangeError('Invalid datacenter seed');
 const random=mulberry32((seed^0x44433131)>>>0),int=(a,b)=>a+Math.floor(random()*(b-a+1));
 const w=int(32,36),h=int(23,26),east=w-8,mid=int(10,12);
 const grid=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>x===0||y===0||x===w-1||y===h-1?'#':'.'));
 for(let y=1;y<h-1;y++){grid[y][8]='#';grid[y][east]='#';}
 for(let x=1;x<8;x++)grid[6][x]='#';
 grid[6][4]='+';grid[3][8]='+';grid[h-4][8]='+';
 for(let x=9;x<east;x++)grid[mid][x]='#';
 grid[mid][10]='+';grid[mid][east-2]='+';
 for(let x=east+1;x<w-1;x++)grid[mid][x]='#';
 grid[mid][east+3]='+';
 grid[int(3,5)][east]='+';
 const lockedY=int(mid+3,mid+5);grid[lockedY][east]='+';grid[h-3][east]='+';
 const furniture=[];
 const place=(x,y,frame,width=.62,height=.82)=>{
  if(grid[y][x]!=='.')throw new Error('Invalid datacenter furniture');
  grid[y][x]='F';furniture.push({x,y,frame,w:width,h:height});
 };
 // Rack islands leave two continuous side aisles and cross-aisles between rows.
 for(let x=12+int(0,1);x<=east-4;x+=3){
  for(const start of [4+int(0,1),mid+3+int(0,1)])for(let dy=0;dy<3;dy++)place(x,start+dy,'server');
 }
 place(1,8,'cabinet',.48,.82);place(east+1,2,'desk',.86,.7);place(east+1,mid+1,'cabinet',.48,.82);
 grid[1][1]='E';grid[h-2][w-3]='D';
 const intel={x:w-3,y:1,room:'Control'};
 const patrols=[
  [[10,2],[east-2,2],[east-2,mid-2],[10,mid-2]],
  [[10,mid+2],[east-2,mid+2],[east-2,h-3],[10,h-3]],
  [[2,8],[6,8],[6,h-3],[2,h-3]],
  [[east+2,3],[w-3,3],[w-3,mid-2],[east+2,mid-2]],
  [[east+2,mid+2],[w-3,mid+2],[w-3,h-3],[east+2,h-3]]
 ];
 for(const loop of patrols)if(random()<.5)loop.reverse();
 const zones=[
  {kind:'concrete',x:1,y:1,w:7,h:5},
  {kind:'service',x:1,y:7,w:7,h:h-8},
  {kind:'datacenter',x:9,y:1,w:east-9,h:mid-1},
  {kind:'datacenter',x:9,y:mid+1,w:east-9,h:h-mid-2},
  {kind:'office',x:east+1,y:1,w:w-east-2,h:mid-1},
  {kind:'archive',x:east+1,y:mid+1,w:w-east-2,h:h-mid-2}
 ];
 return {
  id:'datacenter-proc-v1-'+seed,name:'Centro de datos '+seed,title:'CENTRO DE DATOS '+seed,subtitle:'Centro de datos procedural · Dos salas de servidores',
  button:'select-procedural-datacenter',bestKey:'tactical-shadowops.datacenter-proc.v1.'+seed,
  objectiveRoom:'Archivo seguro',exitRoom:'Acceso',grid:grid.map(r=>r.join('')),furniture,patrols,intel,zones,floor:'service',
  rooms:[{x:4,y:1.35,text:'01 / ACCESO'},{x:4,y:7.35,text:'02 / SERVICIO'},{x:(east+9)/2,y:1.35,text:'03 / SALA A'},{x:(east+9)/2,y:mid+1.35,text:'04 / SALA B'},{x:east+4,y:1.35,text:'05 / CONTROL'},{x:east+4,y:mid+1.35,text:'06 / ARCHIVO SEGURO'}],
  lights:[{x:4,y:3,color:'#d9c3a1',radius:3,strength:.26,zone:'concrete'},{x:4,y:h-5,color:'#b3d5c7',radius:4,strength:.28,zone:'service'},{x:(east+9)/2,y:mid/2,color:'#7fb6e8',radius:5,strength:.3,zone:'datacenter'},{x:(east+9)/2,y:(mid+h)/2,color:'#8ec2e9',radius:5,strength:.3,zone:'datacenter'},{x:east+4,y:4,color:'#ffd49a',radius:4,strength:.3,zone:'office'},{x:east+4,y:h-5,color:'#b6c4df',radius:4,strength:.3,zone:'archive'}],
  security:{
   sensors:[{id:'sensor-hall-a',x:east-1.5,y:1.5,facing:135,sweep:.4,period:6,range:5,arc:.45},{id:'sensor-hall-b',x:east-1.5,y:mid+1.5,facing:135,sweep:.4,period:7,range:5,arc:.45},{id:'sensor-archive',x:w-2.5,y:mid+1.5,facing:135,sweep:.4,period:6,range:3.5,arc:.45}],
   terminals:[{id:'terminal-control',x:east+2.5,y:2.5,room:'Control',links:['sensor-hall-a','sensor-hall-b','sensor-archive']}],
   computers:[{id:'computer-control',x:east+3.5,y:1.5,room:'Control'}],
   alarms:[{id:'alarm-service',x:3.5,y:7.5,room:'Servicio'}],
   breakers:[{id:'breaker-service',x:2.5,y:h-2.5,room:'Servicio',zones:['datacenter']}],
   locks:[[east,lockedY]]
  },
  interior:{markings:[{x:11,y:3,w:east-13,h:1},{x:11,y:mid+2,w:east-13,h:1}]}
 };
}
export const makeDatacenterLevel=seed=>parseLevel(datacenterBlueprint(seed));
