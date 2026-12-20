import {parseLevel} from './levels.js';
import {mulberry32} from './operation.js';

// New typology with its own immutable identity; v1/v2 facilities are unchanged.
export function warehouseBlueprint(seed){
 if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)throw new RangeError('Invalid warehouse seed');
 const random=mulberry32(seed^0x57415245),int=(a,b)=>a+Math.floor(random()*(b-a+1));
 const w=int(29,33),h=int(19,22),east=w-9,split=int(9,11),entryWidth=int(6,7);
 const grid=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>x===0||y===0||x===w-1||y===h-1?'#':'.'));
 // Enclosed deployment vestibule, a large open storage hall, two east rooms.
 for(let y=1;y<=5;y++)grid[y][entryWidth]='#';
 for(let x=1;x<=entryWidth;x++)grid[5][x]='#';
 grid[5][4]='+';
 for(let y=1;y<h-1;y++)grid[y][east]='#';
 for(let x=east+1;x<w-1;x++)grid[split][x]='#';
 const controlDoor=int(3,split-2),archiveDoor=int(split+2,h-4),alternate=h-2;
 grid[controlDoor][east]='+';grid[archiveDoor][east]='+';grid[alternate][east]='+';
 grid[split][east+4]='+';
 const furniture=[];
 const place=(x,y,frame)=>{if(grid[y][x]!=='.')throw new Error('Invalid warehouse furniture');grid[y][x]='F';furniture.push({x,y,frame,w:.8,h:.75});};
 // Three islands of storage racks; keep wide cross-aisles and perimeter clear.
 const bays=[];
 for(let x=9;x<=east-4;x+=4){
  const shift=int(0,1);
  for(const start of [4+shift,10+shift]){for(let dy=0;dy<3;dy++)place(x,start+dy,'crate');bays.push({x,y:start,w:1,h:3});}
 }
 place(east+1,2,'desk');place(east+1,split+1,'cabinet');
 grid[1][1]='E';
 const ox=w-3,oy=h-3;
 grid[oy][ox]='D';
 const intel={x:w-3,y:2,room:'Control'};
 const patrols=[
  // Row 8 is the clear cross-aisle for either rack offset.
  [[8,3],[east-2,3],[east-2,8],[8,8]],
  [[3,8],[7,8],[7,h-3],[3,h-3]],
  [[8,h-3],[east-2,h-3],[east-2,14],[8,14]],
  [[east+2,3],[w-3,3],[w-3,split-2],[east+2,split-2]],
  [[east+2,split+2],[w-3,split+2],[w-3,h-4],[east+2,h-4]]
 ];
 for(const loop of patrols)if(random()<.5)loop.reverse();
 const zones=[{kind:'concrete',x:1,y:1,w:entryWidth-1,h:4},{kind:'office',x:east+1,y:1,w:w-east-2,h:split-1},{kind:'archive',x:east+1,y:split+1,w:w-east-2,h:h-split-2}];
 return {
  id:'warehouse-proc-v1-'+seed,name:'Almacén '+seed,title:'ALMACÉN '+seed,subtitle:'Almacén procedural · Pasillos de carga',
  button:'select-procedural-warehouse',bestKey:'tactical-shadowops.warehouse-proc.v1.'+seed,
  objectiveRoom:'Archivo',exitRoom:'Acceso',grid:grid.map(row=>row.join('')),furniture,patrols,intel,zones,floor:'service',
  rooms:[{x:3.5,y:1.35,text:'01 / ACCESO'},{x:(east+1)/2,y:8.5,text:'02 / ALMACÉN'},{x:east+4,y:1.35,text:'03 / CONTROL'},{x:east+4,y:split+1.35,text:'04 / ARCHIVO'}],
  lights:[{x:4,y:2.5,color:'#d9c3a1',radius:3,strength:.3,zone:'concrete'},{x:east-2,y:8.5,color:'#b3d5c7',radius:5,strength:.3,zone:'service'},{x:east+4,y:4,color:'#ffdb9e',radius:3.5,strength:.3,zone:'office'},{x:east+4,y:h-4,color:'#a8bcd9',radius:3.5,strength:.3,zone:'archive'}],
  security:{sensors:[{id:'sensor-archive',x:w-2.5,y:split+1.5,facing:135,sweep:.4,period:6,range:4,arc:.48}],terminals:[{id:'terminal-control',x:east+2.5,y:2.5,room:'Control',links:['sensor-archive']}],locks:[[east,archiveDoor]]},
  interior:{markings:[{x:8,y:8,w:east-8,h:1},{x:8,y:h-2,w:east-8,h:1}],bays}
 };
}
export const makeWarehouseLevel=seed=>parseLevel(warehouseBlueprint(seed));
