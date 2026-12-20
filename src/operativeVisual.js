const accents=[0x89e5d6,0x9abfe9];
const colors=['#c5f5e9','#c7dffb'];
export function operativeVisual(index,selected,agent){
 const active=Boolean(selected),down=Boolean(agent.downed)||agent.hp<=0;
 const status=down?' · ABATIDO':agent.waiting?' · LISTO':agent.holdAt?' · ESPERA':'';
 return {
  label:agent.name.toUpperCase()+status,
  textColor:down?'#efb4ad':active?colors[index]??'#e4f1ed':'#b3c2c6',
  alpha:active||down||agent.waiting||agent.holdAt?1:.78,
  ringColor:accents[index]??0xe0f8e4,
  ringAlpha:active?1:.48,
  ringWidth:active?2:1
 };
}
// Field nameplates use the interface face over a translucent plate.
export const NAMEPLATE_STYLE=Object.freeze({fontFamily:'"Noto Sans","Segoe UI",system-ui,sans-serif',fontStyle:'bold',fontSize:'10px',letterSpacing:1,color:'#e4f1ed',backgroundColor:'rgba(9,17,22,.78)',padding:{x:5,y:2}});
export function drawOperativeSelection(gfx,x,y,style,selected,glow=.5){
 // Small identity arc for teammates; a complete, brighter ring for selection,
 // over a soft halo that breathes with `glow` (0..1, fixed for reduced motion).
 if(selected){
  gfx.lineStyle(7,style.ringColor,.08+.1*glow);gfx.strokeCircle(x,y,21);
  gfx.lineStyle(style.ringWidth,style.ringColor,style.ringAlpha);gfx.strokeCircle(x,y,21);
  return;
 }
 gfx.lineStyle(style.ringWidth,style.ringColor,style.ringAlpha);
 gfx.beginPath();
 gfx.arc(x,y,21,Math.PI*.22,Math.PI*.78,false);
 gfx.strokePath();
}

// The nameplate hangs below its operative unless another unit stands right
// there, in which case it moves above so it never covers a teammate or guard.
export const NAMEPLATE_OFFSET=29;
// Sizes are the plate's real on-map size: the wide immersive plate
// («VEGA · 6 AP · 100%») reaches much further than a bare name.
export const UNIT_EXTENT={top:26,bottom:18,side:14};
export function nameplatePlacement(x,y,others=[],{width=60,height=14}={}){
 const reach=width/2+UNIT_EXTENT.side;
 const covers=(top,bottom)=>others.some(o=>Math.abs(o.x-x)<reach&&o.y-UNIT_EXTENT.top<bottom&&o.y+UNIT_EXTENT.bottom>top);
 const below=y+NAMEPLATE_OFFSET,above=y-NAMEPLATE_OFFSET;
 if(covers(below,below+height)&&!covers(above-height,above))return {y:above,originY:1};
 return {y:below,originY:0};
}
// Reuse the actor's existing nameplate. Only an individually selected,
// living operative gets a compact readout at close desktop immersion zoom.
export function fieldOperativeLabel(style,agent,{immersive=false,selected=false,zoom=1,turns=false}={}){
 if(!immersive||!selected||zoom<1.5||agent.downed||!(agent.hp>0)||!(agent.maxHp>0))return style.label;
 const hp=Math.round(100*agent.hp/agent.maxHp)+'%';
 const ap=turns&&Number.isFinite(agent.ap)?agent.ap+' AP · ':'';
 return style.label+' · '+ap+hp;
}
