// What a boot does on snow or on wet ground. Laid over the ordinary step:
// snow packs down in a handful of tiny cracks, water slaps and drips once.
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1;};
export const groundOf=sky=>sky==='snow'?'snow':sky==='rain'||sky==='storm'?'wet':null;
export function groundSamples(sr,ground,variant=0){
 const snow=ground==='snow',n=Math.ceil(sr*(snow?.17:.15)),out=new Float32Array(n),noise=rng((snow?4177:2791)+variant%5*6151);let low=0,slow=0,peak=0;
 const cracks=Array.from({length:snow?11:3},(_,i)=>({at:snow?.008+i*.011+(noise()+1)*.004:[0,.045,.085][i]+(noise()+1)*.006,force:snow?.35+(noise()+1)*.3:[1,.35,.22][i]}));
 for(let i=0;i<n;i++){
  const t=i/sr,s=noise();low+=(snow?.55:.38)*(s-low);slow+=(snow?.18:.07)*(s-slow);let v=0;
  for(const c of cracks)if(t>=c.at)v+=c.force*Math.exp(-(t-c.at)*(snow?330:85));
  out[i]=(low-slow)*v*Math.min(1,i/(sr*.001))*Math.min(1,(n-1-i)/(sr*.02));peak=Math.max(peak,Math.abs(out[i]));
 }
 if(peak)for(let i=0;i<n;i++)out[i]*=.8/peak;
 return out;
}
// One extra cue per step taken under the open sky.
export const wetSteps=(cues,sky,open)=>{const ground=groundOf(sky);return ground?cues.flatMap(c=>c.kind.startsWith('step-')&&open(c)?[c,{kind:'ground-'+ground,x:c.x,y:c.y,volume:c.volume*(ground==='snow'?.8:.6),variant:c.variant}]:[c]):cues;};
