import {parseLevel} from './levels.js';
import {mulberry32} from './operation.js';

// Separate identity: this generator never changes earlier facility or warehouse seeds.
export function labBlueprint(seed){
 if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)throw new RangeError('Invalid lab seed');
 const random=mulberry32((seed^0x4c414231)>>>0),int=(a,b)=>a+Math.floor(random()*(b-a+1));
 const w=int(30,34),h=int(23,26),left=int(11,12),right=w-int(9,10),top=8,bottom=h-9;
 const grid=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>x===0||y===0||x===w-1||y===h-1?'#':'.'));
 // Entry vestibule, isolated north server wing, south security wing.
 for(let y=1;y<=5;y++)grid[y][7]='#';
 for(let x=1;x<=7;x++)grid[5][x]='#';
 grid[5][4]='+';
 for(let y=1;y<=5;y++)grid[y][8]='#';
 for(let x=8;x<w-1;x++)grid[5][x]='#';
 grid[5][int(12,15)]='+';grid[5][w-5]='+';
 for(let y=h-6;y<h-1;y++)grid[y][8]='#';
 for(let x=8;x<w-1;x++)grid[h-6][x]='#';
 grid[h-6][int(12,15)]='+';grid[h-6][w-5]='+';
 // The central cleanroom creates a ring rather than a single corridor spine.
 for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++)if(y===top||y===bottom||x===left||x===right)grid[y][x]='#';
 const lockX=int(left+2,right-2);
 grid[top][lockX]='+';grid[bottom][right-2]='+';grid[int(top+2,bottom-2)][right]='+';
 const furniture=[];
 const place=(x,y,frame,width=.68,height=.78)=>{
  if(grid[y][x]!=='.')throw new Error('Invalid lab furniture');
  grid[y][x]='F';furniture.push({x,y,frame,w:width,h:height});
 };
 // Racks and benches never touch the perimeter patrol lanes.
 for(let x=12+int(0,1);x<=w-5;x+=3)place(x,3,'server');
 for(let x=left+3;x<=right-3;x+=2)place(x,top+2,'desk',.8,.7);
 for(let x=13;x<=w-5;x+=4)place(x,h-4,'cabinet');
 grid[1][1]='E';
 grid[bottom-1][right-2]='D';
 const intel={x:w-3,y:1,room:'Servidores'};
 const patrols=[
  [[10,2],[w-3,2],[w-3,4],[10,4]],
  [[left+1,top+1],[right-1,top+1],[right-1,bottom-1],[left+1,bottom-1]],
  [[10,h-5],[w-3,h-5],[w-3,h-3],[10,h-3]],
  [[9,7],[w-4,7],[w-4,h-7],[9,h-7]],
  [[2,8],[6,8],[6,h-3],[2,h-3]]
 ];
 for(const loop of patrols)if(random()<.5)loop.reverse();
 const zones=[
  {kind:'concrete',x:1,y:1,w:6,h:4},
  {kind:'datacenter',x:9,y:1,w:w-10,h:4},
  {kind:'cleanroom',x:left+1,y:top+1,w:right-left-1,h:bottom-top-1},
  {kind:'office',x:9,y:h-5,w:w-10,h:4}
 ];
 return {
  id:'lab-proc-v1-'+seed,name:'Laboratorio '+seed,title:'LABORATORIO '+seed,subtitle:'Laboratorio procedural · Sala limpia y anillo de seguridad',
  button:'select-procedural-lab',bestKey:'tactical-shadowops.lab-proc.v1.'+seed,
  objectiveRoom:'Sala limpia',exitRoom:'Acceso',grid:grid.map(r=>r.join('')),furniture,patrols,intel,zones,floor:'service',
  rooms:[{x:3.5,y:1.35,text:'01 / ACCESO'},{x:w/2,y:1.35,text:'02 / SERVIDORES'},{x:(left+right)/2,y:top+1.35,text:'03 / SALA LIMPIA'},{x:w/2,y:h-4.65,text:'04 / SEGURIDAD'},{x:4,y:7,text:'05 / SERVICIO'}],
  lights:[{x:3.5,y:2.5,color:'#d9c3a1',radius:3,strength:.26,zone:'concrete'},{x:w/2,y:2.5,color:'#7fb6e8',radius:5,strength:.3,zone:'datacenter'},{x:(left+right)/2,y:(top+bottom)/2,color:'#eef5f2',radius:4,strength:.32,zone:'cleanroom'},{x:w/2,y:h-3.5,color:'#ffd49a',radius:4,strength:.3,zone:'office'}],
  vents:[{id:'vent-service-lab',a:[3,h-4],b:[left+1,top+2],rooms:['Servicio','Sala limpia']}],
  security:{
   sensors:[{id:'sensor-cleanroom',x:right-1.5,y:top+1.5,facing:135,sweep:.4,period:6,range:4,arc:.48},{id:'sensor-servers',x:w-2.5,y:4.5,facing:180,sweep:.3,period:7,range:4,arc:.4}],
   terminals:[{id:'terminal-security',x:10.5,y:h-2.5,room:'Seguridad',links:['sensor-cleanroom','sensor-servers']}],
   computers:[{id:'computer-servers',x:10.5,y:1.5,room:'Servidores'}],
   alarms:[{id:'alarm-security',x:w-2.5,y:h-2.5,room:'Seguridad'}],
   breakers:[{id:'breaker-service',x:2.5,y:h-2.5,room:'Servicio',zones:['datacenter','cleanroom']}],
   locks:[[lockX,top]]
  },
  interior:{markings:[{x:9,y:6,w:w-10,h:1},{x:9,y:h-7,w:w-10,h:1}]}
 };
}
export const makeLabLevel=seed=>parseLevel(labBlueprint(seed));
