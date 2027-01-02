// Bounded presentation-only events; never advance simulation or fabricate hits.
const LIFE=.46,MAX_EVENTS=32,FLIGHT=.085,TRACER_END=.23;
export function makeCombatFx(){
 let events=[],last=0;
 return {
  reset(){events=[];last=0;},
  // Returns the shots first seen in this call.
  capture(shots,now){
   const fresh=[];
   for(const shot of shots){if(!Number.isInteger(shot.id)||shot.id<=last)continue;const event={...shot,born:now};events.push(event);fresh.push(event);last=shot.id;}
   if(events.length>MAX_EVENTS)events=events.slice(-MAX_EVENTS);
   return fresh;
  },
  active(now){events=events.filter(e=>now-e.born<LIFE);return events;}
 };
}
const lerp=(a,b,t)=>a+(b-a)*t;
// How hard the squad was just hit, 0..1, from newly captured shots. Only
// hostile shots that really damaged an operative count.
export function squadHitSeverity(fresh,maxHp=100){
 let damage=0;
 for(const shot of fresh??[])if(shot.hostile&&Number.isInteger(shot.targetIndex)&&shot.actualDamage>0)damage+=shot.actualDamage;
 return damage>0?Math.min(1,.35+damage/Math.max(1,maxHp)):0;
}
export function shotFrame(shot,now,reduced=false){
 const age=Math.max(0,now-shot.born),progress=Math.min(1,age/FLIGHT);
 // A luminous path after arrival stays aligned with the actual impact.
 // Fade instead of restarting the tail from the muzzle on impact.
 const tracerAlpha=age<=FLIGHT?1:Math.max(0,1-(age-FLIGHT)/(TRACER_END-FLIGHT));
 const tail=Math.max(0,progress-(reduced?.42:.78));
 return {age,head:progress,tail,tracerAlpha,flash:Math.max(0,1-age/.13),impact:age>=FLIGHT?Math.max(0,1-(age-FLIGHT)/.30):0,reduced};
}
// A knife on its way: a turning glint, no tracer.
const THROWN=.22;
function drawThrown(g,shot,S,t,reduced){
 const x=(shot.from.x+(shot.to.x-shot.from.x)*t)*S,y=(shot.from.y+(shot.to.y-shot.from.y)*t)*S,turn=Math.atan2(shot.to.y-shot.from.y,shot.to.x-shot.from.x)+(reduced?0:t*Math.PI*4),c=Math.cos(turn)*8,s=Math.sin(turn)*8;
 g.lineStyle(3,0x2c2f33,.95);g.beginPath();g.moveTo(x-c,y-s);g.lineTo(x,y);g.strokePath();g.lineStyle(3,0xf2f7fa,1);g.beginPath();g.moveTo(x,y);g.lineTo(x+c,y+s);g.strokePath();
}
// A shot keeps its first visible barrel position throughout the short-lived effect.
const muzzleSnapshots=new WeakMap();
function shotMuzzle(shot,ax,ay,bx,by,fallback,muzzleOf){
 if(!muzzleOf)return fallback;
 if(!muzzleSnapshots.has(shot)){
  const tip=muzzleOf(shot),dx=bx-ax,dy=by-ay,distance=Math.hypot(dx,dy);
  const reach=tip&&((tip.x-ax)*dx+(tip.y-ay)*dy)/distance;
  const valid=tip&&Number.isFinite(tip.x)&&Number.isFinite(tip.y)&&Math.hypot(tip.x-ax,tip.y-ay)<55&&reach>=-5&&reach<distance*.85;
  muzzleSnapshots.set(shot,valid?tip:fallback);
 }
 return muzzleSnapshots.get(shot);
}
export function drawCombatFx(g,shots,S,now,reduced=false,muzzleOf=null){
 for(const shot of shots){
  // A blow has no flash and no tracer: the arc of the arm, and where it lands.
  if(shot.blow){
   const fly=shot.thrown?THROWN:0,age=now-shot.born-fly;
   if(age<0){drawThrown(g,shot,S,reduced?.5:1+age/fly,reduced);continue;}
   const k=Math.max(0,1-age/.26);if(k<=0)continue;
   const tx=shot.to.x*S,ty=shot.to.y*S,way=Math.atan2(shot.to.y-shot.from.y,shot.to.x-shot.from.x),r=S*.42;
   g.lineStyle(shot.blunt?5:2.5,shot.blunt?0xe2c79a:0xf2f7fa,.8*k);g.beginPath();g.arc(tx-Math.cos(way)*r,ty-Math.sin(way)*r,r,way-.95,way-.95+1.9*(reduced?1:Math.min(1,age/.12)),false);g.strokePath();
   if(shot.actualDamage>0){g.fillStyle(0xf0b88c,.5*k);g.fillCircle(tx,ty,4+(1-k)*7);}
   continue;
  }
  const {head,tail,tracerAlpha,flash,impact}=shotFrame(shot,now,reduced),ax=shot.from.x*S,ay=shot.from.y*S,bx=shot.to.x*S,by=shot.to.y*S;
  const len=Math.hypot(bx-ax,by-ay);if(!len)continue;
  const muzzle=Math.min(14,len*.35),fallback={x:ax+(bx-ax)/len*muzzle,y:ay+(by-ay)/len*muzzle};
  const {x:mx,y:my}=shotMuzzle(shot,ax,ay,bx,by,fallback,muzzleOf),path=Math.hypot(bx-mx,by-my)||1,dx=(bx-mx)/path,dy=(by-my)/path;
  const color=shot.hostile?0xffa07a:shot.reaction?0xaed2fa:0xffdf9c;
  if(flash>0){
   g.fillStyle(0xffbc6a,.3*flash);g.fillCircle(mx,my,9);
   // A tongue of fire ahead and two short ones aside, never the same twice.
   if(!reduced){const reach=(11+(shot.id*7)%6)*flash;for(const [turn,length] of [[0,reach],[.75,reach*.5],[-.75,reach*.5]]){const c=Math.cos(turn),s=Math.sin(turn),ux=dx*c-dy*s,uy=dx*s+dy*c;g.fillStyle(0xffd685,.85*flash);g.fillTriangle(mx-uy*2.2,my+ux*2.2,mx+uy*2.2,my-ux*2.2,mx+ux*length,my+uy*length);}}
   g.fillStyle(0xfff0c6,.95*flash);g.fillCircle(mx,my,3);
  }
  if(tracerAlpha>0){
   const x1=lerp(mx,bx,tail),y1=lerp(my,by,tail),x2=lerp(mx,bx,head),y2=lerp(my,by,head);
   if(!reduced){g.lineStyle(5,color,.18*tracerAlpha);g.lineBetween(x1,y1,x2,y2);}
   g.lineStyle(2.2,color,.86*tracerAlpha);g.lineBetween(x1,y1,x2,y2);
   g.lineStyle(1,0xfff0d0,.95*tracerAlpha);g.lineBetween(x1,y1,x2,y2);
  }
  if(impact<=0||shot.impact==='none')continue;
  const surface=shot.impact==='surface',radius=reduced?6:3+(1-impact)*12;
  g.fillStyle(surface?0xc8b69d:0xf0b88c,.28*impact);g.fillCircle(bx,by,radius);
  g.fillStyle(0xffe3b0,.9*impact);g.fillCircle(bx,by,2.5);
  if(!reduced)for(let i=0;i<5;i++){const theta=(i-2)*.48+Math.atan2(-dy,-dx),r=4+(1-impact)*(surface?15:10),x=bx+Math.cos(theta)*r,y=by+Math.sin(theta)*r;g.lineStyle(1,surface?0xd8c7ab:0xffcb94,.75*impact);g.lineBetween(x,y,x+Math.cos(theta)*3,y+Math.sin(theta)*3);}
 }
}

// Sample actual committed shot events against stable actor indexes; presentation only.
export function actorCombatFrame(shots,index,hostile,now,reduced=false){
 let recoil=0,hit=0,fall=null,dx=0,dy=0,tilt=0,shooting=false,attacking=false;
 for(const shot of shots){
  const age=Math.max(0,now-shot.born),vx=shot.to.x-shot.from.x,vy=shot.to.y-shot.from.y,len=Math.hypot(vx,vy)||1;
  if(shot.hostile===hostile&&shot.sourceIndex===index&&age<.22){
   const k=Math.max(0,1-age/.20)**1.4;
   if(shot.blow){
    attacking=true;const lunge=Math.sin(Math.min(1,age/.22)*Math.PI);
    if(!reduced){dx+=vx/len*lunge*5;dy+=vy/len*lunge*4;tilt+=vx/len*lunge*.12;}
   }else{
    shooting=true;recoil=Math.max(recoil,k);
    // The shoulder takes the shot: a kick back and the head after it.
    if(!reduced){dx-=vx/len*k*4;dy-=vy/len*k*3;tilt-=vx/len*k*.07;}
   }
  }
  if(shot.hostile!==hostile&&shot.targetIndex===index&&shot.actualDamage>0){
   const t=Math.max(0,age-FLIGHT),k=age<FLIGHT?0:Math.max(0,1-t/.22);hit=Math.max(hit,k);
   // Whoever is hit staggers away from it, harder the worse it was.
   const force=Math.min(1.5,.7+shot.actualDamage/60);
   if(!reduced){dx+=vx/len*k*5*force;dy+=vy/len*k*3*force;tilt+=(vx/len||.4)*k*k*.24*force;}
   if(shot.downed)fall=reduced?1:Math.min(1,t/.28);
  }
 }
 return {shooting,attacking,recoil,hit,fall,dx,dy,tilt};
}

// What each round did, rising from whoever took it. A critical is said out loud.
export const POP_SECONDS=1.05;
export function damagePops(fresh,now){
 const seen=new Map(),out=[];
 for(const shot of fresh??[]){
  if(!(shot.actualDamage>0))continue;
  const key=(shot.hostile?'a':'g')+shot.targetIndex,order=seen.get(key)??0;seen.set(key,order+1);
  out.push({x:shot.to.x,y:shot.to.y,at:now+FLIGHT,order,hostile:!!shot.hostile,critical:shot.critical===true,text:shot.knock?'K.O.':shot.critical===true?'¡CRÍTICO! '+shot.actualDamage:String(shot.actualDamage)});
 }
 return out;
}
// A volley that touched nobody says so once, over whoever it was meant for.
export function missPops(fresh,now,spotOf){
 const tried=new Map();
 for(const shot of fresh??[]){
  if(shot.blow||!Number.isInteger(shot.targetIndex)||shot.targetIndex<0)continue;
  const key=(shot.hostile?'a':'g')+shot.targetIndex,was=tried.get(key);tried.set(key,{shot,hit:was?.hit||shot.actualDamage>0||shot.impact==='actor'});
 }
 return [...tried.values()].filter(t=>!t.hit).flatMap(({shot})=>{const spot=spotOf(shot);return spot?[{x:spot.x,y:spot.y,at:now+FLIGHT,order:0,hostile:!!shot.hostile,miss:true,critical:false,text:'FALLA'}]:[];});
}
// A new figure goes above the ones still hanging over the same person.
export function stackPops(fresh,live){
 const out=[];
 for(const pop of fresh){let order=pop.order;const near=[...live,...out].filter(o=>Math.hypot(o.x-pop.x,o.y-pop.y)<.9&&pop.at-o.at<POP_SECONDS);while(near.some(o=>o.order===order))order++;out.push({...pop,order});}
 return out;
}
export function popFrame(pop,now,reduced=false){
 const age=now-pop.at;if(age<0)return {alpha:0,done:false,rise:0,scale:1};
 const t=age/(pop.seconds??POP_SECONDS);
 return {done:t>=1,alpha:t<.6?1:Math.max(0,1-(t-.6)/.4),rise:(reduced?14:14+18*(1-(1-t)**2))+pop.order*17,scale:reduced||!pop.critical?1:1+.45*Math.max(0,1-age/.16)};
}
