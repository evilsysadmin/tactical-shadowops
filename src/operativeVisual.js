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
export function drawOperativeSelection(gfx,x,y,style,selected){
 // Small identity arc for teammates; a complete, brighter ring for selection.
 gfx.lineStyle(style.ringWidth,style.ringColor,style.ringAlpha);
 if(selected){gfx.strokeCircle(x,y,21);return;}
 gfx.beginPath();
 gfx.arc(x,y,21,Math.PI*.22,Math.PI*.78,false);
 gfx.strokePath();
}

// Reuse the actor's existing nameplate. Only an individually selected,
// living operative gets a compact readout at close desktop immersion zoom.
export function fieldOperativeLabel(style,agent,{immersive=false,selected=false,zoom=1,turns=false}={}){
 if(!immersive||!selected||zoom<1.5||agent.downed||!(agent.hp>0)||!(agent.maxHp>0))return style.label;
 const hp=Math.round(100*agent.hp/agent.maxHp)+'%';
 const ap=turns&&Number.isFinite(agent.ap)?agent.ap+' AP · ':'';
 return style.label+' · '+ap+hp;
}
