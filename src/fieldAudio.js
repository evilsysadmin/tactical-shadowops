import {groundSamples} from './wetSteps.js';
import {assetUrl} from './assetUrl.js';
// Procedural field audio: footsteps, device sounds, with recorded voices, and
// security devices. Original sounds generated in code, no external assets.
// Cues derive only from actual simulation changes; audio never feeds back.

const clamp=v=>Math.max(-1,Math.min(1,v));
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1;};
const fade=(i,n,sr,inMs=2,outMs=12)=>Math.min(1,i/Math.max(1,sr*inMs/1000),(n-1-i)/Math.max(1,sr*outMs/1000));

// Soft filtered noise burst. Guards are heavier; crouched steps are quiet.
export function footstepSamples(sr,kind='agent',variant=0){
 const heavy=kind==='guard',quiet=kind==='quiet',n=Math.ceil(sr*(heavy?.105:.085)),out=new Float32Array(n),noise=rng((heavy?881:quiet?313:557)+(variant%5)*7919);
 const k=heavy?.10:quiet?.16:.22;let low=0,previous=0;
 for(let i=0;i<n;i++){
  const t=i/sr,sample=noise();low+=k*(sample-low);const grit=sample-low,edge=sample-previous;previous=sample;
  const heel=edge*Math.exp(-t*(heavy?145:quiet?205:175))*.28;
  const sole=Math.sin(2*Math.PI*(heavy?66:quiet?92:104+(variant%3)*9)*t+variant*.4)*Math.exp(-t*(heavy?34:quiet?50:42))*(heavy?.52:.4);
  const scuff=grit*Math.exp(-t*(heavy?39:quiet?62:48))*(t<.018?.34:.16);
  out[i]=clamp((low*(heavy?1.8:.9)+sole+scuff+heel)*(quiet?.4:1)*fade(i,n,sr,.7,13));
 }
 return out;
}

// Voices are recordings only: a synthesized one never sounded like a person.
// Every rival keeps one of three men for the whole job.
export const RIVAL_VOICES=3;
const HITS=3,DOWNS=2;
export const VOICE_FILES=Object.freeze([
 ...Array.from({length:RIVAL_VOICES},(_,v)=>[...Array.from({length:HITS},(_,n)=>`voice-hit-${v}-${n}.wav`),...Array.from({length:DOWNS},(_,n)=>`voice-down-${v}-${n}.wav`)]).flat(),
 ...Array.from({length:HITS},(_,n)=>`voice-vega-${n}.wav`),...Array.from({length:HITS},(_,n)=>`voice-pain-${n}.wav`)]);
export function voiceFile(cue){
 const n=cue.variant||0;
 if(cue.kind==='voice-hit')return `voice-hit-${(cue.voice||0)%RIVAL_VOICES}-${n%HITS}.wav`;
 if(cue.kind==='voice-down')return `voice-down-${(cue.voice||0)%RIVAL_VOICES}-${n%DOWNS}.wav`;
 if(cue.kind==='voice-pain')return `voice-${cue.voice==='vega'?'vega':'pain'}-${n%HITS}.wav`;
 return null;
}

export function deviceSamples(sr,kind){
 const noise=rng(kind==='door'?4242:kind==='sensor'?1313:2727);
 // Being noticed and being seen: a low drum, once and twice. No voices.
 if(kind==='notice'||kind==='spotted'){
  const hits=kind==='spotted'?[0,.15]:[0],n=Math.ceil(sr*(kind==='spotted'?.52:.3)),out=new Float32Array(n);
  for(let i=0;i<n;i++){let v=0;for(const at of hits){const u=i/sr-at;if(u<0)continue;v+=Math.min(1,u/.004)*Math.exp(-u*13)*(Math.sin(2*Math.PI*(74*u+1.6*(1-Math.exp(-u*30))))*.6+noise()*.12*Math.exp(-u*60));}out[i]=clamp(v*fade(i,n,sr,2,40));}
  return out;
 }
 if(kind==='door'){const n=Math.ceil(sr*.32),out=new Float32Array(n);let ph=0;for(let i=0;i<n;i++){const t=i/sr,p=t/.32;ph+=2*Math.PI*(260+240*p)/sr;out[i]=clamp((Math.sin(ph)*.16+noise()*.05)*Math.sin(Math.PI*p)*fade(i,n,sr));}return out;}
 if(kind==='sensor'){const n=Math.ceil(sr*.22),out=new Float32Array(n);for(let i=0;i<n;i++){const t=i/sr,on=t<.07||(t>.11&&t<.18);out[i]=on?clamp(Math.sin(2*Math.PI*1420*t)*.22*fade(i,n,sr)):0;}return out;}
 if(kind==='siren'){const n=Math.ceil(sr*1.2),out=new Float32Array(n);let ph=0;for(let i=0;i<n;i++){const t=i/sr,f=620+300*(.5+.5*Math.sin(2*Math.PI*1.6*t-Math.PI/2));ph+=2*Math.PI*f/sr;out[i]=clamp((Math.sin(ph)*.6+Math.sin(ph*2)*.15)*.24*Math.min(1,t/.05)*Math.min(1,(1.2-t)/.25));}out[0]=0;return out;}
 if(kind==='silenced'){const n=Math.ceil(sr*.3),out=new Float32Array(n);let ph=0;for(let i=0;i<n;i++){const t=i/sr,f=900-500*(t/.3);ph+=2*Math.PI*f/sr;out[i]=clamp(Math.sin(ph)*.18*fade(i,n,sr));}return out;}
 // Original stylized game UI foley: a light click followed by a deeper clack.
 if(kind==='reload'){
  const n=Math.ceil(sr*.245),out=new Float32Array(n);
  for(let i=0;i<n;i++){
   const t=i/sr;
   let sample=0;
   for(const [at,gain,freq,decay] of [[.012,.42,2350,150],[.128,.65,780,95],[.158,.23,1850,180]]){
    const u=t-at;if(u<0||u>.085)continue;
    const env=Math.min(1,u/.0018)*Math.exp(-u*decay);
    sample+=gain*env*(noise()*.58+Math.sin(2*Math.PI*freq*u)*.42);
   }
   out[i]=clamp(sample*fade(i,n,sr,1,18));
  }
  return out;
 }
 if(kind==='hack'){const notes=[880,1320,1760],step=.055,n=Math.ceil(sr*step*notes.length+sr*.04),out=new Float32Array(n);for(let i=0;i<n;i++){const t=i/sr,k=Math.min(notes.length-1,Math.floor(t/step)),lt=t-k*step;out[i]=clamp(Math.sin(2*Math.PI*notes[k]*t)*Math.exp(-lt*30)*.2*fade(i,n,sr));}return out;}
 throw new Error('dispositivo desconocido: '+kind);
}

export const STEP_LENGTH={run:.7,quiet:.55,guard:.75};
export const HEARING_RADIUS=6,MAX_CUES=6;
// Turns state changes into cues {kind,x,y,volume}. The first observation of a
// mission only primes the tracker so loading never plays a burst of sound.
export function makeCueTracker(){
 let seen=new WeakMap(),doors=null,lockdowns=0,voiceVariant=0,takedowns=0;
 const near=(state,p)=>Math.min(...state.agents.filter(a=>a.hp>0).map(a=>Math.hypot(a.x-p.x,a.y-p.y)),Infinity);
 return {
  reset(){seen=new WeakMap();doors=null;lockdowns=0;voiceVariant=0;takedowns=0;},
  collect(state){
   const cues=[],primed=doors!==null;
   const prior=(o,now)=>{const old=seen.get(o);seen.set(o,now);return primed?old:undefined;};
   state.agents.forEach(a=>{
    const len=a.crouch?STEP_LENGTH.quiet:STEP_LENGTH.run,old=prior(a,{step:Math.floor((a.stride||0)/len),hp:a.hp,crouch:a.crouch,downed:!!a.downed,reloads:a.record?.reloads??0});
    if(!old)return;
    const step=Math.floor((a.stride||0)/len);if(a.hp>0&&old.crouch===a.crouch&&step>old.step)cues.push({kind:a.crouch?'step-quiet':'step-agent',x:a.x,y:a.y,volume:a.crouch?.25:.4,variant:step%5});
    if((a.record?.reloads??0)>old.reloads)cues.push({kind:'reload',x:a.x,y:a.y,volume:.65});
    if(a.hp<old.hp)cues.push({kind:'voice-pain',x:a.x,y:a.y,volume:.7,voice:a.name.toLowerCase(),variant:voiceVariant++});
   });
   // Taken from behind, a rival only lets out a muffled grunt.
   const holds=state.agents.reduce((n,a)=>n+(a.record?.takedowns??0),0),held=primed&&holds>takedowns;takedowns=holds;
   state.guards.forEach((g,i)=>{
    const old=prior(g,{step:Math.floor((g.stride||0)/STEP_LENGTH.guard),hp:g.hp,mode:g.mode});
    if(!old)return;const d=near(state,g),pitch=.95+.05*(i%3);
    const step=Math.floor((g.stride||0)/STEP_LENGTH.guard);if(g.hp>0&&step>old.step&&d<=HEARING_RADIUS)cues.push({kind:'step-guard',x:g.x,y:g.y,volume:.35*(1-d/HEARING_RADIUS),variant:(step+i)%5});
    if(old.hp>0&&g.hp===0&&held)cues.push({kind:'voice-hit',x:g.x,y:g.y,volume:.2,pitch:pitch*.92,voice:i,variant:voiceVariant++});
    else if(old.hp>0&&g.hp===0)cues.push({kind:'voice-down',x:g.x,y:g.y,volume:.72,pitch,voice:i,variant:voiceVariant++});
    else if(g.hp>0&&g.hp<old.hp)cues.push({kind:'voice-hit',x:g.x,y:g.y,volume:.66,pitch,voice:i,variant:voiceVariant++});
    else if(g.hp>0&&g.mode!==old.mode){
     if(g.mode==='combat')cues.push({kind:'spotted',x:g.x,y:g.y,volume:.6});
     else if(g.mode==='suspect'||(g.mode==='investigate'&&old.mode==='patrol'))cues.push({kind:'notice',x:g.x,y:g.y,volume:.45});
    }
   });
   for(const s of state.security?.sensors||[]){const old=prior(s,{alerted:s.alerted});if(old&&s.alerted&&!old.alerted)cues.push({kind:'sensor',x:s.x,y:s.y,volume:.4});}
   for(const t of state.security?.terminals||[]){const old=prior(t,{hacked:t.hacked});if(old&&t.hacked&&!old.hacked)cues.push({kind:'hack',x:t.x,y:t.y,volume:.45});}
   if(primed&&state.doorEvents>doors)cues.push({kind:'door',x:null,y:null,volume:.4});
   doors=state.doorEvents;
   if(primed&&(state.lockdownEvents||0)>lockdowns)cues.push({kind:state.lockdown?'siren':'silenced',x:null,y:null,volume:.45});
   lockdowns=state.lockdownEvents||0;
   // Voices and devices first; footsteps are the first to drop under load.
   return cues.sort((a,b)=>a.kind.startsWith('step')-b.kind.startsWith('step')).slice(0,MAX_CUES);
  }
 };
}

export function cueSamples(sr,cue){
 if(cue.kind.startsWith('ground-'))return groundSamples(sr,cue.kind.slice(7),cue.variant||0);
 if(cue.kind.startsWith('step-'))return footstepSamples(sr,{'step-guard':'guard','step-quiet':'quiet'}[cue.kind]||'agent',cue.variant||0);
 return deviceSamples(sr,cue.kind);
}
export function makeFieldAudio(output=context=>context.destination){
 let owner=null,buffers=new Map(),recordings=new Map(),preloadPromise=null;
 return {
  reset(){},
  preload(context,base='/audio/sfx'){
   if(!context)return Promise.resolve();
   if(owner!==context){owner=context;buffers=new Map();recordings=new Map();preloadPromise=null;}
   if(preloadPromise)return preloadPromise;
   const files=[...Array.from({length:4},(_,i)=>`step-hard-${i}.wav`),...VOICE_FILES];
   preloadPromise=Promise.all(files.map(async file=>{
    try{const response=await fetch(assetUrl(`${base}/${file}`));if(!response.ok)throw new Error('audio HTTP '+response.status);recordings.set(file,await context.decodeAudioData(await response.arrayBuffer()));}catch{/* Procedural fallback keeps audio available offline. */}
   }));
   return preloadPromise;
  },
  play(cues,context,enabled=true,panFor=()=>0,volume=1){
   if(!enabled||!context||context.state!=='running'||!cues.length)return 0;
   if(owner!==context){owner=context;buffers=new Map();}
   let played=0;
   for(const cue of cues){
    try{
     const key=cue.kind+':'+(cue.pitch||1)+':'+(cue.variant||0);
     const step=cue.kind.startsWith('step-'),voice=cue.kind.startsWith('voice-');
     const external=step?recordings.get(`step-hard-${(cue.variant||0)%4}.wav`):voice?recordings.get(voiceFile(cue)):null;
     if(voice&&!external)continue;
     if(!external&&!buffers.has(key)){const data=cueSamples(context.sampleRate,cue),buffer=context.createBuffer(1,data.length,context.sampleRate);buffer.copyToChannel(data,0);buffers.set(key,buffer);}
     const source=context.createBufferSource(),gain=context.createGain();source.buffer=external||buffers.get(key);gain.gain.value=cue.volume*(cue.kind==='step-quiet'?.68:step?.9:voice?.7:1)*clamp(volume);
     if(step&&source.playbackRate)source.playbackRate.value=cue.kind==='step-quiet'?.91:cue.kind==='step-guard'?.83:1+(cue.variant%3)*.035;
     if(voice&&source.playbackRate)source.playbackRate.value=(cue.pitch||1)*[.98,1.02,1][(cue.variant||0)%3];
     let tail=gain;
     if(cue.x!==null&&context.createStereoPanner){const pan=context.createStereoPanner();pan.pan.value=Math.max(-1,Math.min(1,panFor(cue)));gain.connect(pan);tail=pan;}
     source.connect(gain);tail.connect(output(context));
     source.onended=()=>{source.disconnect();gain.disconnect();if(tail!==gain)tail.disconnect();};
     source.start(context.currentTime+played*.012);played++;
    }catch{/* Audio failure must never affect a mission. */}
   }
   return played;
  }
 };
}
