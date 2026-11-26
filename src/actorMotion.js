// Render-only temporal state. Never change positions, health or rules of play.
export function makeActorMotion(){
 const actors=new WeakMap();
 return {sample(actor,now,{active=true,shooting=false,reduced=false}={}){
  let previous=actors.get(actor);
  const stride=actor.stride||0,crouch=!!actor.crouch,alive=actor.hp>0;
  if(!previous){previous={stride,movingUntil:-Infinity,aimUntil:-Infinity,crouch,postureAt:-Infinity};actors.set(actor,previous);}
  if(active&&alive&&Math.abs(stride-previous.stride)>1e-5)previous.movingUntil=now+.14;
  if(!active||!alive)previous.movingUntil=-Infinity;
  if(shooting&&alive)previous.aimUntil=now+.22;
  if(!alive)previous.aimUntil=-Infinity;
  if(crouch!==previous.crouch){previous.crouch=crouch;previous.postureAt=now;}
  previous.stride=stride;
  const moving=alive&&active&&now<previous.movingUntil,aiming=alive&&now<previous.aimUntil;
  const transition=Math.max(0,1-(now-previous.postureAt)/.14);
  const step= moving&&!aiming?Math.sin(stride*Math.PI*8):0;
  const scale= !alive||reduced?1:1+step*.025-transition*.04;
  return {moving,aiming,scale};
 }};
}
