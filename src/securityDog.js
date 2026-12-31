// A security dog is a hostile animal with a short bite reach and a close
// scent radius. It has no human equipment, rank, radio or uniform.
export const DOG=Object.freeze({hp:65,scent:2.4,sight:5,arc:1.05,patrolPace:1.55,chasePace:3.1,barkRadius:7,reach:1.25});
export const dogProfile=()=>({dog:true,hp:DOG.hp,maxHp:DOG.hp,profile:{id:'security-dog',name:'Perro de vigilancia',level:2},ability:{mobility:75,reflexes:75},steel:'bite',inventory:{equipment:[],rounds:0,keycards:0,medkits:0},searched:true,stripped:true,missed:true});
export function dogSees(dog,actor,{sight,clearSight}){
 if(!(dog?.hp>0)||!(actor?.hp>0)||actor.hidden!=null)return false;
 const dx=actor.x-dog.x,dy=actor.y-dog.y,distance=Math.hypot(dx,dy);
 if(distance<=DOG.scent&&sight(dog,actor))return true;
 const delta=Math.atan2(dy,dx)-dog.angle;
 return distance<=DOG.sight&&Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))<=DOG.arc&&clearSight(dog,actor);
}
