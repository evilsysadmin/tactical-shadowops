// What a gun has been through shows on its picture: dulled steel, then rust,
// then a thing nobody would want to be seen with. The steps are the ones the
// eye tells apart (conditionImpression), so the picture gives away no more.
export const wearTier=condition=>!Number.isFinite(condition)||condition>=70?0:condition>=50?1:condition>=25?2:3;
// A fresh coat of blue hides what is under it, never what it does.
export const POLISH_MOST=60;
export const validPolish=n=>Number.isSafeInteger(n)&&n>0&&n<=POLISH_MOST;
export const gunLook=unit=>!Number.isFinite(unit?.condition)?unit?.look??null:validPolish(unit.polish)?Math.max(unit.condition,Math.min(92,unit.condition+unit.polish)):unit.condition;
// A step back to a stand-in condition, for screens that only know the look of it.
export const WORN_AS=Object.freeze([100,60,35,10]);
const NS='http://www.w3.org/2000/svg',FACES=4;
const LOOK=Object.freeze({
 1:{fade:.62,dark:.97,where:[5,-2.75],rust:[5,-2.3],film:.2,scratch:.3},
 2:{fade:.4,dark:.92,where:[4.6,-2.05],rust:[4.6,-1.9],film:.42,scratch:.42},
 3:{fade:.24,dark:.86,where:[4.2,-1.4],rust:[4.6,-1.75],film:.62,scratch:.5}
});
// Everything is painted inside the gun's own outline: SourceAlpha cuts it out,
// so one recipe serves every picture there is. Four faces per step, by serial.
// Rust is a fine grain that only takes hold in patches, and it is lit by the
// steel under it, so slides, grips and screws stay readable.
// Between two looks the picture goes from one to the other in small steps, on
// the same patches, so a repair wipes off as much as it mends.
export const wearStep=condition=>!Number.isFinite(condition)?0:Math.max(0,Math.min(12,Math.ceil((92-condition)/7)));
const CLEAN=Object.freeze({fade:1,dark:1,where:[5,-4.2],rust:[5,-3.3],film:0,scratch:0}),STOPS=Object.freeze([[0,CLEAN],[5,LOOK[1]],[8,LOOK[2]],[12,LOOK[3]]]);
const mix=(a,b,t)=>Array.isArray(a)?a.map((n,i)=>mix(n,b[i],t)):+(a+(b-a)*t).toFixed(3);
function lookAt(step){
 const i=STOPS.findIndex(([at])=>at>=step),[to,b]=STOPS[i],[from,a]=STOPS[Math.max(0,i-1)],t=to===from?0:(step-from)/(to-from);
 return Object.fromEntries(Object.keys(b).map(k=>[k,mix(a[k],b[k],t)]));
}
export function wearFilterMarkup(step,face){
 const k=lookAt(step),s=face*17+8;
 const noise=(name,freq,octaves,seed,rgb,[gain,cut])=>'<feTurbulence type="fractalNoise" baseFrequency="'+freq+'" numOctaves="'+octaves+'" seed="'+seed+'"/><feColorMatrix values="0 0 0 0 '+rgb[0]+' 0 0 0 0 '+rgb[1]+' 0 0 0 0 '+rgb[2]+' '+gain+' 0 0 0 '+cut+'" result="'+name+'"/>';
 return '<feColorMatrix in="SourceGraphic" type="saturate" values="'+k.fade+'"/><feComponentTransfer result="base"><feFuncR type="linear" slope="'+k.dark+'" intercept=".03"/><feFuncG type="linear" slope="'+(k.dark*.97).toFixed(3)+'" intercept=".022"/><feFuncB type="linear" slope="'+(k.dark*.86).toFixed(3)+'" intercept=".012"/></feComponentTransfer>'
  // A greasy brown film, thicker here than there.
  +noise('film','.018 .026',3,s,[.42,.33,.2],[1.6*k.film,.12*k.film])+'<feBlend in="film" in2="base" mode="multiply" result="soiled"/>'
  +noise('where','.02 .028',2,s+1,[0,0,0],k.where)+noise('grain','.13 .16',4,s+2,[.46,.235,.115],k.rust)+'<feComposite in="grain" in2="where" operator="in" result="rust"/>'
  +'<feComposite in="rust" in2="soiled" operator="arithmetic" k1="1.5" k2=".42" result="lit"/>'
  +noise('pit','.3',2,s+3,[.13,.06,.035],[5,-2.9])+'<feComposite in="pit" in2="where" operator="in" result="pits"/>'
  +noise('line','.02 .7',2,s+4,[.8,.77,.7],[7,-4.9])+'<feComponentTransfer result="scr"><feFuncA type="linear" slope="'+k.scratch+'"/></feComponentTransfer>'
  +'<feMerge><feMergeNode in="soiled"/><feMergeNode in="lit"/><feMergeNode in="pits"/><feMergeNode in="scr"/></feMerge><feComposite in2="SourceAlpha" operator="in"/>';
}
export function wearFilter(doc,condition,seed=0){
 const tier=wearStep(condition);if(!tier||!doc?.body||!doc.createElementNS)return '';
 const face=(Number.isSafeInteger(seed)?Math.abs(seed):0)%FACES,id='gun-wear-'+tier+'-'+face;
 if(!doc.getElementById(id)){
  let host=doc.getElementById('gun-wear');
  if(!host){host=doc.createElementNS(NS,'svg');host.id='gun-wear';host.setAttribute('aria-hidden','true');host.setAttribute('width','0');host.setAttribute('height','0');host.style.cssText='position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';doc.body.append(host);}
  const filter=doc.createElementNS(NS,'filter');filter.id=id;for(const [k,v] of [['x','0'],['y','0'],['width','1'],['height','1'],['color-interpolation-filters','sRGB']])filter.setAttribute(k,v);
  filter.innerHTML=wearFilterMarkup(tier,face);host.append(filter);
 }
 return 'url(#'+id+')';
}
