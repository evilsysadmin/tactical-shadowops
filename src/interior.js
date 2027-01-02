// Interior art from the map data (maps/*.json): free-standing furniture on F
// tiles shares collision bounds; builtins are mounted on wall tiles. Flat floor
// details are paint, recessed grilles or flush cable channels, never obstacles.
import {resolveLevel,BLACK_ENVELOPE} from './levels.js';
// Room labels for the briefing and board (Black Envelope; other maps carry their own).
export const roomLabels=BLACK_ENVELOPE.rooms;
export function drawFloorDetail(g,p,S){
 const x=p.x*S,y=p.y*S;
 switch(p.kind){
 case 'accessStripe':
  g.fillStyle(0x91b4b1,.30);g.fillRect(x+S*.1,y+S*.42,S*.8,S*.12);
  g.fillStyle(0xb8d1ca,.32);g.fillRect(x+S*.12,y+S*.42,S*.76,1);break;
 case 'grille':
  g.fillStyle(0x19262c,.70);g.fillRect(x+S*.12,y+S*.68,S*.76,S*.18);
  g.lineStyle(1,0x83979a,.55);g.strokeRect(x+S*.12,y+S*.68,S*.76,S*.18);
  for(let i=0;i<6;i++)g.lineBetween(x+S*(.2+i*.12),y+S*.70,x+S*(.2+i*.12),y+S*.84);break;
 case 'officeThreshold':
  g.fillStyle(0xb8a17b,.20);g.fillRect(x+S*.08,y+S*.9,S*.84,2);
  g.fillStyle(0x0e1b20,.28);g.fillRect(x+S*.08,y+S*.94,S*.84,2);break;
 case 'hazard':
  g.fillStyle(0x161f22,.50);g.fillRect(x+S*.05,y+S*.10,S*.9,S*.12);
  g.fillStyle(0xd4af54,.58);for(let i=0;i<5;i++)g.fillRect(x+S*(.08+i*.18),y+S*.10,S*.09,S*.12);break;
 case 'loadingBay':
  g.lineStyle(2,0xc9aa68,.42);
  for(const [a,b,c,d] of [[.15,.2,.38,.2],[.15,.2,.15,.43],[.85,.8,.62,.8],[.85,.8,.85,.57]])g.lineBetween(x+a*S,y+b*S,x+c*S,y+d*S);break;
 case 'cable':
  g.fillStyle(0x16232a,.55);g.fillRect(x+S*.08,y,S*.10,S);
  g.lineStyle(1,0x6c9298,.45);g.lineBetween(x+S*.12,y,x+S*.12,y+S);
  g.fillStyle(0x8ac5c1,.38);g.fillRect(x+S*.09,y+S*.48,S*.07,2);break;
 }
}
export function interiorPlan(cell,scenario){
 const level=resolveLevel(scenario);
 const props=[...level.furniture.filter(p=>cell(p.x,p.y)==='F').map(p=>({...p,mounted:false})),...level.builtins.filter(p=>Array.from({length:p.span||1},(_,n)=>cell(p.x+n,p.y)).every(c=>c==='#')).map(p=>({...p,mounted:true}))];
 return {props,rugs:level.interior.rugs,markings:level.interior.markings,bays:level.interior.bays??[],details:level.interior.details.filter(p=>cell(p.x,p.y)==='.')};
}
// Visual-only contact penumbra; keep it within the furniture's own tile.
export function furnitureShadowLayers(bounds,S){
 const left=Math.floor(bounds.x)*S,top=Math.floor(bounds.y)*S,right=left+S,bottom=top+S;
 const x=bounds.x*S,y=bounds.y*S,w=bounds.w*S,h=bounds.h*S;
 return [3,2,1].map(n=>{
  const spread=n*S/32,dx=2*S/48,dy=3*S/48;
  const l=Math.max(left,x+dx-spread),t=Math.max(top,y+dy-spread);
  const r=Math.min(right,x+w+dx+spread),b=Math.min(bottom,y+h+dy+spread);
  return {rect:[l,t,r-l,b-t],alpha:n===3?.09:n===2?.14:.24};
 });
}
// A raised physical base makes the collision footprint readable even if
// a premium sprite is fitted tightly inside it. All bevels are internal.
export function furnitureBaseLayers(bounds,S){
 const x=bounds.x*S,y=bounds.y*S,w=bounds.w*S,h=bounds.h*S;
 const edge=Math.min(S*.055,w*.14,h*.14),inner=edge*.45;
 return [
  {rect:[x,y,w,h],color:0x172229,alpha:.94},
  {rect:[x,y,w,edge],color:0xa2b4b6,alpha:.65},
  {rect:[x,y+edge,edge,h-edge],color:0x7f959b,alpha:.55},
  {rect:[x+inner,y+inner,w-2*inner,inner],color:0xd0d8d0,alpha:.24},
  {rect:[x,y+h-edge,w,edge],color:0x091217,alpha:.9},
  {rect:[x+w-edge,y+edge,edge,h-2*edge],color:0x0b141a,alpha:.8}
 ];
}
// Static fallback materials, using normalized coordinates so details remain
// readable at different sizes and inside the authored furniture footprint.
const furnitureColors={table:0x84563a,hedge:0x2f5226,desk:0x75604a,largeDesk:0x75604a,crate:0x82704b,cabinet:0x626d70,server:0x293b43,lowCabinet:0x59646a,barrels:0x7a5a3a,pallets:0x8a7048,sandbags:0x9a8a66,tyres:0x2b2d2f,sofa:0x5a3a28,poolTable:0x2f6a48,barCounter:0x5a3b26,jukebox:0x7a3b2c,planter:0x4f6a45,barrier:0x8c8c86,safe:0x46564c,generator:0xa88a34,toolChest:0x8a3a30,motorbike:0x33373a};
export function furnitureFinish(frame,variant=0){
 const marks=[],add=(x,y,w,h,color,alpha=1)=>marks.push({rect:[x,y,w,h],color,alpha});
 add(0,0,1,1,furnitureColors[frame]??0x465459);
 add(.04,.04,.92,.07,0xd3cabb,.28);add(.04,.11,.06,.78,0xd3cabb,.16);
 add(.04,.89,.92,.07,0x10191e,.50);add(.90,.11,.06,.78,0x10191e,.34);
 if(frame==='crate'){
  for(const u of [.16,.76])add(u,.12,.08,.76,0x342c21,.55);
  for(const v of [.28,.58])add(.25,v,.50,.025,0xd6c197,.36);
  add(variant%2?.54:.30,.38,.16,.13,0xe2d6ad,.82);
 }else if(frame==='server'){
  for(let i=0;i<4;i++){add(.16,.15+i*.18,.68,.12,0x10191e);add(.21,.18+i*.18,.07,.045,0x83c8b7,.80);add(.35,.18+i*.18,.37,.025,0x62747d,.55);}
 }else if(frame==='desk'||frame==='largeDesk'){
  add(.17,.18,.38,.31,0x1d2b31);add(.20,.21,.32,.20,0x587b79,.65);
  add(.20,.54,.32,.09,0x303a3d);add(.64,.20,.18,.26,0xd8c8a9,.90);
  add(.62,.60,.21,.15,0x44382b,.62);
 }else{
  for(const v of [.18,.47,.76]){add(.14,v,.72,.035,0x202c33,.65);add(.41,v+.07,.18,.035,0xc0c5bf,.70);}
 }
 return marks;
}
function drawFurnitureFinish(g,p,x,y,w,h){
 for(const {rect:[u,v,mw,mh],color,alpha} of furnitureFinish(p.frame,(p.x+p.y)%2)){
  g.fillStyle(color,alpha);g.fillRect(x+u*w,y+v*h,mw*w,mh*h);
 }
}
// Painted storage bay around a rack island: a yellow outline just outside the
// racks with hatched ends. Paint only; it changes no movement or sight.
const BAY_PAINT=0xd2b04c;
export function storageBayPaint(bay,S){
 const pad=S*.16,line=Math.max(1.5,S*.04),x=bay.x*S-pad,y=bay.y*S-pad,w=bay.w*S+2*pad,h=bay.h*S+2*pad,marks=[];
 const add=(rect,alpha)=>marks.push({rect,color:BAY_PAINT,alpha});
 add([x,y,w,line],.36);add([x,y+h-line,w,line],.36);add([x,y,line,h],.36);add([x+w-line,y,line,h],.36);
 // Hatched end bands: short slanted dashes in the padding above and below.
 const step=Math.max(5,S*.18);
 for(const top of [y+line,y+h-pad])for(let u=x+line+step*.3;u<x+w-line-step*.5;u+=step)add([u,top+pad*.2,step*.45,Math.max(1,pad*.45)],.2);
 return marks;
}
export function drawInterior(g,sim,S,renderProp){
 const {props,rugs,markings,bays,details}=interiorPlan(sim.cell,sim.level??sim.scenario);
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
 for(const bay of bays)for(const mark of storageBayPaint(bay,S)){g.fillStyle(mark.color,mark.alpha);g.fillRect(...mark.rect);}
 for(const detail of details)drawFloorDetail(g,detail,S);
 for(const p of props){
  const bx=p.x*S,by=p.y*S,span=p.span||1,width=span*S;
  if(!p.mounted){
   const bounds=sim.geometry.obstacles.find(o=>o.kind==='furniture'&&Math.floor(o.x)===p.x&&Math.floor(o.y)===p.y);
   if(bounds){
    const x=bounds.x*S,y=bounds.y*S,w=bounds.w*S,h=bounds.h*S;
    for(const {rect,alpha} of furnitureShadowLayers(bounds,S)){g.fillStyle(0x0c1418,alpha);g.fillRect(...rect);}
    // Physical base and directional rim, shared by premium/fallback art.
    for(const {rect,color,alpha} of furnitureBaseLayers(bounds,S)){g.fillStyle(color,alpha);g.fillRect(...rect);}
    // Things packed side by side share one dark base: nobody fits in between.
    const next=sim.geometry.obstacles.find(o=>o.kind==='furniture'&&Math.floor(o.x)===p.x+1&&Math.floor(o.y)===p.y);
    if(next){const top=Math.max(bounds.y,next.y)*S,foot=Math.min(bounds.y+bounds.h,next.y+next.h)*S;g.fillStyle(0x0b0f11,.92);g.fillRect(x+w,top,next.x*S-x-w,foot-top);}
    if(renderProp(p,Math.max(w,h),bounds))continue;
    const inset=Math.min(S*.055,w*.14,h*.14);
    drawFurnitureFinish(g,p,x+inset,y+inset,w-2*inset,h-2*inset);
    continue;
   }
  }
  // Built-in equipment sits within the existing wall footprint, never on an open tile.
  // It stands on the floor: a soft shadow under it, not a box around it.
  if(p.mounted)for(const [grow,alpha] of [[0,.2],[3,.24],[6,.3]]){g.fillStyle(0x05090c,alpha);g.fillRect(bx+2+grow,by+6+grow,width-2-grow*2,S-6-grow*2);}
  else{g.fillStyle(0x0c1418,.42);g.fillRect(bx+5,by+7,S-7,S-7);}
  const size=span>1?56:({desk:44,crate:38,cabinet:41,server:42,lowCabinet:37}[p.frame]||38);
  if(renderProp(p,size))continue;
  const inset=p.mounted?9:5;
  drawFurnitureFinish(g,p,bx+inset,by+inset,width-2*inset,S-2*inset);
 }
 return props.length;
}
