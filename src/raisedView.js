import {floorKind} from './environment.js';
import {builtCell} from './standingThings.js';
import {WALL_ATLAS_KEY,wallStrip,wallStyle,wallTop} from './wallStyles.js';
import {ENVIRONMENT_ATLAS_KEY,MATERIALS,atlasRect} from './environmentAtlas.js';
// The same square plan seen slightly from the south: walls and furniture stand
// up, show a front and throw a shadow. It is one more picture of the floor,
// under everybody and everything; no rule, click or line of sight knows of it.
export const WALL_UP=.12,FACE=.56,THING_UP=.18,RAISED_DEPTH=-.45;
// Round or odd shapes have no flat front: the picture already shadows them.
const FLAT=new Set(['planter','barrels','motorbike','parkedCar','tyres','sandbags','largeDesk']);
// Open country: the edge of the plan is the dark, not a wall around it.
export const OPEN_COUNTRY=new Set(['coast-road-v1','smugglers-cove-v1','mountain-pass-v1']);
const SHARP=2,MOST=4096;
// Only what somebody could look at: solid rock has no edges to draw.
export function wallSquares(sim){
 const thin=new Set(sim.geometry.obstacles.filter(o=>o.kind==='partition').map(o=>Math.floor(o.x+o.w/2)+','+Math.floor(o.y+o.h/2))),cell=builtCell(sim),open=(x,y)=>x>=0&&y>=0&&x<sim.w&&y<sim.h&&cell(x,y)!=='#',list=[];
 for(let y=0;y<sim.h;y++)for(let x=0;x<sim.w;x++){
  if(open(x,y)||thin.has(x+','+y)||![-1,0,1].some(i=>[-1,0,1].some(j=>open(x+i,y+j))))continue;
  if(OPEN_COUNTRY.has(sim.scenario)&&(!x||!y||x===sim.w-1||y===sim.h-1)){list.push({x,y,edge:true});continue;}
  list.push({x,y,face:open(x,y+1),north:open(x,y-1),west:open(x-1,y),east:open(x+1,y)});
 }
 return list;
}
// A table over six squares is one table, not six.
export function wholePieces(list){
 const left=[...list],out=[],tile=o=>[Math.floor(o.x+.01),Math.floor(o.y+.01)],next=(a,b)=>{const [x,y]=tile(a),[u,v]=tile(b);return Math.abs(x-u)+Math.abs(y-v)===1;};
 const box=g=>{const x=Math.min(...g.map(o=>o.x)),y=Math.min(...g.map(o=>o.y));return {x,y,w:Math.max(...g.map(o=>o.x+o.w))-x,h:Math.max(...g.map(o=>o.y+o.h))-y};};
 while(left.length){
  const group=[left.pop()];for(let i=0;i<group.length;i++)for(let j=left.length-1;j>=0;j--)if(next(group[i],left[j]))group.push(...left.splice(j,1));
  const xs=group.map(o=>tile(o)[0]),ys=group.map(o=>tile(o)[1]),full=(Math.max(...xs)-Math.min(...xs)+1)*(Math.max(...ys)-Math.min(...ys)+1)===group.length;
  if(full){out.push(box(group));continue;}
  const rows=new Map();for(const o of group){const r=tile(o)[1];rows.set(r,[...(rows.get(r)??[]),o]);}
  for(const row of rows.values()){row.sort((p,q)=>p.x-q.x);let run=[row[0]];for(const o of row.slice(1)){if(next(run.at(-1),o))run.push(o);else{out.push(box(run));run=[o];}}out.push(box(run));}
 }
 return out.sort((p,q)=>p.y-q.y||p.x-q.x);
}
function shade(c,x,y,w,h,dark,across=false){
 const g=across?c.createLinearGradient(x,0,x+w,0):c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,`rgba(0,0,0,${dark})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x,y,w,h);
}
export function paintRaised(c,sim,S,{atlas=null,set=null,fronts=null}={}){
 const squares=wallSquares(sim),walls=squares.filter(w=>!w.edge),open=OPEN_COUNTRY.has(sim.scenario),things=wholePieces(sim.geometry.obstacles.filter(o=>o.kind==='furniture'&&!FLAT.has(o.frame)&&!(open&&o.frame==='hedge'))),up=WALL_UP*S,front=FACE*S,lift=THING_UP*S;
 if(open){
  const w=sim.w*S,h=sim.h*S,fade=1.1*S;c.fillStyle='#0a1013';for(const e of squares)if(e.edge)c.fillRect(e.x*S,e.y*S,S,S);
  for(const [x,y,u,v] of [[0,S,0,S+fade],[0,h-S,0,h-S-fade],[S,0,S+fade,0],[w-S,0,w-S-fade,0]]){const g=c.createLinearGradient(x,y,u,v);g.addColorStop(0,'rgba(10,16,19,1)');g.addColorStop(1,'rgba(10,16,19,0)');c.fillStyle=g;if(x===u)c.fillRect(S,Math.min(y,v),w-2*S,fade);else c.fillRect(Math.min(x,u),S,fade,h-2*S);}
 }
 // Shadows first: the lamp is always behind and to the left.
 for(const w of walls){if(w.face)shade(c,w.x*S,(w.y+1)*S,S,.5*S,.55);if(w.east)shade(c,(w.x+1)*S,w.y*S,.35*S,S,.4,true);}
 if(set){
  const k=set.width/(sim.w*S);
  for(const o of things){
   const x=o.x*S,y=o.y*S,w=o.w*S,h=o.h*S;c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x+2,y+h,w,4);c.fillRect(x+w,y+4,3,h-2);
   // Its own south edge, stretched and darkened, makes the front.
   c.drawImage(set,x*k,(y+h-3)*k,w*k,3*k,x,y+h-lift-1,w,lift+1);const g=c.createLinearGradient(0,y+h-lift,0,y+h);g.addColorStop(0,'rgba(0,0,0,.3)');g.addColorStop(1,'rgba(0,0,0,.72)');c.fillStyle=g;c.fillRect(x,y+h-lift,w,lift);
   c.drawImage(set,x*k,y*k,w*k,h*k,x,y-lift,w,h);c.fillStyle='rgba(255,255,255,.16)';c.fillRect(x,y+h-lift-1,w,1);
  }
 }
 const [top,edge]=wallTop(sim.scenario??'black-envelope');
 for(const w of walls){
  const x=w.x*S,y=w.y*S-up,h=w.face?S:S+up;
  c.fillStyle=top;c.fillRect(x,y,S,h);if(atlas){c.globalAlpha=.16;c.drawImage(atlas,...atlasRect(MATERIALS.wallConcrete),x,y,S,S);c.globalAlpha=1;}
  if(w.face){
   // The front stays inside the wall's own square: no floor is hidden by it.
   const t=y+S+up-front,g=c.createLinearGradient(0,t,0,t+front);g.addColorStop(0,'#c9cbbf');g.addColorStop(.1,'#a5a99f');g.addColorStop(.75,'#787f80');g.addColorStop(1,'#454e51');c.fillStyle=g;c.fillRect(x,t,S,front);
   const strip=fronts?wallStrip(wallStyle(sim.scenario??'black-envelope',floorKind(w.x,w.y+1,sim.level??sim.scenario??'black-envelope')),w.x):null;
   if(strip){c.drawImage(fronts,...strip,x,t,S,front);const top=c.createLinearGradient(0,t,0,t+front);top.addColorStop(0,'rgba(255,250,235,.16)');top.addColorStop(.3,'rgba(0,0,0,0)');top.addColorStop(1,'rgba(4,8,12,.34)');c.fillStyle=top;c.fillRect(x,t,S,front);}
   else if(atlas){c.globalAlpha=.25;c.drawImage(atlas,...atlasRect(MATERIALS.wallConcrete,[0,0,1,FACE]),x,t,S,front);c.globalAlpha=1;}
   const dim=.34*(1-Math.max(0,Math.min(1,sim.lightAt(w.x+.5,w.y+1.3))));c.fillStyle=`rgba(6,12,18,${dim.toFixed(3)})`;c.fillRect(x,t,S,front);
   c.fillStyle='rgba(16,22,24,.55)';c.fillRect(x,t+front*.78,S,1);c.fillStyle='rgba(10,14,16,.5)';c.fillRect(x,t+front-3,S,3);
   c.fillStyle='rgba(235,240,232,.5)';c.fillRect(x,t-1,S,1.5);
  }
  c.fillStyle=`rgba(${edge},.42)`;if(w.north)c.fillRect(x,y,S,1);if(w.west)c.fillRect(x,y,1.2,h);if(w.east)c.fillRect(x+S-1.2,y,1.2,h);
 }
 // A thin partition is drawn as thin as it is: its real sides decide who sees whom.
 const panels=sim.geometry.obstacles.filter(o=>o.kind==='partition').sort((a,b)=>a.y-b.y);
 for(const o of panels){
  const x=o.x*S,y=o.y*S,w=o.w*S,h=o.h*S,tall=.3*S,g=c.createLinearGradient(0,y+h-tall,0,y+h);shade(c,x,y+h,w,.3*S,.5);
  g.addColorStop(0,'#c9cbbf');g.addColorStop(.12,'#a5a99f');g.addColorStop(1,'#4d5659');c.fillStyle=g;c.fillRect(x,y+h-tall,w,tall);c.fillStyle='#1b2429';c.fillRect(x,y-tall,w,h);c.fillStyle='rgba(225,238,235,.42)';c.fillRect(x,y-tall,w,1);c.fillRect(x,y-tall,1,h);c.fillRect(x+w-1,y-tall,1,h);
 }
 return {walls:walls.length,things:things.length,panels:panels.length};
}
export function raiseScene(scene,sim,S,key='raised-view'){
 const r=Math.min(SHARP,MOST/(sim.w*S),MOST/(sim.h*S));if(scene.textures.exists(key))scene.textures.remove(key);
 const texture=scene.textures.createCanvas(key,Math.ceil(sim.w*S*r),Math.ceil(sim.h*S*r));if(!texture)return null;
 const image=name=>scene.textures.exists(name)?scene.textures.get(name).getSourceImage():null,c=texture.getContext(),set=image('painted-set');
 c.scale(r,r);paintRaised(c,sim,S,{atlas:image(ENVIRONMENT_ATLAS_KEY),fronts:image(WALL_ATLAS_KEY),set:set?.width===sim.w*80?set:null});texture.refresh();
 return scene.add.image(0,0,key).setOrigin(0,0).setScale(1/r).setDepth(RAISED_DEPTH);
}
// A door seen from the same side. Across the view it is a panel between two
// posts; along it, the top of a slab. Same states, same lamps as always.
export function drawRaisedDoor(g,{x,y,vertical,state,length,color,style=null},S){
 const k=S/48,R=(a,b,w,h)=>g.fillRect(x*S+a*k,y*S+b*k,w*k,h*k);
 const C=style??{slab:0x5d696d,light:0xb9c2be,foot:0x3a474c,groove:0x2a363b,frame:0x8c9693,frameDark:0x3c484c,panels:false};
 if(vertical){
  g.fillStyle(0x10191d,.55);R(14,0,24,48);
  if(state!=='open'){const e=Math.max(0,length-2);g.fillStyle(0x05090b,.5);R(30,2,7,e+10);g.fillStyle(style?C.slab:0x7e8988);R(18,0,12,e);g.fillStyle(style?C.light:0xc3cbc7,.9);R(18,0,2,e);g.fillStyle(style?C.foot:0x4a575b);R(18,e,12,12);g.fillStyle(color,.9);for(let v=4;v<e-3;v+=8)R(23,v,3,4);}
  else{g.fillStyle(color,.7);for(const v of [4,15,26,37]){R(15,v,2,5);R(33,v,2,5);}}
  g.fillStyle(0x0d151a);R(8,39,7,7);R(35,39,7,7);g.fillStyle(color);R(9,40,5,4);R(36,40,5,4);return;
 }
 const top=48*(1-FACE);
 g.fillStyle(0x0a1013,.85);R(0,top,48,48-top);
 if(state!=='open'){g.fillStyle(C.slab);R(5,top,length+2,48-top);g.fillStyle(C.light,.9);R(5,top,length+2,2);g.fillStyle(C.foot);R(5,C.panels?45:40,length+2,C.panels?3:8);g.fillStyle(C.groove);if(C.panels){for(const u of [8,25])if(u+13<length+6){g.fillStyle(C.groove);R(u,top+11,13,12);g.fillStyle(C.light,.35);R(u,top+22,13,1);R(u+12,top+11,1,12);}}else for(let u=14;u<length+2;u+=12)R(u,top+3,1,20);g.fillStyle(color,.85);R(8,top+8,Math.max(0,length-4),2);}
 else{g.fillStyle(0x26343a,.9);R(5,44,38,4);g.fillStyle(color,.7);for(const u of [8,17,26,35])R(u,45,5,2);}
 g.fillStyle(C.frame);R(0,top-3,5,51-top);R(43,top-3,5,51-top);g.fillStyle(C.frameDark);R(4,top,1,48-top);R(43,top,1,48-top);
 g.fillStyle(0x0d151a);R(0,top+2,5,6);R(43,top+2,5,6);g.fillStyle(color);R(1,top+3,3,4);R(44,top+3,3,4);
}
