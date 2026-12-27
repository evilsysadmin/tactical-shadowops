// The strip of paper on a bed chart. A healthy heart draws tall, even beats;
// the worse the wound, the lower and faster they come.
export function pulsePath(hp,maxHp,{width=300,height=56}={}){
 const health=maxHp>0?Math.max(0,Math.min(1,hp/maxHp)):0,beat=34+health*30,tall=(.3+health*.6)*height/2,mid=height*.58;
 let d='M0 '+mid;
 for(let x=beat*.4;x<width;x+=beat){
  const at=(dx,dy)=>' L'+(x+dx).toFixed(1)+' '+(mid-dy).toFixed(1);
  d+=at(-8,0)+at(-5,tall*.16)+at(-2,0)+at(0,-tall*.2)+at(3,tall)+at(6,-tall*.42)+at(9,0)+at(14,tall*.24)+at(18,0);
 }
 return d+' L'+width+' '+mid;
}
export function pulseTrace(hp,maxHp,doc=document){
 const ns='http://www.w3.org/2000/svg',svg=doc.createElementNS(ns,'svg'),line=doc.createElementNS(ns,'path');
 svg.setAttribute('viewBox','0 0 300 56');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('class','clinic-pulse');svg.setAttribute('aria-hidden','true');
 line.setAttribute('d',pulsePath(hp,maxHp));svg.append(line);return svg;
}
