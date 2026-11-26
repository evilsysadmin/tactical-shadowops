// Original procedural gunshots, layered like a recorded shot: dry transient,
// band-limited muzzle blast, pitched-down low thump, the weapon's mechanical
// action and an indoor room tail with early reflections. No external assets.
export const SHOT_PROFILES=Object.freeze({
 pistol:Object.freeze({seed:1729,length:.42,thump:[165,52],thumpGain:.55,blastDecay:48,blastGain:.85,action:.058,ring:2900,tailGain:.22,tailDecay:8.5}),
 smg:Object.freeze({seed:3301,length:.32,thump:[200,72],thumpGain:.42,blastDecay:62,blastGain:.78,action:.034,ring:3500,tailGain:.17,tailDecay:11}),
 hostile:Object.freeze({seed:9157,length:.46,thump:[135,46],thumpGain:.6,blastDecay:40,blastGain:.9,action:.07,ring:2400,tailGain:.25,tailDecay:7.5})
});
export const SHOT_VARIANTS=3;
const shotProfile=kind=>SHOT_PROFILES[kind==='player'?'pistol':kind==='player-smg'?'smg':kind]||SHOT_PROFILES.pistol;
export function shotSamples(sampleRate,kind='player',variant=0){
 const p=shotProfile(kind),length=Math.ceil(sampleRate*p.length),dry=new Float32Array(length),out=new Float32Array(length);
 let seed=(p.seed+variant*7919)>>>0;const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1;};
 // One-pole filters derived from the sample rate keep the timbre rate-independent.
 const coef=hz=>1-Math.exp(-2*Math.PI*hz/sampleRate);
 const kBlastHi=coef(5200),kBlastLo=coef(420),kTail=coef(1400);
 let hi=0,lo=0,tail=0,phase=0;
 for(let i=0;i<length;i++){
  const t=i/sampleRate,n=noise();
  hi+=kBlastHi*(n-hi);lo+=kBlastLo*(n-lo);
  const crack=n*Math.exp(-t*1100)*.9;
  const blast=(hi-lo)*2.4*Math.exp(-t*p.blastDecay)*p.blastGain;
  const f=p.thump[1]+(p.thump[0]-p.thump[1])*Math.exp(-t*38);phase+=2*Math.PI*f/sampleRate;
  const thump=Math.sin(phase)*Math.exp(-t*20)*p.thumpGain;
  const at=t-p.action,action=at>0?(Math.sin(2*Math.PI*p.ring*at)*.5+n*.5)*Math.exp(-at*140)*.12:0;
  tail+=kTail*(n-tail);const room=tail*2.2*Math.exp(-t*p.tailDecay)*p.tailGain*Math.min(1,t/.012);
  dry[i]=crack+blast+thump+action+room;
 }
 // Early reflections from nearby walls: short, darker, quieter copies.
 const reflections=[[.011,.34],[.023,.22],[.037,.13]];
 let peak=0;
 for(let i=0;i<length;i++){
  let v=dry[i];for(const [delay,gain] of reflections){const j=i-Math.round(delay*sampleRate);if(j>=0)v+=dry[j]*gain;}
  v=Math.tanh(v*1.5);out[i]=v;peak=Math.max(peak,Math.abs(v));
 }
 const norm=peak>0?.92/peak:1,fadeIn=Math.max(1,sampleRate*.0008),fadeOut=Math.max(1,sampleRate*.02);
 for(let i=0;i<length;i++)out[i]=Math.max(-1,Math.min(1,out[i]*norm*Math.min(1,i/fadeIn,(length-1-i)/fadeOut)));
 return out;
}
// Short descending whine layered on some surface hits.
export function ricochetSamples(sampleRate,variant=0){
 const length=Math.ceil(sampleRate*.22),out=new Float32Array(length);let phase=0;
 const start=3600+variant*450,end=1500+variant*200;
 for(let i=0;i<length;i++){const t=i/sampleRate,p=t/.22,f=start+(end-start)*p;phase+=2*Math.PI*f/sampleRate;out[i]=Math.sin(phase)*Math.exp(-t*14)*.16*Math.min(1,i/Math.max(1,sampleRate*.004),(length-1-i)/Math.max(1,sampleRate*.01));}
 return out;
}
// Shots from one burst are spaced by the weapon's cycle rate.
export const SHOT_SPACING=Object.freeze({pistol:.11,smg:.072,hostile:.13});
export function shotKind(shot){return shot.hostile?'hostile':shot.weaponCategory==='smgs'?'player-smg':'player';}
// Distinguish the actual committed impact, not the intended aim point.
export function impactSamples(sampleRate,kind){
 const surface=kind==='surface',length=Math.ceil(sampleRate*(surface?.15:.10)),out=new Float32Array(length);
 let seed=surface?14159:27183,last=0;
 for(let i=0;i<length;i++){
  const t=i/sampleRate;
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const noise=seed/2147483648-1,edge=noise-last;last=noise;
  const transient=(surface?edge*.23:noise*.12)*Math.exp(-t*(surface?65:95));
  const body=Math.sin(2*Math.PI*(surface?710:145)*t)*Math.exp(-t*(surface?37:65))*.22;
  const fade=Math.min(1,i/Math.max(1,sampleRate*.001),(length-1-i)/Math.max(1,sampleRate*.008));
  out[i]=Math.max(-1,Math.min(1,(transient+body)*fade));
 }
 return out;
}
export function makeShotAudio(){
 let owner=null,buffers=new Map(),last=0;
 function buffer(context,key,make){
  if(!buffers.has(key)){const data=make(),b=context.createBuffer(1,data.length,context.sampleRate);b.copyToChannel(data,0);buffers.set(key,b);}
  return buffers.get(key);
 }
 function play(context,key,make,start,volume,pan=0,rate=1){
  const source=context.createBufferSource(),gain=context.createGain();
  source.buffer=buffer(context,key,make);gain.gain.value=volume;
  if(source.playbackRate&&rate!==1)source.playbackRate.value=rate;
  let tail=gain;
  if(pan&&context.createStereoPanner){const p=context.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));gain.connect(p);tail=p;}
  source.connect(gain);tail.connect(context.destination);
  source.onended=()=>{source.disconnect();gain.disconnect();if(tail!==gain)tail.disconnect();};
  source.start(start);
 }
 return {
  reset(){last=0;},
  consume(shots,context,enabled=true,panFor=()=>0){
   if(owner!==context){owner=context;buffers=new Map();}
   let offset=0;
   for(const shot of shots){
    if(!Number.isInteger(shot.id)||shot.id<=last)continue;
    last=shot.id;
    if(!enabled||!context||context.state!=='running')continue;
    try{
     const kind=shotKind(shot),variant=shot.id%SHOT_VARIANTS,start=context.currentTime+Math.min(offset,.45),pan=panFor(shot)||0;
     // Slight deterministic detune so repeated shots never sound cloned.
     const rate=1+(((shot.id*37)%7)-3)*.011;
     play(context,kind+':'+variant,()=>shotSamples(context.sampleRate,kind,variant),start,.26,pan,rate);
     // Match the existing visual projectile flight (85 ms).
     if(shot.impact==='surface'||shot.impact==='actor'&&shot.actualDamage>0)
      play(context,'impact-'+shot.impact,()=>impactSamples(context.sampleRate,shot.impact),start+.085,shot.impact==='surface'?.18:.13,pan);
     if(shot.impact==='surface'&&shot.id%3===0)play(context,'ricochet:'+variant,()=>ricochetSamples(context.sampleRate,variant),start+.1,.12,pan);
     offset+=SHOT_SPACING[kind==='player-smg'?'smg':kind==='hostile'?'hostile':'pistol'];
    }catch{/* Audio failure must never affect a mission. */}
   }
  }
 };
}
