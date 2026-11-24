// Art layout for Black Envelope. Free-standing props share collision bounds.
import {FURNITURE as furniture} from './furniture.js';
const builtins=[
 {x:3,y:3,frame:'lowCabinet'},{x:4,y:3,frame:'server'},{x:5,y:3,frame:'server'},{x:6,y:3,frame:'lowCabinet'},
 {x:14,y:5,span:2,frame:'largeDesk'},
 {x:3,y:9,frame:'crate'},{x:4,y:9,frame:'crate'}
];
const rugs=[{x:12,y:1,w:5,h:3,color:0x77634c},{x:12,y:9,w:5,h:2,color:0x475762}];
const markings=[{x:2,y:5,w:5,h:1},{x:5,y:8,w:4,h:1},{x:12,y:7,w:5,h:1}];
export const roomLabels=[{x:7.6,y:1.5,text:'01 / ACCESO'},{x:16.5,y:1.25,text:'02 / DIRECCIÓN'},{x:7.4,y:11.5,text:'03 / LOGÍSTICA'},{x:16.5,y:11.5,text:'04 / ARCHIVO'}];
export function interiorPlan(cell){
 const props=[...furniture.filter(p=>cell(p.x,p.y)==='F').map(p=>({...p,mounted:false})),...builtins.filter(p=>Array.from({length:p.span||1},(_,n)=>cell(p.x+n,p.y)).every(c=>c==='#')).map(p=>({...p,mounted:true}))];
 return {props,rugs,markings};
}
export function drawInterior(g,sim,S,renderProp){
 const {props,rugs,markings}=interiorPlan(sim.cell);
 // Flat rugs and painted lanes have no effect on movement or visibility.
 for(const rug of rugs)for(let y=rug.y;y<rug.y+rug.h;y++)for(let x=rug.x;x<rug.x+rug.w;x++){
  if(!['.','F','D'].includes(sim.cell(x,y)))continue;
  const bx=x*S,by=y*S,l=x===rug.x?5:0,t=y===rug.y?5:0,r=x===rug.x+rug.w-1?5:0,b=y===rug.y+rug.h-1?5:0;
  g.fillStyle(rug.color,.28);g.fillRect(bx+l,by+t,S-l-r,S-t-b);
  g.fillStyle(0xb6a88b,.22);if(l)g.fillRect(bx+l,by+t,1,S-t-b);if(r)g.fillRect(bx+S-r-1,by+t,1,S-t-b);if(t)g.fillRect(bx+l,by+t,S-l-r,1);if(b)g.fillRect(bx+l,by+S-b-1,S-l-r,1);
 }
 for(const lane of markings)for(let x=lane.x;x<lane.x+lane.w;x++){
  if(sim.cell(x,lane.y)!=='.')continue;
  const bx=x*S,by=lane.y*S;
  g.fillStyle(0xb4ad87,.30);g.fillRect(bx+7,by+S*.76,S-14,2);
  if(x===lane.x||x===lane.x+lane.w-1){g.fillRect(bx+7,by+S*.76-5,2,7);}
 }
 for(const p of props){
  const bx=p.x*S,by=p.y*S,span=p.span||1,width=span*S;
  if(!p.mounted){
   const bounds=sim.geometry.obstacles.find(o=>o.kind==='furniture'&&Math.floor(o.x)===p.x&&Math.floor(o.y)===p.y);
   if(bounds){
    const x=bounds.x*S,y=bounds.y*S,w=bounds.w*S,h=bounds.h*S;
    g.fillStyle(0x0c1418,.35);g.fillRect(x+2,y+3,w,h);
    // Delineate the same conservative footprint in both premium and fallback art.
    g.fillStyle(0x27343a,.65);g.fillRect(x,y,w,h);g.lineStyle(1,0x9aa5a5,.35);g.strokeRect(x,y,w,h);
    if(renderProp(p,Math.max(w,h),bounds))continue;
    const color={desk:0x75604a,crate:0x606449,cabinet:0x626d70,server:0x293b43}[p.frame];
    g.fillStyle(color);g.fillRect(x,y,w,h);g.lineStyle(1,0xb9b8a6,.45);g.strokeRect(x,y,w,h);
    g.fillStyle(0x18232a,.8);g.fillRect(x+w*.18,y+h*.18,w*.64,h*.22);
    g.fillStyle(p.frame==='server'?0x72c8b5:0xc9b899,.75);g.fillRect(x+w*.2,y+h*.55,w*.35,h*.1);
    continue;
   }
  }
  // Built-in equipment sits within the existing wall footprint, never on an open tile.
  if(p.mounted){g.fillStyle(0x182127);g.fillRect(bx+2,by+5,width-4,S-10);g.lineStyle(1,0x718087,.42);g.strokeRect(bx+2,by+5,width-4,S-10);}
  else{g.fillStyle(0x0c1418,.42);g.fillRect(bx+5,by+7,S-7,S-7);}
  const size=span>1?56:({desk:44,crate:38,cabinet:41,server:42,lowCabinet:37}[p.frame]||38);
  if(renderProp(p,size))continue;
  const inset=p.mounted?9:5;
  const color={largeDesk:0x75604a,desk:0x75604a,crate:0x606449,cabinet:0x626d70,server:0x293b43,lowCabinet:0x59646a}[p.frame];
  g.fillStyle(color);g.fillRect(bx+inset,by+inset,width-2*inset,S-2*inset);g.lineStyle(1,0xb9b8a6,.45);g.strokeRect(bx+inset,by+inset,width-2*inset,S-2*inset);
  if(p.frame==='server'){for(let i=0;i<3;i++){g.fillStyle(0x111e24);g.fillRect(bx+inset+3,by+inset+3+i*7,S-2*inset-6,5);g.fillStyle(0x72c8b5);g.fillRect(bx+inset+5,by+inset+4+i*7,4,2);}}
  else if(p.frame==='desk'||p.frame==='largeDesk'){g.fillStyle(0x212d32);g.fillRect(bx+inset+4,by+inset+3,13,9);g.fillStyle(0xd5c7a6);g.fillRect(bx+inset+5,by+inset+16,8,6);if(span>1){g.fillStyle(0x202a30);g.fillRect(bx+width-31,by+inset+4,19,9);g.fillStyle(0xc8bca0);g.fillRect(bx+width-29,by+inset+17,14,6);}}
  else{g.lineStyle(1,0xc0bba6,.55);g.lineBetween(bx+inset+3,by+S/2,bx+S-inset-3,by+S/2);}
 }
 return props.length;
}
