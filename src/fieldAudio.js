import {assetUrl} from './assetUrl.js';
// Procedural field audio: footsteps, synthesized guard/operative voices and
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

// Vowel formants (F1,F2,F3) for a tiny additive voice synthesizer.
const VOWELS={a:[750,1200,2500],e:[480,1900,2550],o:[500,900,2400],u:[330,800,2300]};
// Syllables: [vowel, f0 start, f0 end, seconds, gap after]. Breath adds noise.
const VOICES={
 alert:{syllables:[['e',155,228,.22,0]],breath:.045,rasp:.015,gain:.48},             // Short suspicion bark
 alarm:{syllables:[['a',205,250,.14,.025],['o',248,152,.2,0]],breath:.075,rasp:.035,gain:.62}, // Alarm bark
 pain:{syllables:[['a',188,126,.14,.025],['u',132,82,.18,0]],breath:.22,rasp:.19,gain:.52},
 revive:{syllables:[['u',122,165,.24,0]],breath:.14,rasp:.035,gain:.36},
 down:{syllables:[['o',132,65,.42,0]],breath:.21,rasp:.14,gain:.46}
};
export const VOICE_KINDS=Object.freeze(Object.keys(VOICES));
export function voiceSamples(sr,kind,{pitch=1}={}){
 const v=VOICES[kind];if(!v)throw new Error('voz desconocida: '+kind);
 const total=v.syllables.reduce((s,[, , ,d,g])=>s+d+g,0),n=Math.ceil(sr*total),speech=new Float32Array(n),noise=rng(kind.length*7919),roughNoise=rng(kind.length*104729);
 let i=0,phase=0,low=0,previous=0;
 for(const [vowel,f0a,f0b,dur,gap] of v.syllables){
  const len=Math.ceil(sr*dur),[F1,F2,F3]=VOWELS[vowel];
  for(let j=0;j<len&&i<n;j++,i++){
   const p=j/len,vibrato=1+.008*Math.sin(2*Math.PI*5.2*p)+roughNoise()*.004,f0=(f0a+(f0b-f0a)*p)*pitch*vibrato;phase+=2*Math.PI*f0/sr;
   let s=0;for(let h=1;h*f0<3600;h++){const f=h*f0,w=Math.exp(-(((f-F1)/125)**2))+.62*Math.exp(-(((f-F2)/185)**2))+.22*Math.exp(-(((f-F3)/260)**2));s+=w*Math.sin(h*phase)/Math.sqrt(h);}
   const env=Math.min(1,p/.045)*Math.min(1,(1-p)/.2),raw=noise(),air=raw-low;low+=.13*(raw-low);const rough=roughNoise(),rasp=(rough-previous)*v.rasp;previous=rough;
   speech[i]=clamp(Math.tanh((s*.4+air*v.breath+rasp)*env*v.gain*1.35));
  }
  i+=Math.ceil(sr*gap);
 }
 for(let k=0;k<n;k++)speech[k]*=fade(k,n,sr,2,15);
 // A short, filtered radio gate gives barks and KIA calls a clear transmit edge.
 const pre=Math.ceil(sr*.016),post=Math.ceil(sr*.032),out=new Float32Array(pre+n+post),radioNoise=rng(kind.length*15485863);
 for(let k=0;k<pre;k++)out[k]=(radioNoise()-radioNoise())*.035*fade(k,pre,sr,1,12);
 out.set(speech,pre);
 for(let k=0;k<post;k++)out[pre+n+k]=(radioNoise()-radioNoise())*.018*fade(k,post,sr,1,20);
 for(let k=0;k<out.length;k++)out[k]*=fade(k,out.length,sr,2,18);
 return out;
}

export function deviceSamples(sr,kind){
 const noise=rng(kind==='door'?4242:kind==='sensor'?1313:2727);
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
 let seen=new WeakMap(),doors=null,lockdowns=0,voiceVariant=0;
 const near=(state,p)=>Math.min(...state.agents.filter(a=>a.hp>0).map(a=>Math.hypot(a.x-p.x,a.y-p.y)),Infinity);
 return {
  reset(){seen=new WeakMap();doors=null;lockdowns=0;voiceVariant=0;},
  collect(state){
   const cues=[],primed=doors!==null;
   const prior=(o,now)=>{const old=seen.get(o);seen.set(o,now);return primed?old:undefined;};
   state.agents.forEach(a=>{
    const len=a.crouch?STEP_LENGTH.quiet:STEP_LENGTH.run,old=prior(a,{step:Math.floor((a.stride||0)/len),hp:a.hp,crouch:a.crouch,downed:!!a.downed,reloads:a.record?.reloads??0});
    if(!old)return;
    const step=Math.floor((a.stride||0)/len);if(a.hp>0&&old.crouch===a.crouch&&step>old.step)cues.push({kind:a.crouch?'step-quiet':'step-agent',x:a.x,y:a.y,volume:a.crouch?.25:.4,variant:step%5});
    if((a.record?.reloads??0)>old.reloads)cues.push({kind:'reload',x:a.x,y:a.y,volume:.65});
    if(a.hp<old.hp)cues.push({kind:'voice-pain',x:a.x,y:a.y,volume:.7,pitch:a.name==='Echo'?1.08:1,variant:voiceVariant++%3});
    if(old.downed&&!a.downed&&a.hp>0)cues.push({kind:'voice-revive',x:a.x,y:a.y,volume:.48,pitch:a.name==='Echo'?1.05:1,variant:voiceVariant++%4});
   });
   state.guards.forEach((g,i)=>{
    const old=prior(g,{step:Math.floor((g.stride||0)/STEP_LENGTH.guard),hp:g.hp,mode:g.mode});
    if(!old)return;const d=near(state,g),pitch=.9+.07*(i%4);
    const step=Math.floor((g.stride||0)/STEP_LENGTH.guard);if(g.hp>0&&step>old.step&&d<=HEARING_RADIUS)cues.push({kind:'step-guard',x:g.x,y:g.y,volume:.35*(1-d/HEARING_RADIUS),variant:(step+i)%5});
    if(old.hp>0&&g.hp===0)cues.push({kind:'voice-down',x:g.x,y:g.y,volume:.72,pitch,variant:voiceVariant++%4});
    else if(g.hp>0&&g.mode!==old.mode){
     if(g.mode==='combat')cues.push({kind:'voice-alarm',x:g.x,y:g.y,volume:.65,pitch});
     else if(g.mode==='suspect'||(g.mode==='investigate'&&old.mode==='patrol'))cues.push({kind:'voice-alert',x:g.x,y:g.y,volume:.5,pitch});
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
 if(cue.kind.startsWith('step-'))return footstepSamples(sr,{'step-guard':'guard','step-quiet':'quiet'}[cue.kind]||'agent',cue.variant||0);
 if(cue.kind.startsWith('voice-'))return voiceSamples(sr,cue.kind.slice(6),{pitch:cue.pitch||1});
 return deviceSamples(sr,cue.kind);
}
function makeRoomBed(context,output){
 const master=context.createGain(),air=context.createGain(),airFilter=context.createBiquadFilter(),highPass=context.createBiquadFilter();
 master.gain.value=.0001;master.connect(output(context));
 const duration=4,length=Math.ceil(context.sampleRate*duration),buffer=context.createBuffer(1,length,context.sampleRate),data=buffer.getChannelData(0),noise=rng(50291);
 for(let i=0;i<length;i++)data[i]=noise()*.35;
 const seam=Math.floor(context.sampleRate*.04);
 for(let i=0;i<seam;i++){const p=i/seam,mix=data[i]*(1-p)+data[length-seam+i]*p;data[i]=mix;data[length-seam+i]=mix;}
 const source=context.createBufferSource();source.buffer=buffer;source.loop=true;
 highPass.type='highpass';highPass.frequency.value=90;airFilter.type='lowpass';airFilter.frequency.value=1800;air.gain.value=.13;
 source.connect(highPass);highPass.connect(airFilter);airFilter.connect(air);air.connect(master);source.start();
 const low=context.createOscillator(),lowGain=context.createGain(),upper=context.createOscillator(),upperGain=context.createGain();
 low.type='sine';low.frequency.value=50;lowGain.gain.value=.22;low.connect(lowGain);lowGain.connect(master);low.start();
 upper.type='triangle';upper.frequency.value=99.7;upperGain.gain.value=.035;upper.connect(upperGain);upperGain.connect(master);upper.start();
 return {master,airFilter,low,upper,source};
}
function stopRoomBed(bed){if(!bed)return;for(const node of [bed.source,bed.low,bed.upper])try{node.stop();}catch{}for(const node of [bed.master,bed.airFilter,bed.source,bed.low,bed.upper])try{node.disconnect();}catch{}}
export function makeFieldAudio(output=context=>context.destination){
 let owner=null,buffers=new Map(),recordings=new Map(),preloadPromise=null,bedContext=null,bed=null;
 return {
  reset(){},
  preload(context,base='/audio/sfx'){
   if(!context)return Promise.resolve();
   if(owner!==context){owner=context;buffers=new Map();recordings=new Map();preloadPromise=null;}
   if(preloadPromise)return preloadPromise;
   const files=[...Array.from({length:4},(_,i)=>`step-hard-${i}.wav`),...Array.from({length:3},(_,i)=>`voice-pain-${i}.wav`),...Array.from({length:4},(_,i)=>`voice-down-${i}.wav`)];
   preloadPromise=Promise.all(files.map(async file=>{
    try{const response=await fetch(assetUrl(`${base}/${file}`));if(!response.ok)throw new Error('audio HTTP '+response.status);recordings.set(file,await context.decodeAudioData(await response.arrayBuffer()));}catch{/* Procedural fallback keeps audio available offline. */}
   }));
   return preloadPromise;
  },
  ambience(context,enabled=true,intensity=0,volume=1){
   if(!context)return;
   if(bedContext!==context){stopRoomBed(bed);bedContext=context;try{bed=makeRoomBed(context,output);}catch{bed=null;return;}}
   if(!bed)return;
   const now=context.currentTime,alert=clamp(intensity),level=enabled?(.021+alert*.008)*clamp(volume):.0001;
   bed.master.gain.setTargetAtTime(level,now,.55);
   bed.airFilter.frequency.setTargetAtTime(1650+alert*650,now,.7);
   bed.low.frequency.setTargetAtTime(50+alert*1.5,now,.8);
  },
  play(cues,context,enabled=true,panFor=()=>0,volume=1){
   if(!enabled||!context||context.state!=='running'||!cues.length)return 0;
   if(owner!==context){owner=context;buffers=new Map();}
   let played=0;
   for(const cue of cues){
    try{
     const key=cue.kind+':'+(cue.pitch||1)+':'+(cue.variant||0);
     const step=cue.kind.startsWith('step-'),voice=cue.kind==='voice-pain'||cue.kind==='voice-down'||cue.kind==='voice-revive';
     const recordedVoice=cue.kind==='voice-pain'||cue.kind==='voice-down';
     const external=step?recordings.get(`step-hard-${(cue.variant||0)%4}.wav`):recordedVoice?recordings.get(`${cue.kind==='voice-pain'?'voice-pain':'voice-down'}-${(cue.variant||0)%(cue.kind==='voice-pain'?3:4)}.wav`):null;
     if(!external&&!buffers.has(key)){const data=cueSamples(context.sampleRate,cue),buffer=context.createBuffer(1,data.length,context.sampleRate);buffer.copyToChannel(data,0);buffers.set(key,buffer);}
     const source=context.createBufferSource(),gain=context.createGain();source.buffer=external||buffers.get(key);gain.gain.value=cue.volume*(cue.kind==='step-quiet'?.68:step?.9:voice?.7:1)*clamp(volume);
     if(step&&source.playbackRate)source.playbackRate.value=cue.kind==='step-quiet'?.91:cue.kind==='step-guard'?.83:1+(cue.variant%3)*.035;
     if(voice&&source.playbackRate)source.playbackRate.value=(cue.pitch||1)*[.96,1.025,.985,1.045][(cue.variant||0)%4];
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
