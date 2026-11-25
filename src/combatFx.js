// Bounded presentation-only events; never advance simulation or fabricate hits.
const LIFE=.46,MAX_EVENTS=32;
export function makeCombatFx(){
 let events=[],last=0;
 return {
  reset(){events=[];last=0;},
  capture(shots,now){
   for(const shot of shots){if(!Number.isInteger(shot.id)||shot.id<=last)continue;events.push({...shot,born:now});last=shot.id;}
   if(events.length>MAX_EVENTS)events=events.slice(-MAX_EVENTS);
  },
  active(now){events=events.filter(e=>now-e.born<LIFE);return events;}
 };
}
const lerp=(a,b,t)=>a+(b-a)*t;
export function shotFrame(shot,now,reduced=false){
 const age=Math.max(0,now-shot.born),flight=.085,progress=Math.min(1,age/flight),tail=Math.max(0,progress-.36);
 return {age,head:progress,tail,flash:Math.max(0,1-age/.10),impact:age>=flight?Math.max(0,1-(age-flight)/.30):0,reduced};
}
export function drawCombatFx(g,shots,S,now,reduced=false){
 for(const shot of shots){
  const {age,head,tail,flash,impact}=shotFrame(shot,now,reduced),ax=shot.from.x*S,ay=shot.from.y*S,bx=shot.to.x*S,by=shot.to.y*S;
  const len=Math.hypot(bx-ax,by-ay);if(!len)continue;
  const dx=(bx-ax)/len,dy=(by-ay)/len,muzzle=Math.min(14,len*.35),mx=ax+dx*muzzle,my=ay+dy*muzzle;
  const color=shot.hostile?0xffa07a:shot.reaction?0xaed2fa:0xffdf9c;
  if(flash>0){g.fillStyle(0xffbc6a,.3*flash);g.fillCircle(mx,my,7);g.fillStyle(0xfff0c6,.95*flash);g.fillCircle(mx,my,3);}
  if(age<.12){const a=age<.085?tail:Math.max(0,1-(.12-age)/.035),b=head;
   g.lineStyle(3,color,.28);g.lineBetween(lerp(mx,bx,a),lerp(my,by,a),lerp(mx,bx,b),lerp(my,by,b));
   g.lineStyle(1,0xfff0d0,.9);g.lineBetween(lerp(mx,bx,a),lerp(my,by,a),lerp(mx,bx,b),lerp(my,by,b));}
  if(impact<=0||shot.impact==='none')continue;
  const surface=shot.impact==='surface',radius=reduced?6:3+(1-impact)*12;
  g.fillStyle(surface?0xc8b69d:0xf0b88c,.28*impact);g.fillCircle(bx,by,radius);
  g.fillStyle(0xffe3b0,.9*impact);g.fillCircle(bx,by,2.5);
  if(!reduced)for(let i=0;i<5;i++){const theta=(i-2)*.48+Math.atan2(-dy,-dx),r=4+(1-impact)*(surface?15:10),x=bx+Math.cos(theta)*r,y=by+Math.sin(theta)*r;g.lineStyle(1,surface?0xd8c7ab:0xffcb94,.75*impact);g.lineBetween(x,y,x+Math.cos(theta)*3,y+Math.sin(theta)*3);}
 }
}

// Sample actual committed shot events against stable actor indexes; presentation only.
export function actorCombatFrame(shots,index,hostile,now,reduced=false){
 let recoil=0,hit=0,fall=null,dx=0,dy=0,shooting=false;
 for(const shot of shots){
  const age=Math.max(0,now-shot.born),vx=shot.to.x-shot.from.x,vy=shot.to.y-shot.from.y,len=Math.hypot(vx,vy)||1;
  if(shot.hostile===hostile&&shot.sourceIndex===index&&age<.18){
   shooting=true;const k=Math.max(0,1-age/.16);recoil=Math.max(recoil,k);
   if(!reduced){dx-=vx/len*k*3;dy-=vy/len*k*3;}
  }
  if(shot.hostile!==hostile&&shot.targetIndex===index&&shot.actualDamage>0){
   const t=Math.max(0,age-.085),k=age<.085?0:Math.max(0,1-t/.22);hit=Math.max(hit,k);
   if(!reduced){dx+=vx/len*k*3;dy+=vy/len*k*3;}
   if(shot.downed)fall=reduced?1:Math.min(1,t/.28);
  }
 }
 return {shooting,recoil,hit,fall,dx,dy};
}
