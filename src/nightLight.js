// Light you can see doing its work: people throw a shadow away from the lamps
// around them, and a shot lights the room it is fired in. Presentation only;
// what light does to being seen stays in the simulation (sim.lightAt).
export const FLASH_REACH=3.6,SHADOW_MOST=2;
// The lamps still working: not broken, and their circuit alive.
export function burningLamps(level,sim){
 const out=new Set((sim.state.security.lamps??[]).filter(l=>l.hacked).map(l=>l.id));
 return (level?.lights??[]).filter((l,i)=>!out.has('lamp-'+i)&&sim.lightAt(l.x,l.y)>0);
}
// Where the shadows of somebody standing at p fall, strongest first.
export function shadowsOf(p,lights,see=()=>true){
 return lights.map(l=>{
  const dx=p.x-l.x,dy=p.y-l.y,d=Math.hypot(dx,dy),reach=l.radius*1.15;if(d>=reach)return null;
  const near=Math.min(1,d/.5),power=Math.sqrt(1-d/reach)*Math.min(1,(l.strength??.3)/.3)*near;
  return power>.06&&see(l,p)?{angle:d>.01?Math.atan2(dy,dx):Math.PI/2,length:.32+Math.min(.95,d*.3),power}:null;
 }).filter(Boolean).sort((a,b)=>b.power-a.power).slice(0,SHADOW_MOST);
}
export function drawShadows(g,x,y,S,shadows,low=false){
 for(const {angle,length,power} of shadows){
  const c=Math.cos(angle),s=Math.sin(angle)*.82,r=length*S*(low?.6:1),w=7.5;
  for(const [from,alpha] of [[1,.16],[.66,.2]]){
   const tip=r*from,pts=[[-w,0],[-w*.8,tip*.55],[-w*.62,tip*.88],[0,tip],[w*.62,tip*.88],[w*.8,tip*.55],[w,0]].map(([side,ahead])=>({x:x+c*ahead-s*side,y:y+s*ahead+c*side*.62}));
   g.fillStyle(0x05090c,alpha+power*.24);g.fillPoints(pts,true);
  }
 }
}
// A burst of light with the walls in its way, in soft rings.
export function drawBurst(g,geometry,{x,y},S,{color=0xffb45e,power=1,reach=FLASH_REACH,rays=40}={}){
 if(power<=0)return;
 const edge=Array.from({length:rays},(_,i)=>{const a=i/rays*Math.PI*2;return [Math.cos(a),Math.sin(a),geometry.rayDistance(x,y,a,reach)];});
 for(const [part,alpha] of [[1,.05],[.84,.05],[.68,.06],[.52,.07],[.37,.09],[.23,.12]]){g.fillStyle(color,alpha*power);g.fillPoints(edge.map(([c,s,d])=>{const r=Math.min(d,reach*part)*S;return {x:x*S+c*r,y:y*S+s*r};}),true);}
}
export const flashOf=(shot,now)=>shot.blow||shot.silent?0:Math.max(0,1-Math.max(0,now-shot.born)/.22);
