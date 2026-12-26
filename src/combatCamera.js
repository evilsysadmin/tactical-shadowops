import {tacticalRoomBounds,beginRoomTransition,stepRoomTransition} from './roomCamera.js';

// Contacts must already be filtered by the same visibility rule as rendering.
export function combatRoomFrame(cell,w,h,selection,contacts){
 const allies=selection.filter(a=>a.hp>0&&!a.downed&&a.hidden==null);
 const anchor=allies.find(a=>contacts.some(g=>Math.hypot(a.x-g.x,a.y-g.y)<=5));
 if(!anchor)return null;
 const point={x:Math.floor(anchor.x)+.5,y:Math.floor(anchor.y)+.5};
 const b=tacticalRoomBounds(cell,w,h,point);
 if(!b)return null;
 // Include nearby visible combatants across thresholds, without consulting
 // unobserved enemies or letting a distant second fight pull the camera away.
 for(const g of contacts){
  if(Math.hypot(anchor.x-g.x,anchor.y-g.y)>5)continue;
  const x=Math.floor(g.x),y=Math.floor(g.y);
  b.left=Math.max(0,Math.min(b.left,x-1));b.right=Math.min(w,Math.max(b.right,x+2));
  b.top=Math.max(0,Math.min(b.top,y-1));b.bottom=Math.min(h,Math.max(b.bottom,y+2));
 }
 return b;
}

export const CONTACT_GRACE_MS=900;
export function makeCombatCamera(){
 let saved=null,key='',transition=null,manual=false,quiet=0;
 const reset=()=>{saved=null;key='';transition=null;manual=false;quiet=0;};
 function step({view,target,ms,reduced=false}){
  if(target){
   quiet=0;
   if(manual)return null;
   const nextKey=JSON.stringify(target);
   if(!saved)saved={...view};
   if(key!==nextKey){
    key=nextKey;
    transition=beginRoomTransition(view,target);
   }
  }else if(saved||manual){
   quiet+=Math.max(0,Math.min(50,Number.isFinite(ms)?ms:0));
   if(quiet>=CONTACT_GRACE_MS){
    const previous=saved;
    saved=null;key='';quiet=0;
    if(manual){manual=false;transition=null;return null;}
    transition=previous?beginRoomTransition(view,previous):null;
   }
  }
  const next=stepRoomTransition(transition,ms,{reduced});
  if(!next)return null;
  transition=next.transition;
  return next.view;
 }
 return {step,reset,moving:()=>!!transition,focused:()=>!!saved&&!manual,manual(){if(saved||manual){manual=true;saved=null;quiet=0;}key='';transition=null;}};
}
