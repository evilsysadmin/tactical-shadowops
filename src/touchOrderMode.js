// An explicit, one-shot context target; no game command runs from this state machine.
export function createTouchOrderMode(){
 let armed=false,target=null;
 return {
  get armed(){return armed;},
  arm(){armed=true;target=null;},
  cancel(){armed=false;target=null;},
  begin(id,x,y){
   if(!armed)return false;
   if(target){target.invalid=true;return true;}
   target={id,x,y,invalid:false};return true;
  },
  move(id,x,y){
   if(target&&target.id===id&&Math.hypot(x-target.x,y-target.y)>8)target.invalid=true;
  },
  finish(id,x,y,inside){
   if(!target||target.id!==id)return null;
   const hit=inside&&!target.invalid&&Math.hypot(x-target.x,y-target.y)<=8;
   armed=false;target=null;
   return hit?{x,y}:null;
  }
 };
}
