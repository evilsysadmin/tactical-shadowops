import {bodyHasLoot} from './bodyLootSelection.js';
// Visible status only: no inventory details before search, no hidden bodies.
export function bodyLootVisual(guard,observed){
 if(!observed||!guard||guard.hp!==0||guard.stashed||guard.draggedBy!=null)return null;
 if(!guard.searched)return {state:'unsearched',color:0xe9c887};
 return bodyHasLoot(guard)?{state:'remaining',color:0x9bd5c0}:{state:'empty',color:0x8b9b9f};
}
export function drawBodyLootVisual(g,guard,observed,S){
 const visual=bodyLootVisual(guard,observed);
 if(!visual)return false;
 const k=S/48,x=guard.x*S,y=guard.y*S+19*k;
 // Low-profile status tab below the body, not another floating nameplate.
 g.fillStyle(0x142127,.90);g.fillRoundedRect(x-9*k,y-5*k,18*k,10*k,3*k);
 g.lineStyle(1.5*k,visual.color,.92);
 if(visual.state==='unsearched'){
  // Two open inspection brackets: inventory has not been inspected.
  g.lineBetween(x-5*k,y-3*k,x-5*k,y+3*k);g.lineBetween(x-5*k,y-3*k,x-2*k,y-3*k);
  g.lineBetween(x+5*k,y-3*k,x+5*k,y+3*k);g.lineBetween(x+2*k,y+3*k,x+5*k,y+3*k);
 }else if(visual.state==='remaining'){
  g.lineBetween(x-4*k,y,x+4*k,y);g.lineBetween(x,y-3*k,x,y+3*k);
 }else{
  g.lineBetween(x-4*k,y,x-1*k,y+2*k);g.lineBetween(x-1*k,y+2*k,x+4*k,y-3*k);
 }
 return true;
}
