// Presentation only; actions are started exclusively after successful commits.
const styles=Object.freeze({reload:{color:0xe8c879},equip:{color:0x91b7df},heal:{color:0x8ddab2}});
export function makeActionFeedback(){
 const events=new WeakMap();
 return {start(actor,kind,now){if(!actor||!styles[kind]||actor.hp<=0)return false;events.set(actor,{kind,now});return true;},
 sample(actor,now,reduced=false){const e=events.get(actor);if(!e||actor.hp<=0)return null;const age=Math.max(0,now-e.now);if(age>=.85){events.delete(actor);return null;}const progress=age/.85;return {kind:e.kind,color:styles[e.kind].color,progress,alpha:Math.min(1,(1-progress)*3),rise:reduced?0:progress*7};}};
}
export function drawActionFeedback(g,x,y,frame){
 if(!frame)return;
 const {kind,color,alpha,rise}=frame,cy=y-31-rise;
 g.fillStyle(0x14252b,alpha*.92);g.fillCircle(x,cy,10);
 g.lineStyle(1,color,alpha);g.strokeCircle(x,cy,10);
 g.lineStyle(2,color,alpha);
 if(kind==='heal'){g.lineBetween(x-4,cy,x+4,cy);g.lineBetween(x,cy-4,x,cy+4);}
 else if(kind==='reload'){g.strokeRect(x-3,cy-5,6,10);g.lineBetween(x-3,cy-1,x+3,cy-1);}
 else{g.lineBetween(x-5,cy-3,x+5,cy-3);g.lineBetween(x+5,cy-3,x+2,cy-6);g.lineBetween(x+5,cy+3,x-5,cy+3);g.lineBetween(x-5,cy+3,x-2,cy+6);}
}
