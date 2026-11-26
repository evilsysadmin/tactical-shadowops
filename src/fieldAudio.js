// Procedural field audio: footsteps, synthesized guard/operative voices and
// security devices. Original sounds generated in code, no external assets.
// Cues derive only from actual simulation changes; audio never feeds back.

const clamp=v=>Math.max(-1,Math.min(1,v));
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1;};
const fade=(i,n,sr,inMs=2,outMs=12)=>Math.min(1,i/Math.max(1,sr*inMs/1000),(n-1-i)/Math.max(1,sr*outMs/1000));

// Soft filtered noise burst. Guards are heavier; crouched steps are quiet.
export function footstepSamples(sr,kind='agent'){
 const heavy=kind==='guard',quiet=kind==='quiet',n=Math.ceil(sr*(heavy?.075:.06)),out=new Float32Array(n),noise=rng(heavy?881:quiet?313:557);
 const k=heavy?.10:quiet?.16:.22;let low=0;
 for(let i=0;i<n;i++){const t=i/sr;low+=k*(noise()-low);const thump=Math.sin(2*Math.PI*(heavy?70:95)*t)*Math.exp(-t*60);out[i]=clamp((low*1.6+thump*.5)*Math.exp(-t*(heavy?42:55))*(quiet?.45:1)*fade(i,n,sr,1,8));}
 return out;
}

// Vowel formants (F1,F2,F3) for a tiny additive voice synthesizer.
const VOWELS={a:[750,1200,2500],e:[480,1900,2550],o:[500,900,2400],u:[330,800,2300]};
// Syllables: [vowel, f0 start, f0 end, seconds, gap after]. Breath adds noise.
const VOICES={
 alert:{syllables:[['e',165,245,.26,0]],breath:.05,gain:.55},          // "¿Eh?"
 alarm:{syllables:[['a',215,235,.16,.035],['o',235,165,.22,0]],breath:.08,gain:.7}, // "¡Al-to!"
 pain:{syllables:[['a',150,118,.12,0],['u',118,100,.12,0]],breath:.16,gain:.5},
 down:{syllables:[['o',145,78,.46,0]],breath:.12,gain:.5}
};
export const VOICE_KINDS=Object.freeze(Object.keys(VOICES));
export function voiceSamples(sr,kind,{pitch=1}={}){
 const v=VOICES[kind];if(!v)throw new Error('voz desconocida: '+kind);
 const total=v.syllables.reduce((s,[, , ,d,g])=>s+d+g,0),n=Math.ceil(sr*total),out=new Float32Array(n),noise=rng(kind.length*7919);
 let i=0,phase=0;
 for(const [vowel,f0a,f0b,dur,gap] of v.syllables){
  const len=Math.ceil(sr*dur),[F1,F2,F3]=VOWELS[vowel];
  for(let j=0;j<len&&i<n;j++,i++){
   const p=j/len,f0=(f0a+(f0b-f0a)*p)*pitch;phase+=2*Math.PI*f0/sr;
   let s=0;for(let h=1;h*f0<3600;h++){const f=h*f0,w=Math.exp(-(((f-F1)/110)**2))+.6*Math.exp(-(((f-F2)/160)**2))+.25*Math.exp(-(((f-F3)/220)**2));s+=w*Math.sin(h*phase)/Math.sqrt(h);}
   const env=Math.min(1,p/.08)*Math.min(1,(1-p)/.25);
   out[i]=clamp((s*.32+noise()*v.breath)*env*v.gain);
  }
  i+=Math.ceil(sr*gap);
 }
 for(let k=0;k<n;k++)out[k]*=fade(k,n,sr,2,15);
 return out;
}

export function deviceSamples(sr,kind){
 const noise=rng(kind==='door'?4242:kind==='sensor'?1313:2727);
 if(kind==='door'){const n=Math.ceil(sr*.32),out=new Float32Array(n);let ph=0;for(let i=0;i<n;i++){const t=i/sr,p=t/.32;ph+=2*Math.PI*(260+240*p)/sr;out[i]=clamp((Math.sin(ph)*.16+noise()*.05)*Math.sin(Math.PI*p)*fade(i,n,sr));}return out;}
 if(kind==='sensor'){const n=Math.ceil(sr*.22),out=new Float32Array(n);for(let i=0;i<n;i++){const t=i/sr,on=t<.07||(t>.11&&t<.18);out[i]=on?clamp(Math.sin(2*Math.PI*1420*t)*.22*fade(i,n,sr)):0;}return out;}
 if(kind==='siren'){const n=Math.ceil(sr*1.2),out=new Float32Array(n);let ph=0;for(let i=0;i<n;i++){const t=i/sr,f=620+300*(.5+.5*Math.sin(2*Math.PI*1.6*t-Math.PI/2));ph+=2*Math.PI*f/sr;out[i]=clamp((Math.sin(ph)*.6+Math.sin(ph*2)*.15)*.24*Math.min(1,t/.05)*Math.min(1,(1.2-t)/.25));}out[0]=0;return out;}
 if(kind==='silenced'){const n=Math.ceil(sr*.3),out=new Float32Array(n);let ph=0;for(let i=0;i<n;i++){const t=i/sr,f=900-500*(t/.3);ph+=2*Math.PI*f/sr;out[i]=clamp(Math.sin(ph)*.18*fade(i,n,sr));}return out;}
 if(kind==='hack'){const notes=[880,1320,1760],step=.055,n=Math.ceil(sr*step*notes.length+sr*.04),out=new Float32Array(n);for(let i=0;i<n;i++){const t=i/sr,k=Math.min(notes.length-1,Math.floor(t/step)),lt=t-k*step;out[i]=clamp(Math.sin(2*Math.PI*notes[k]*t)*Math.exp(-lt*30)*.2*fade(i,n,sr));}return out;}
 throw new Error('dispositivo desconocido: '+kind);
}

export const STEP_LENGTH={run:.7,quiet:.55,guard:.75};
export const HEARING_RADIUS=6,MAX_CUES=6;
// Turns state changes into cues {kind,x,y,volume}. The first observation of a
// mission only primes the tracker so loading never plays a burst of sound.
export function makeCueTracker(){
 let seen=new WeakMap(),doors=null,lockdowns=0;
 const near=(state,p)=>Math.min(...state.agents.filter(a=>a.hp>0).map(a=>Math.hypot(a.x-p.x,a.y-p.y)),Infinity);
 return {
  reset(){seen=new WeakMap();doors=null;lockdowns=0;},
  collect(state){
   const cues=[],primed=doors!==null;
   const prior=(o,now)=>{const old=seen.get(o);seen.set(o,now);return primed?old:undefined;};
   state.agents.forEach(a=>{
    const len=a.crouch?STEP_LENGTH.quiet:STEP_LENGTH.run,old=prior(a,{step:Math.floor((a.stride||0)/len),hp:a.hp,crouch:a.crouch});
    if(!old)return;
    if(a.hp>0&&old.crouch===a.crouch&&Math.floor((a.stride||0)/len)>old.step)cues.push({kind:a.crouch?'step-quiet':'step-agent',x:a.x,y:a.y,volume:a.crouch?.25:.4});
    if(a.hp<old.hp)cues.push({kind:'voice-pain',x:a.x,y:a.y,volume:.55,pitch:a.name==='Echo'?1.18:1});
   });
   state.guards.forEach((g,i)=>{
    const old=prior(g,{step:Math.floor((g.stride||0)/STEP_LENGTH.guard),hp:g.hp,mode:g.mode});
    if(!old)return;const d=near(state,g),pitch=.9+.07*(i%4);
    if(g.hp>0&&Math.floor((g.stride||0)/STEP_LENGTH.guard)>old.step&&d<=HEARING_RADIUS)cues.push({kind:'step-guard',x:g.x,y:g.y,volume:.35*(1-d/HEARING_RADIUS)});
    if(old.hp>0&&g.hp===0)cues.push({kind:'voice-down',x:g.x,y:g.y,volume:.55,pitch});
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
 if(cue.kind.startsWith('step-'))return footstepSamples(sr,{'step-guard':'guard','step-quiet':'quiet'}[cue.kind]||'agent');
 if(cue.kind.startsWith('voice-'))return voiceSamples(sr,cue.kind.slice(6),{pitch:cue.pitch||1});
 return deviceSamples(sr,cue.kind);
}
export function makeFieldAudio(){
 let owner=null,buffers=new Map();
 return {
  reset(){},
  play(cues,context,enabled=true,panFor=()=>0){
   if(!enabled||!context||context.state!=='running'||!cues.length)return 0;
   if(owner!==context){owner=context;buffers=new Map();}
   let played=0;
   for(const cue of cues){
    try{
     const key=cue.kind+':'+(cue.pitch||1);
     if(!buffers.has(key)){const data=cueSamples(context.sampleRate,cue),buffer=context.createBuffer(1,data.length,context.sampleRate);buffer.copyToChannel(data,0);buffers.set(key,buffer);}
     const source=context.createBufferSource(),gain=context.createGain();source.buffer=buffers.get(key);gain.gain.value=cue.volume;
     let tail=gain;
     if(cue.x!==null&&context.createStereoPanner){const pan=context.createStereoPanner();pan.pan.value=Math.max(-1,Math.min(1,panFor(cue)));gain.connect(pan);tail=pan;}
     source.connect(gain);tail.connect(context.destination);
     source.onended=()=>{source.disconnect();gain.disconnect();if(tail!==gain)tail.disconnect();};
     source.start(context.currentTime+played*.012);played++;
    }catch{/* Audio failure must never affect a mission. */}
   }
   return played;
  }
 };
}
