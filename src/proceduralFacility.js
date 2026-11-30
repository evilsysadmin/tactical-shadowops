import {parseLevel} from './levels.js';
import {mulberry32} from './operation.js';

// Separate seed namespace: existing BE operation codes never change meaning.
// This first generator builds a six-room facility around a two-tile corridor.
export function facilityBlueprint(seed){
 if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)throw new RangeError('Invalid facility seed');
 const random=mulberry32(seed),int=(a,b)=>a+Math.floor(random()*(b-a+1));
 const w=int(26,29),h=int(17,19),corr=int(7,8);
 const grid=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>x===0||y===0||x===w-1||y===h-1?'#':'.'));
 const upper=[0,int(7,8),int(15,18),w-1],lower=[0,int(8,10),int(17,20),w-1];
 const definitions=[
  ['Acceso','concrete','cabinet','#d9c3a1'],['Control','office','desk','#ffdb9e'],['Servidores','datacenter','server','#a8bcd9'],
  ['Logística','service','crate','#b3d5c7'],['Archivo','archive','cabinet','#c2b9d1'],['Investigación','cleanroom','desk','#c3e1dc']
 ];
 const rooms=[],zones=[],lights=[],furniture=[],patrols=[];
 for(const [row,edges,y0,y1,wallY] of [[0,upper,1,corr-1,corr],[1,lower,corr+3,h-2,corr+3-1]]){
  for(let x=1;x<w-1;x++)grid[wallY][x]='#';
  for(const x of edges.slice(1,-1))for(let y=y0;y<=y1;y++)grid[y][x]='#';
  for(let col=0;col<3;col++){
   const index=row*3+col,[name,kind,frame,color]=definitions[index],x0=edges[col]+1,x1=edges[col+1]-1;
   const mid=int(x0+1,x1-1);
   grid[wallY][mid]='+';
   rooms.push({x:(x0+x1+1)/2,y:y0+.35,text:String(index+1).padStart(2,'0')+' / '+name.toUpperCase()});
   zones.push({kind,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1});
   lights.push({x:mid+.5,y:(y0+y1+1)/2,color,radius:3.3,strength:.3,zone:kind});
   if(index===0)continue; // Preserve the original engine's two deployment positions.
   // Keep the entire patrol rectangle and the corridor approach free.
   const fx=x0,fy=y0+1;
   grid[fy][fx]='F';furniture.push({x:fx,y:fy,frame,w:.72,h:.75});
   const loop=[[x0+1,y0+1],[x1-1,y0+1],[x1-1,y1-1],[x0+1,y1-1]];
   if(random()<.5)loop.reverse();
   patrols.push(loop);
  }
  // An extra connecting door joins the two non-entry rooms in each wing.
  grid[int(y0+1,y1-1)][edges[2]]='+';
 }
 // A separate dossier room from entry; optional evidence in a third room.
 const objectiveCol=int(1,2),objectiveX=lower[objectiveCol]+1,objectiveY=h-2;
 const intel={x:upper[2]+2,y:1,room:'Servidores'};
 grid[1][1]='E';grid[objectiveY][objectiveX]='D';
 return {
  id:'facility-v1-'+seed,name:'Instalación '+seed,title:'INSTALACIÓN '+seed,subtitle:'Instalación procedural · Recuperación de expediente',
  button:'select-facility',bestKey:'tactical-shadowops.facility.v1.'+seed,
  objectiveRoom:definitions[3+objectiveCol][0],exitRoom:'Acceso',grid:grid.map(row=>row.join('')),
  rooms,zones,lights,floor:'service',furniture,patrols,intel,security:{}
 };
}
export const makeFacilityLevel=seed=>parseLevel(facilityBlueprint(seed));
