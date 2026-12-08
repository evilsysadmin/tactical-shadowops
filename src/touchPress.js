// Short taps and holds are mutually exclusive. No action is committed on down.
export const HOLD_MS=500;
export const MOVE_TOLERANCE=8;
export function createTouchPress({onHold, schedule=(fn,ms)=>setTimeout(fn,ms), unschedule=id=>clearTimeout(id)}){
 let active=null,timer=null;
 function cancel(){if(timer!==null)unschedule(timer);timer=null;active=null;}
 function begin(point){
  if(active){cancel();return false;}
  active=point;
  timer=schedule(()=>{const target=active;cancel();if(target)onHold(target);},HOLD_MS);
  return true;
 }
 function move(id,x,y){
  if(active&&active.id===id&&Math.hypot(x-active.x,y-active.y)>MOVE_TOLERANCE){const start=active;cancel();return start;}
  return null;
 }
 function finish(id,x,y,inside){
  if(!active||active.id!==id)return null;
  const target=active;cancel();
  return inside&&Math.hypot(x-target.x,y-target.y)<=MOVE_TOLERANCE?target:null;
 }
 return {begin,move,finish,cancel,active:()=>active!==null};
}
