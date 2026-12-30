import {operativeCallsign} from './campaignIdentity.js';
const accents=[0x89e5d6,0x9abfe9];
const colors=['#c5f5e9','#c7dffb'];
export function operativeVisual(index,selected,agent){
 const active=Boolean(selected),down=Boolean(agent.downed)||agent.hp<=0;
 const status=down?' · ABATIDO':agent.waiting?' · LISTO':agent.holdAt?' · ESPERA':'';
 return {
  label:operativeCallsign(agent).toUpperCase()+status,
  textColor:down?'#efb4ad':active?colors[index]??'#e4f1ed':'#b3c2c6',
  alpha:active||down||agent.waiting||agent.holdAt?1:.78,
  ringColor:accents[index]??0xe0f8e4,
  ringAlpha:active?1:.48,
  ringWidth:active?2:1
 };
}
// Field nameplates use the interface face over a translucent plate.
export const NAMEPLATE_STYLE=Object.freeze({fontFamily:'"Noto Sans","Segoe UI",system-ui,sans-serif',fontStyle:'bold',fontSize:'10px',letterSpacing:1,color:'#e4f1ed',backgroundColor:'rgba(9,17,22,.78)',padding:{x:5,y:2}});
// Where a standing figure touches the floor, below the point it stands on.
export const FEET=18;
// Lettering keeps its reading size as the camera closes in.
export const nameplateScale=zoom=>zoom>1.25?1.25/zoom:1;
export function drawOperativeSelection(gfx,x,y,style,selected,glow=.5){
 // On the floor around the feet, so it never crosses the figure. An arc for
 // teammates; a complete, brighter ring for selection, over a soft halo that
 // breathes with `glow` (0..1, fixed for reduced motion).
 const y0=y+FEET;
 if(selected){
  gfx.lineStyle(7,style.ringColor,.08+.1*glow);gfx.strokeEllipse(x,y0,44,21);
  gfx.lineStyle(style.ringWidth,style.ringColor,style.ringAlpha);gfx.strokeEllipse(x,y0,44,21);
  return;
 }
 gfx.lineStyle(style.ringWidth,style.ringColor,style.ringAlpha);
 gfx.beginPath();
 for(let i=0;i<=12;i++){const a=Math.PI*(.16+.68*i/12),px=x+Math.cos(a)*22,py=y0+Math.sin(a)*10.5;if(i)gfx.lineTo(px,py);else gfx.moveTo(px,py);}
 gfx.strokePath();
}

// The nameplate hangs below its operative unless another unit stands right
// there, in which case it moves above so it never covers a teammate or guard.
export const NAMEPLATE_OFFSET=29,PLATE_GAP=2;
// Sizes are the plate's real on-map size: the wide immersive plate
// («VEGA · 6 AP · 100%») reaches much further than a bare name.
export const UNIT_EXTENT={top:26,bottom:18,side:14};
// A plate also moves above when most of it would sit on wall or furniture
// (`solid(cx,cy)` over cells of `cell` px) and the space above is clearer.
export const NAMEPLATE_WALL_LIMIT=.35;
export function plateWallShare(x,top,width,height,solid,cell){
 if(!solid||!(cell>0))return 0;
 const left=x-width/2,right=x+width/2,bottom=top+height;let covered=0;
 for(let cy=Math.floor(top/cell);cy*cell<bottom;cy++)for(let cx=Math.floor(left/cell);cx*cell<right;cx++){
  if(!solid(cx,cy))continue;
  covered+=(Math.min(right,(cx+1)*cell)-Math.max(left,cx*cell))*(Math.min(bottom,(cy+1)*cell)-Math.max(top,cy*cell));
 }
 return covered/(width*height);
}
export function nameplatePlacement(x,y,others=[],{width=60,height=14,solid=null,cell=0,plates=[]}={}){
 const reach=width/2+UNIT_EXTENT.side;
 const covers=(top,bottom)=>others.some(o=>Math.abs(o.x-x)<reach&&o.y-UNIT_EXTENT.top<bottom&&o.y+UNIT_EXTENT.bottom>top);
 const below=y+NAMEPLATE_OFFSET,above=y-NAMEPLATE_OFFSET;
 // Two names side by side must both stay readable: a taken spot counts too.
 const clash=top=>plates.find(p=>Math.abs(p.x-x)<(p.width+width)/2+PLATE_GAP&&p.top<top+height+PLATE_GAP&&p.top+p.height+PLATE_GAP>top);
 const belowUnits=covers(below,below+height)||!!clash(below),aboveUnits=covers(above-height,above)||!!clash(above-height);
 if(belowUnits&&!aboveUnits)return {y:above,originY:1};
 if(!belowUnits&&!aboveUnits){
  const belowWall=plateWallShare(x,below,width,height,solid,cell);
  if(belowWall>NAMEPLATE_WALL_LIMIT&&plateWallShare(x,above-height,width,height,solid,cell)<belowWall)return {y:above,originY:1};
 }
 // Boxed in: keep the usual place, one line under any name already there.
 let y1=below;for(let i=0,p;i<plates.length&&(p=clash(y1));i++)y1=p.top+p.height+PLATE_GAP;
 return {y:y1,originY:0};
}
// Reuse the actor's existing nameplate. Only an individually selected,
// living operative gets a compact readout at close desktop immersion zoom.
export function fieldOperativeLabel(style,agent,{immersive=false,selected=false,zoom=1,turns=false}={}){
 if(!immersive||!selected||zoom<1.5||agent.downed||!(agent.hp>0)||!(agent.maxHp>0))return style.label;
 const hp=Math.round(100*agent.hp/agent.maxHp)+'%';
 const ap=turns&&Number.isFinite(agent.ap)?agent.ap+' AP · ':'';
 return style.label+' · '+ap+hp;
}
