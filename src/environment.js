// Static art only: the simulation remains authoritative for every blocked tile.
// Floor zones and lights come from the map data (maps/*.json); calls without
// a scenario id get Black Envelope.
import {resolveLevel,zoneAt} from './levels.js';
import {plainThreshold} from './wallStyles.js';
import {builtCell} from './standingThings.js';
import {bakeMaterialEnvironment,floorMaterial,wallMaterial,MATERIALS} from './environmentAtlas.js';
export function floorKind(x,y,scenario){return zoneAt(resolveLevel(scenario),x,y);}
export function tileNoise(x,y,salt=0){let n=Math.imul(x+19,374761393)^Math.imul(y+31,668265263)^Math.imul(salt+1,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
export function exposedEdges(cell,x,y){return {north:cell(x,y-1)!=='#',east:cell(x+1,y)!=='#',south:cell(x,y+1)!=='#',west:cell(x-1,y)!=='#'};}
export function wallFaces(edges,S){
 const t=S*.17,h=S*.035;
 const faces=[];
 if(edges.north)faces.push({rect:[0,0,S,t],highlight:[0,0,S,h]});
 if(edges.south)faces.push({rect:[0,S-t,S,t],highlight:[0,S-t,S,h]});
 if(edges.west)faces.push({rect:[0,0,t,S],highlight:[0,0,h,S]});
 if(edges.east)faces.push({rect:[S-t,0,t,S],highlight:[S-t,0,h,S]});
 return faces;
}
// Cosmetic wall-face relief; all details are contained in the existing face.
export function wallFinish(face,x,y){
 const [fx,fy,fw,fh]=face.rect,horizontal=fw>=fh;
 const length=horizontal?fw:fh,depth=horizontal?fh:fw,marks=[];
 const add=(u,v,l,d,color,alpha)=>marks.push({rect:horizontal?[fx+u*length,fy+v*depth,l*length,d*depth]:[fx+v*depth,fy+u*length,d*depth,l*length],color,alpha});
 const far=horizontal?fy>0:fx>0;
 add(0,0,1,1,far?0x3e4c54:0x596b72,1);
 add(0,.23,1,.22,0x9ca9aa,.12);
 add(0,.76,1,.24,0x101a20,.48);
 const joint=.32+tileNoise(x,y,103)*.34;
 add(joint,.32,.018,.44,0x18242a,.42);
 add(joint+.018,.32,.012,.44,0xa0aaa8,.18);
 return marks;
}
// Static, directional contact shadows. Rectangles stay inside their own floor tile.
export function floorContactShadows(cell,x,y,S){
 const out=[],sides=[['north',x,y-1,1],['west',x-1,y,1],['south',x,y+1,.52],['east',x+1,y,.52]];
 for(const [side,nx,ny,strength] of sides){
  if(cell(nx,ny)!=='#')continue;
  const strip=S/24;
  for(let i=0;i<8;i++){
   const offset=i*strip,alpha=.16*(1-i/8)**2*strength;
   const rect=side==='north'?[0,offset,S,strip]:side==='west'?[offset,0,strip,S]:side==='south'?[0,S-offset-strip,S,strip]:[S-offset-strip,0,strip,S];
   out.push({rect,alpha});
  }
 }
 // Tight diagonal contact only where a solid corner meets an otherwise open tile.
 const corner=S*.12;
 for(const dx of [-1,1])for(const dy of [-1,1]){
  if(cell(x+dx,y+dy)!=='#'||cell(x+dx,y)==='#'||cell(x,y+dy)==='#')continue;
  const strength=dx<0&&dy<0?.075:.04;
  out.push({rect:[dx<0?0:S-corner,dy<0?0:S-corner,corner,corner],alpha:strength});
 }
 return out;
}
const palettes={concrete:[0x354249,0x6a7778],service:[0x343b3c,0x68736b],office:[0x49483f,0x89765a],archive:[0x353e46,0x6b7b85],datacenter:[0x26323b,0x48616f],cleanroom:[0x56605f,0x8b9897],sand:[0x8c7449,0xc9a86c]};
// Art-only wear, generated deterministically once during the existing texture bake.
// Low contrast and strictly inside the tile: no new objects or navigational cues.
export function surfaceWear(kind,x,y,S){
 const marks=[];
 const add=(u,v,w,h,color,alpha)=>marks.push({rect:[u*S,v*S,w*S,h*S],color,alpha});
 const n=i=>tileNoise(x,y,i+90);
 if(kind==='concrete'||kind==='service'||kind==='archive'){
  const u=.08+n(0)*.46,v=.08+n(1)*.52;
  add(u,v,.12+n(2)*.24,.05+n(3)*.10,0x111c21,.08+n(4)*.06);
  for(let i=0;i<4;i++)add(.08+n(5+i*3)*.68,.1+n(6+i*3)*.78,.04+n(7+i*3)*.15,.016,i%2?0xa9b8b2:0x11191c,.10);
  if(kind==='service'&&n(18)>.55){add(.19,.28,.52,.025,0x1d2528,.16);add(.19,.32,.52,.025,0x1d2528,.10);}
 }else if(kind==='office'){
  for(let i=0;i<3;i++)add(.06+n(i*3)*.40,.08+n(i*3+1)*.78,.13+n(i*3+2)*.28,.012,0xc0ad8e,.10);
 }else if(kind==='sand'){
  for(let i=0;i<4;i++)add(.02+n(i*3)*.5,.08+n(i*3+1)*.84,.18+n(i*3+2)*.3,.014,i%2?0xe0c58c:0x5f4b2b,.13);
  for(let i=0;i<5;i++)add(.05+n(20+i*2)*.88,.05+n(21+i*2)*.88,.022,.018,i%2?0x4f402a:0xd8c092,.3);
 }else if(kind==='datacenter'||kind==='cleanroom'){
  const color=kind==='datacenter'?0x93abb3:0xd9e1d9;
  add(.06,.06,.025,.025,color,.25);add(.915,.915,.025,.025,color,.22);
 }
 return marks;
}
// Large-scale floor variation, so a big room is not one even sheet of tiles:
// a soft multi-tile shade (bilinear over 4-tile blocks, never a visible
// block edge), the odd oil or water stain on hard floors and hairline cracks
// in concrete. Paint only: deterministic per tile, no collision or sight.
export const FLOOR_MACRO={block:4,shade:.07,stainChance:.11,crackChance:.07};
const HARD_FLOORS=new Set(['concrete','service']);
export function floorMacro(kind,x,y,S){
 const marks=[];
 const block=FLOOR_MACRO.block,bx=Math.floor(x/block),by=Math.floor(y/block);
 const fx=(x%block+.5)/block,fy=(y%block+.5)/block,corner=(i,j)=>tileNoise(bx+i,by+j,311);
 const field=corner(0,0)*(1-fx)*(1-fy)+corner(1,0)*fx*(1-fy)+corner(0,1)*(1-fx)*fy+corner(1,1)*fx*fy;
 const shade=(field-.5)*2*FLOOR_MACRO.shade;
 if(Math.abs(shade)>.004)marks.push({type:'rect',rect:[0,0,S,S],color:shade<0?0x070c0f:0xb4c2bd,alpha:Math.abs(shade)*(shade<0?1:.55)});
 const n=i=>tileNoise(x,y,i+420);
 if(HARD_FLOORS.has(kind)&&n(0)<FLOOR_MACRO.stainChance){
  const cx=(.3+n(1)*.4)*S,cy=(.3+n(2)*.4)*S,w=(.45+n(3)*.45)*S,h=w*(.45+n(4)*.35),oil=n(5)<.6;
  const color=oil?0x080b0c:0x1b2a2f;
  marks.push({type:'ellipse',at:[cx,cy,w,h],color,alpha:oil?.10:.08});
  marks.push({type:'ellipse',at:[cx+w*.06,cy-h*.04,w*.62,h*.6],color,alpha:oil?.09:.06});
 }
 if(kind==='concrete'&&n(6)<FLOOR_MACRO.crackChance){
  const pts=[[n(7)*.3,.15+n(8)*.7]];
  for(let i=1;i<4;i++){const [px,py]=pts[i-1];pts.push([Math.min(1,px+.22+n(8+i)*.14),Math.max(.05,Math.min(.95,py+(n(12+i)-.5)*.34))]);}
  marks.push({type:'path',points:pts.map(([u,v])=>[u*S,v*S]),color:0x070d10,alpha:.42,width:1});
  marks.push({type:'path',points:pts.map(([u,v])=>[u*S,v*S+1]),color:0xa9b8b2,alpha:.07,width:1});
 }
 return marks;
}
function paintFloorMacro(g,marks,bx,by){
 for(const m of marks){
  if(m.type==='rect'){g.fillStyle(m.color,m.alpha);g.fillRect(bx+m.rect[0],by+m.rect[1],m.rect[2],m.rect[3]);}
  else if(m.type==='ellipse'){g.fillStyle(m.color,m.alpha);g.fillEllipse(bx+m.at[0],by+m.at[1],m.at[2],m.at[3]);}
  else if(m.type==='path'){g.lineStyle(m.width,m.color,m.alpha);for(let i=1;i<m.points.length;i++)g.lineBetween(bx+m.points[i-1][0],by+m.points[i-1][1],bx+m.points[i][0],by+m.points[i][1]);}
 }
}
// Architectural floor trim belongs to the existing room material. It is
// painted only against solid walls (never along doors or thin partitions).
// Low contrast and inset from the wall so it reads as a skirting board,
// not as a second collision edge.
const trimMaterials={
 concrete:[0x1d2b31,0x829498],service:[0x222e30,0x87948a],
 office:[0x342c25,0xad9775],archive:[0x25333e,0x8597a3],
 datacenter:[0x17262e,0x6d8b98],cleanroom:[0x374649,0xb7c5c0]
};
export function roomSkirting(cell,x,y,S,kind,hasPartition=()=>false){
 if(cell(x,y)==='#'||cell(x,y)==='D'||hasPartition(x,y))return [];
 const [base,edge]=trimMaterials[kind]??trimMaterials.concrete;
 const marks=[],sides=[['north',0,-1],['east',1,0],['south',0,1],['west',-1,0]];
 for(const [side,dx,dy] of sides){
  if(cell(x+dx,y+dy)!=='#'||hasPartition(x+dx,y+dy))continue;
  const rect=(inset,thick)=>side==='north'?[0,inset,S,thick]:side==='south'?[0,S-inset-thick,S,thick]:side==='west'?[inset,0,thick,S]:[S-inset-thick,0,thick,S];
  marks.push({rect:rect(0,S*.055),color:base,alpha:.60},
   {rect:rect(S*.055,S*.018),color:edge,alpha:.32},
   {rect:rect(S*.073,S*.022),color:0x101a20,alpha:.18});
 }
 return marks;
}
// Room-local illumination. Also read by the simulation: under a lamp, crouching
// no longer shortens how far guards see an operative (see sim.detectRange).
export const DAYLIGHT=.06;
export function ambientLight(x,y,scenario){
 let alpha=0,color=0;
 const level=resolveLevel(scenario),zone=zoneAt(level,Math.floor(x),Math.floor(y));
 // Open ground is in daylight: even, no lamps, and crouching still helps some.
 if(zone==='sand')return {alpha:DAYLIGHT,color:0xffdca0,day:true};
 for(const light of level.lights){
  if(light.zone!==zone)continue;
  const d=Math.hypot(x-light.x,y-light.y),a=Math.max(0,1-d/light.radius)**2*light.strength;
  if(a>alpha){alpha=a;color=light.color;}
 }
 return {alpha,color};
}
// Cinematic grading is applied only to the baked artwork. Keep ambientLight
// unchanged: it is also a simulation input. No decorative light sources.
// Unlit floor falls into shadow so the authored lamps read as pools of light.
export const UNLIT_SHADE=.3;
export function floorLightGrade(light){
 if(light?.day)return {shade:0,glow:.1,color:light.color};
 const a=Math.max(0,Math.min(1,Number.isFinite(light?.alpha)?light.alpha:0));
 const strength=Math.min(1,a/.34);
 return {shade:UNLIT_SHADE*(1-strength),glow:Math.min(.48,a*1.28),color:light?.color??0};
}
export function bakeEnvironment(scene,sim,S){
 const premium=bakeMaterialEnvironment(scene,sim,S,drawEnvironment);if(premium)return premium;
 const g=scene.add.graphics().setDepth(-1);
 drawEnvironment(g,sim,S);
 const key='black-envelope-environment-v8';
 try{
  g.generateTexture(key,sim.w*S,sim.h*S);
  if(!scene.textures.exists(key))return {layer:g,baked:false};
  const layer=scene.add.image(0,0,key).setOrigin(0,0).setDepth(-1);
  g.destroy();
  return {layer,baked:true};
 }catch{
  // Preserve the existing graphics renderer if texture creation is unsupported.
  return {layer:g,baked:false};
 }
}
export function drawEnvironment(g,sim,S,{materials=false}={}){
 const {w,h}=sim,cell=builtCell(sim),scenario=sim.level??sim.scenario;
 const partitions=new Map(sim.geometry.obstacles.filter(o=>o.kind==='partition').map(o=>[Math.floor(o.x)+','+Math.floor(o.y),o]));
 const hazards=new Set(materials?resolveLevel(scenario).interior.details.filter(p=>p.kind==='hazard').map(p=>p.x+','+p.y):[]);
 g.fillStyle(0x172127);g.fillRect(0,0,w*S,h*S);
 // Continuous floor surfaces, subdued seams, stable deterministic grain.
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  if(cell(x,y)==='#'&&!partitions.has(x+','+y))continue;
  const bx=x*S,by=y*S,kind=floorKind(x,y,scenario),[base,detail]=palettes[kind];
  g.fillStyle(base);g.fillRect(bx,by,S,S);
  if(materials){
   // Retain a little of the room palette under the texture and preserve
   // all authored lighting and collision overlays.
   const door=cell(x,y)==='+'&&!plainThreshold(scenario?.id);
   if(door||!g.siteMaterial?.(scenario?.id,kind,bx,by,S,S,.72))g.material(floorMaterial(kind,x,y,door),bx,by,S,S,.72);
  }
  g.fillStyle(detail,tileNoise(x,y)*.08);g.fillRect(bx,by,S,S);
  for(const {rect:[u,v,mw,mh],color,alpha} of surfaceWear(kind,x,y,S)){g.fillStyle(color,alpha);g.fillRect(bx+u,by+v,mw,mh);}
  if(cell(x,y)==='.')paintFloorMacro(g,floorMacro(kind,x,y,S),bx,by);
  if(!materials){
  if(kind==='datacenter'){
   // Raised access floor: square panels with perforated vents.
   g.lineStyle(1,0x0f171c,.35);g.strokeRect(bx+.5,by+.5,S-1,S-1);
   if((x+y)%3===0){g.fillStyle(0x0d151a,.45);for(let i=0;i<4;i++)for(let j=0;j<4;j++)g.fillRect(bx+S*(.22+i*.17),by+S*(.22+j*.17),2,2);}
  }else if(kind==='cleanroom'){
   g.lineStyle(1,0x3a4446,.22);g.strokeRect(bx+.5,by+.5,S-1,S-1);
  }else if(kind==='office'){
   g.lineStyle(1,0x181d20,.14);
   for(let i=0;i<4;i++){const py=by+i*S/4;g.lineBetween(bx,py,bx+S,py);const joint=(x%2===(i+y)%2)?.35:.83;g.lineBetween(bx+S*joint,py,bx+S*joint,py+S/4);}
  }else if(kind!=='sand'){
   g.lineStyle(1,0x0d161b,.28);if(x%2===0)g.lineBetween(bx,by,bx,by+S);if(y%2===0)g.lineBetween(bx,by,bx+S,by);
   g.lineStyle(1,0x9ba9a4,.09);if(x%2===0)g.lineBetween(bx+1,by,bx+1,by+S);if(y%2===0)g.lineBetween(bx,by+1,bx+S,by+1);
  }
  }
  if(materials&&cell(x,y)==='.'&&hazards.has(x+','+y))g.material(MATERIALS.hazard,bx+S*.05,by+S*.10,S*.90,S*.12,.72,[.16,.85,.82,.12]);
  for(let i=0;i<8;i++){g.fillStyle(i%2?0xd7dfd9:0x0c1519,.055);g.fillRect(bx+tileNoise(x,y,i*3+1)*(S-4),by+tileNoise(x,y,i*3+2)*(S-2),1+tileNoise(x,y,i*3+3)*4,1);}
  // Shadows are inside walkable floor tiles; no new collision.
  for(const {rect:[sx,sy,sw,sh],alpha} of floorContactShadows(cell,x,y,S)){g.fillStyle(0x080d12,alpha);g.fillRect(bx+sx,by+sy,sw,sh);}
  for(const {rect:[u,v,mw,mh],color,alpha} of roomSkirting(cell,x,y,S,kind,(px,py)=>partitions.has(px+','+py))){g.fillStyle(color,alpha);g.fillRect(bx+u,by+v,mw,mh);}
  const partition=partitions.get(x+','+y);
  if(partition){const horizontal=partition.w>partition.h;g.fillStyle(palettes[floorKind(x+(horizontal?0:1),y+(horizontal?1:0),scenario)][0]);if(horizontal)g.fillRect(bx,by+S/2,S,S/2);else g.fillRect(bx+S/2,by,S/2,S);if(materials){const other=floorMaterial(floorKind(x+(horizontal?0:1),y+(horizontal?1:0),scenario),x,y);if(horizontal)g.material(other,bx,by+S/2,S,S/2,.72,[0,.5,1,.5]);else g.material(other,bx+S/2,by,S/2,S,.72,[.5,0,.5,1]);}}
  if(kind==='service'&&x%4===1&&y===8){g.lineStyle(2,0x9d9360,.22);g.lineBetween(bx+4,by+4,bx+S-4,by+4);}
 }
 // Layered ambient light, clipped to each non-wall tile.
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(cell(x,y)==='#'&&!partitions.has(x+','+y))continue;const step=Math.max(2,S/12);for(let yy=0;yy<S;yy+=step)for(let xx=0;xx<S;xx+=step){const light=ambientLight(x+(xx+step/2)/S,y+(yy+step/2)/S,scenario),grade=floorLightGrade(light),rect=[x*S+xx,y*S+yy,Math.min(step,S-xx),Math.min(step,S-yy)];if(grade.shade>.004){g.fillStyle(0x0b141c,grade.shade);g.fillRect(...rect);}if(grade.glow>.004){g.fillStyle(grade.color,grade.glow);g.fillRect(...rect);}}}
 // Dark inaccessible footprint with a slim continuous wall face on exposed edges.
 // Never paint ordinary floor under blocked cells: the darker band remains non-walkable.
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  if(cell(x,y)!=='#')continue;
  const partition=partitions.get(x+','+y);
  if(partition){const px=partition.x*S,py=partition.y*S,pw=partition.w*S,ph=partition.h*S,horizontal=pw>ph;g.fillStyle(0x101a20,.24);if(horizontal)g.fillRect(px,py+ph,pw,4);else g.fillRect(px+pw,py,4,ph);g.fillStyle(0x4e6067);g.fillRect(px,py,pw,ph);if(materials)g.material(wallMaterial(floorKind(x,y,scenario)),px,py,pw,ph,.55,horizontal?[0,.65,1,.34]:[.30,0,.34,1]);g.fillStyle(0x899a9d,.7);if(horizontal)g.fillRect(px,py,pw,2);else g.fillRect(px,py,2,ph);g.fillStyle(0x26343c);if(horizontal)g.fillRect(px,py+ph-2,pw,2);else g.fillRect(px+pw-2,py,2,ph);continue;}
  const bx=x*S,by=y*S,e=exposedEdges(cell,x,y);
  g.fillStyle(0x172229);g.fillRect(bx,by,S,S);
  for(const face of wallFaces(e,S)){
   for(const {rect:[fx,fy,fw,fh],color,alpha} of wallFinish(face,x,y)){g.fillStyle(color,alpha);g.fillRect(bx+fx,by+fy,fw,fh);}
   if(materials){const [fx,fy,fw,fh]=face.rect,horizontal=fw>=fh;const nx=x+(horizontal?0:fx>0?1:-1),ny=y+(horizontal?fy>0?1:-1:0);g.material(wallMaterial(floorKind(nx,ny,scenario)),bx+fx,by+fy,fw,fh,.55,horizontal?[0,.65,1,.34]:[.30,0,.34,1]);}
   const [hx,hy,hw,hh]=face.highlight,sideways=face.rect[2]>=face.rect[3],adobe=floorKind(x+(sideways?0:face.rect[0]>0?1:-1),y+(sideways?face.rect[1]>0?1:-1:0),scenario)==='sand';
   // Sun-dried brick on every wall that faces open ground.
   if(adobe){const [fx,fy,fw,fh]=face.rect;g.fillStyle(0xa37c4a,.6);g.fillRect(bx+fx,by+fy,fw,fh);}
   g.fillStyle(adobe?0xe2c48e:0x899a9d,.55);g.fillRect(bx+hx,by+hy,hw,hh);
  }
 }
}
