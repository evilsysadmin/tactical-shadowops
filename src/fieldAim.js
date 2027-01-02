// Taking aim without leaving the field: the camera leans in until the rival is
// big enough to choose where, and goes back afterwards. Pure numbers; the
// drawing stays in main.js.
export const LEAN=Object.freeze({figure:215,most:5.2,ms:260,hold:780,knock:Object.freeze({figure:128,hold:640}),height:.43});
const ease=t=>1-(1-t)**3;
// `box` is the drawn rival in world units. Gives the camera and where the
// rival ends up on the canvas, both known before anything moves.
export function leanIn(box,viewport,px=1,figure=LEAN.figure){
 const zoom=Math.min(LEAN.most,figure/px/Math.max(1,box.h)),cx=box.x+box.w/2,cy=box.y+box.h/2;
 const view={zoom,x:cx,y:cy+(.5-LEAN.height)*viewport.h/zoom};
 return {view,box:{x:viewport.w/2-box.w*zoom/2,y:viewport.h*LEAN.height-box.h*zoom/2,w:box.w*zoom,h:box.h*zoom}};
}
export function glide(from,to,ms,reduced=false){
 const t=reduced?1:Math.min(1,Math.max(0,ms/LEAN.ms)),k=ease(t);
 return {done:t>=1,view:t>=1?{...to}:{x:from.x+(to.x-from.x)*k,y:from.y+(to.y-from.y)*k,zoom:from.zoom*(to.zoom/from.zoom)**k}};
}
// The tag over a rival under the pointer: what matters before pulling the
// trigger, in the order it is asked.
export function targetTag(plan,{unknown=false}={}){
 if(!plan)return null;
 const hit=plan.visible?Math.round(plan.hitChance):0;
 return {chance:plan.visible?hit+' %':'—',tone:!plan.ok?'off':hit>=70?'good':hit>=40?'fair':'poor',
  cover:plan.cover==='partial'?'half':plan.cover==='full'||!plan.visible?'full':'none',
  line:[unknown?'? daño':plan.damage+' daño',plan.ap+' AP'].join(' · '),kills:!unknown&&plan.visible&&plan.damage>=plan.hp,hp:plan.hp,after:unknown?plan.hp:Math.max(0,plan.hp-plan.damage)};
}
