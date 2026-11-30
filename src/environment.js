// Static art only: the simulation remains authoritative for every blocked tile.
// Floor zones and lights come from the map data (maps/*.json); calls without
// a scenario id get Black Envelope.
import {levelById,zoneAt,BLACK_ENVELOPE} from './levels.js';
export function floorKind(x,y,scenario){return zoneAt(levelById(scenario)||BLACK_ENVELOPE,x,y);}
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
const palettes={concrete:[0x36434a,0x516067],service:[0x303a3b,0x4c5c57],office:[0x49483f,0x766955],archive:[0x353e46,0x54616b],datacenter:[0x26323b,0x48616f],cleanroom:[0x56605f,0x8b9897]};
// Room-local illumination. Also read by the simulation: under a lamp, crouching
// no longer shortens how far guards see an operative (see sim.detectRange).
export function ambientLight(x,y,scenario){
 let alpha=0,color=0;
 const zone=floorKind(Math.floor(x),Math.floor(y),scenario);
 for(const light of (levelById(scenario)||BLACK_ENVELOPE).lights){
  if(light.zone!==zone)continue;
  const d=Math.hypot(x-light.x,y-light.y),a=Math.max(0,1-d/light.radius)**2*light.strength;
  if(a>alpha){alpha=a;color=light.color;}
 }
 return {alpha,color};
}
export function bakeEnvironment(scene,sim,S){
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
export function drawEnvironment(g,sim,S){
 const {w,h,cell,scenario}=sim;
 const partitions=new Map(sim.geometry.obstacles.filter(o=>o.kind==='partition').map(o=>[Math.floor(o.x)+','+Math.floor(o.y),o]));
 g.fillStyle(0x172127);g.fillRect(0,0,w*S,h*S);
 // Continuous floor surfaces, subdued seams, stable deterministic grain.
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  if(cell(x,y)==='#'&&!partitions.has(x+','+y))continue;
  const bx=x*S,by=y*S,kind=floorKind(x,y,scenario),[base,detail]=palettes[kind];
  g.fillStyle(base);g.fillRect(bx,by,S,S);
  g.fillStyle(detail,tileNoise(x,y)*.055);g.fillRect(bx,by,S,S);
  if(kind==='datacenter'){
   // Raised access floor: square panels with perforated vents.
   g.lineStyle(1,0x0f171c,.35);g.strokeRect(bx+.5,by+.5,S-1,S-1);
   if((x+y)%3===0){g.fillStyle(0x0d151a,.45);for(let i=0;i<4;i++)for(let j=0;j<4;j++)g.fillRect(bx+S*(.22+i*.17),by+S*(.22+j*.17),2,2);}
  }else if(kind==='cleanroom'){
   g.lineStyle(1,0x3a4446,.22);g.strokeRect(bx+.5,by+.5,S-1,S-1);
  }else if(kind==='office'){
   g.lineStyle(1,0x181d20,.14);
   for(let i=0;i<4;i++){const py=by+i*S/4;g.lineBetween(bx,py,bx+S,py);const joint=(x%2===(i+y)%2)?.35:.83;g.lineBetween(bx+S*joint,py,bx+S*joint,py+S/4);}
  }else{
   g.lineStyle(1,0x0d161b,.18);if(x%2===0)g.lineBetween(bx,by,bx,by+S);if(y%2===0)g.lineBetween(bx,by,bx+S,by);
  }
  for(let i=0;i<8;i++){g.fillStyle(i%2?0xd7dfd9:0x0c1519,.055);g.fillRect(bx+tileNoise(x,y,i*3+1)*(S-4),by+tileNoise(x,y,i*3+2)*(S-2),1+tileNoise(x,y,i*3+3)*4,1);}
  // Shadows are inside walkable floor tiles; no new collision.
  for(const {rect:[sx,sy,sw,sh],alpha} of floorContactShadows(cell,x,y,S)){g.fillStyle(0x080d12,alpha);g.fillRect(bx+sx,by+sy,sw,sh);}
  const partition=partitions.get(x+','+y);
  if(partition){const horizontal=partition.w>partition.h;g.fillStyle(palettes[floorKind(x+(horizontal?0:1),y+(horizontal?1:0),scenario)][0]);if(horizontal)g.fillRect(bx,by+S/2,S,S/2);else g.fillRect(bx+S/2,by,S/2,S);}
  if(kind==='service'&&x%4===1&&y===8){g.lineStyle(2,0x9d9360,.22);g.lineBetween(bx+4,by+4,bx+S-4,by+4);}
 }
 // Layered ambient light, clipped to each non-wall tile.
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(cell(x,y)==='#'&&!partitions.has(x+','+y))continue;const step=Math.max(2,S/12);for(let yy=0;yy<S;yy+=step)for(let xx=0;xx<S;xx+=step){const {alpha,color}=ambientLight(x+(xx+step/2)/S,y+(yy+step/2)/S,scenario);if(alpha>.004){g.fillStyle(color,alpha);g.fillRect(x*S+xx,y*S+yy,Math.min(step,S-xx),Math.min(step,S-yy));}}}
 // Dark inaccessible footprint with a slim continuous wall face on exposed edges.
 // Never paint ordinary floor under blocked cells: the darker band remains non-walkable.
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  if(cell(x,y)!=='#')continue;
  const partition=partitions.get(x+','+y);
  if(partition){const px=partition.x*S,py=partition.y*S,pw=partition.w*S,ph=partition.h*S,horizontal=pw>ph;g.fillStyle(0x101a20,.24);if(horizontal)g.fillRect(px,py+ph,pw,4);else g.fillRect(px+pw,py,4,ph);g.fillStyle(0x4e6067);g.fillRect(px,py,pw,ph);g.fillStyle(0x899a9d,.7);if(horizontal)g.fillRect(px,py,pw,2);else g.fillRect(px,py,2,ph);g.fillStyle(0x26343c);if(horizontal)g.fillRect(px,py+ph-2,pw,2);else g.fillRect(px+pw-2,py,2,ph);continue;}
  const bx=x*S,by=y*S,e=exposedEdges(cell,x,y);
  g.fillStyle(0x172229);g.fillRect(bx,by,S,S);
  for(const face of wallFaces(e,S)){
   const [fx,fy,fw,fh]=face.rect;
   g.fillStyle(fy>0||fx>0?0x3e4c54:0x596b72);g.fillRect(bx+fx,by+fy,fw,fh);
   const [hx,hy,hw,hh]=face.highlight;
   g.fillStyle(0x899a9d,.55);g.fillRect(bx+hx,by+hy,hw,hh);
  }
 }
}
