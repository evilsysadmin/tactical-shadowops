import {assetUrl} from './assetUrl.js';
// Original procedural gunshots, layered like a recorded shot: dry transient,
// band-limited muzzle blast, pitched-down low thump, the weapon's mechanical
// action and an indoor room tail with early reflections. No external assets.
export const SHOT_PROFILES=Object.freeze({
 pistol:Object.freeze({seed:1729,length:.42,thump:[165,52],thumpGain:.55,blastDecay:48,blastGain:.85,action:.058,ring:2900,tailGain:.22,tailDecay:8.5}),
 smg:Object.freeze({seed:3301,length:.32,thump:[200,72],thumpGain:.42,blastDecay:62,blastGain:.78,action:.034,ring:3500,tailGain:.17,tailDecay:11}),
 shotgun:Object.freeze({seed:6143,length:.62,thump:[120,38],thumpGain:.8,blastDecay:27,blastGain:1,action:.21,ring:1900,tailGain:.32,tailDecay:6}),
 rifle:Object.freeze({seed:4409,length:.56,thump:[128,42],thumpGain:.72,blastDecay:34,blastGain:1,action:.06,ring:2300,tailGain:.3,tailDecay:6.6}),
 hostile:Object.freeze({seed:9157,length:.46,thump:[135,46],thumpGain:.6,blastDecay:40,blastGain:.9,action:.07,ring:2400,tailGain:.25,tailDecay:7.5})
});
export const SHOT_VARIANTS=3;
const shotProfile=kind=>SHOT_PROFILES[kind==='player'?'pistol':kind==='player-smg'?'smg':kind==='player-shotgun'?'shotgun':kind==='player-rifle'?'rifle':kind]||SHOT_PROFILES.pistol;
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
 const reflections=[[.009,.38],[.018,.27],[.031,.18],[.058,.105],[.097,.058],[.154,.028]];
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
export const SHOT_SPACING=Object.freeze({rifle:.1,pistol:.11,smg:.072,hostile:.13,shotgun:.3});
export function shotKind(shot){return shot.hostile?'hostile':shot.weaponCategory==='smgs'?'player-smg':shot.weaponCategory==='shotguns'?'player-shotgun':shot.weaponCategory==='rifles'?'player-rifle':'player';}
// Distinguish the actual committed impact, not the intended aim point.
export function impactSamples(sampleRate,kind,variant=0){
 const surface=kind==='surface',length=Math.ceil(sampleRate*(surface?.15:.10)),out=new Float32Array(length);
 let seed=((surface?14159:27183)+variant*7919)>>>0,last=0,low=0,phase=0;
 for(let i=0;i<length;i++){
  const t=i/sampleRate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const noise=seed/2147483648-1,edge=noise-last;last=noise;low+=.075*(noise-low);
  let sample;
  if(surface){
   const crack=edge*.3*Math.exp(-t*190),ring=Math.sin(2*Math.PI*(610+variant*55)*t)*Math.exp(-t*39)*.2,body=low*.32*Math.exp(-t*48);
   sample=crack+ring+body;
  }else{
   const f=116-variant*5+(67+variant*4-116+variant*5)*(1-Math.exp(-t*25));phase+=2*Math.PI*f/sampleRate;
   const pop=edge*.19*Math.exp(-t*230),thud=Math.sin(phase)*Math.exp(-t*25)*.48,lowBody=low*.72*Math.exp(-t*32),flesh=(noise-low)*.3*Math.exp(-t*58);
   const second=Math.sin(phase*1.43)*Math.exp(-Math.max(0,t-.018)*47)*.11*Math.min(1,t/.018);
   sample=pop+thud+lowBody+flesh+second;
  }
  const fade=Math.min(1,i/Math.max(1,sampleRate*.0008),(length-1-i)/Math.max(1,sampleRate*(surface?.012:.022)));
  out[i]=Math.tanh(sample*(surface?1.8:1.65))*fade;
 }
 return out;
}
export function makeShotAudio(output=context=>context.destination){
 let owner=null,buffers=new Map(),recordings=new Map(),preloadPromise=null,last=0;
 function buffer(context,key,make){
  if(!buffers.has(key)){const data=make(),b=context.createBuffer(1,data.length,context.sampleRate);b.copyToChannel(data,0);buffers.set(key,b);}
  return buffers.get(key);
 }
 function play(context,key,make,start,volume,pan=0,rate=1,recorded=null){
  const source=context.createBufferSource(),gain=context.createGain();
  source.buffer=recorded||buffer(context,key,make);gain.gain.value=volume;
  if(source.playbackRate&&rate!==1)source.playbackRate.value=rate;
  let tail=gain;
  if(pan&&context.createStereoPanner){const p=context.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));gain.connect(p);tail=p;}
  source.connect(gain);tail.connect(output(context));
  source.onended=()=>{source.disconnect();gain.disconnect();if(tail!==gain)tail.disconnect();};
  source.start(start);
 }
 return {
  reset(){last=0;},
  preload(context,base='/audio/sfx'){
   if(!context)return Promise.resolve();
   if(owner!==context){owner=context;buffers=new Map();recordings=new Map();preloadPromise=null;}
   if(preloadPromise)return preloadPromise;
   const files=[];
   for(const stem of ['p226','mp5','ak47']){
    for(let i=0;i<3;i++)files.push(`${stem}-report-${i}.wav`);
    for(let i=0;i<(stem==='p226'?2:3);i++)files.push(`${stem}-tail-${i}.mp3`);
   }
   files.push('impact-player-cc0.mp3');
   preloadPromise=Promise.all(files.map(async file=>{
    try{const response=await fetch(assetUrl(`${base}/${file}`));if(!response.ok)throw new Error('audio HTTP '+response.status);recordings.set(file,await context.decodeAudioData(await response.arrayBuffer()));}catch{/* Keep procedural fallback available offline. */}
   }));
   return preloadPromise;
  },
  consume(shots,context,enabled=true,panFor=()=>0,volume=1){
   if(owner!==context){owner=context;buffers=new Map();}
   let offset=0;
   for(const shot of shots){
    if(!Number.isInteger(shot.id)||shot.id<=last)continue;
    last=shot.id;
    if(!enabled||!context||context.state!=='running')continue;
    const level=Math.max(0,Math.min(1,volume));
    try{
     const kind=shotKind(shot),variant=shot.id%SHOT_VARIANTS,start=context.currentTime+Math.min(offset,.45),pan=panFor(shot)||0;
     // Slight deterministic detune so repeated shots never sound cloned.
     const rate=1+(((shot.id*37)%7)-3)*.011;
     const stem=kind==='player-shotgun'?null:kind==='player-smg'?'mp5':['hostile','player-rifle'].includes(kind)?'ak47':'p226',report=stem&&recordings.get(`${stem}-report-${variant}.wav`),tailIndex=shot.id%(stem==='p226'?2:3),tail=stem&&recordings.get(`${stem}-tail-${tailIndex}.mp3`);
     play(context,kind+':'+variant,()=>shotSamples(context.sampleRate,kind,variant),start,.34*level,pan,rate,report);
     if(tail)play(context,`tail-${stem}-${tailIndex}`,()=>shotSamples(context.sampleRate,kind,variant),start+.045,.19*level,pan,1,tail);
     // Match the existing visual projectile flight (85 ms).
     if(shot.impact==='surface')play(context,'impact-surface:'+shot.id%4,()=>impactSamples(context.sampleRate,'surface',shot.id%4),start+.085,.19*level,pan);
     else if(shot.impact==='actor'&&shot.actualDamage>0){
      const impact=recordings.get('impact-player-cc0.mp3'),variation=shot.id%4;
      if(impact)play(context,'impact-body-recorded:'+variation,()=>impactSamples(context.sampleRate,'actor',variation),start+.085,.20*level,pan,.92+variation*.045,impact);
      play(context,'impact-body-low:'+variation,()=>impactSamples(context.sampleRate,'actor',variation),start+.085,.2*level,pan,1+variation*.025);
     }
     if(shot.impact==='surface'&&shot.id%3===0)play(context,'ricochet:'+variant,()=>ricochetSamples(context.sampleRate,variant),start+.1,.12*level,pan);
     offset+=SHOT_SPACING[kind==='player-smg'?'smg':kind==='hostile'?'hostile':kind==='player-shotgun'?'shotgun':kind==='player-rifle'?'rifle':'pistol'];
    }catch{/* Audio failure must never affect a mission. */}
   }
  }
 };
}
