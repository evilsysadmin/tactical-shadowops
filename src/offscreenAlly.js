// Camera-space indicator, derived only from the squad's own positions.
const arrows=['→','↘','↓','↙','←','↖','↑','↗'];
export function offscreenAlly(agents,selected,view,width,height,scale){
 if(!view||![view.x,view.y,view.zoom,width,height,scale].every(Number.isFinite)||view.zoom<=1||width<=0||height<=0||scale<=0)return null;
 const candidates=[];
 for(const [index,a] of agents.entries()){
  if(index===selected||!(a.hp>0)||![a.x,a.y].every(Number.isFinite))continue;
  const dx=(a.x*scale-view.x)*view.zoom,dy=(a.y*scale-view.y)*view.zoom;
  if(Math.abs(dx)<=width/2&&Math.abs(dy)<=height/2)continue;
  const angle=Math.atan2(dy,dx),direction=(Math.round(angle/(Math.PI/4))+8)%8;
  candidates.push({index,name:a.name,arrow:arrows[direction],distance:Math.hypot(dx,dy)});
 }
 return candidates.sort((a,b)=>a.distance-b.distance||a.index-b.index)[0]??null;
}
