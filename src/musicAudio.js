// Original procedural stealth score: a quiet Em-centred pad, a sparse pentatonic
// pulse and a soft sub beat. Scheduled against AudioContext time, never wall time.
const clamp=v=>Math.max(0,Math.min(1,v));
const midi=n=>440*Math.pow(2,(n-69)/12);
const CHORDS=[ [40,52,55,59], [36,52,55,59], [43,50,55,57], [38,50,52,57] ];
const PLUCKS=[64,null,67,71,62,null,69,71,64,59,67,null,71,74,67,null];
const ROOTS=[40,36,43,38];
function makeRig(context){
 const master=context.createGain(),bus=context.createGain(),filter=context.createBiquadFilter(),delay=context.createDelay(.6),damp=context.createBiquadFilter(),feedback=context.createGain(),wet=context.createGain();
 master.gain.value=.0001;master.connect(context.destination);
 bus.connect(master);filter.type='lowpass';filter.frequency.value=1700;filter.Q.value=.55;bus.connect(filter);
 delay.delayTime.value=.31;damp.type='lowpass';damp.frequency.value=1350;feedback.gain.value=.14;wet.gain.value=.18;filter.connect(delay);delay.connect(damp);damp.connect(feedback);feedback.connect(delay);damp.connect(wet);wet.connect(master);
 const pad=[];
 for(let i=0;i<4;i++){
  const osc=context.createOscillator(),gain=context.createGain();osc.type=i===0?'sine':'triangle';gain.gain.value=i===0?.025:.015;osc.detune.value=[-3,2,-1,4][i];osc.frequency.value=midi(CHORDS[0][i]);osc.connect(gain);gain.connect(bus);osc.start();pad.push(osc);
 }
 const sub=context.createOscillator(),subGain=context.createGain();sub.type='sine';sub.frequency.value=midi(ROOTS[0]-12);subGain.gain.value=.012;sub.connect(subGain);subGain.connect(bus);sub.start();
 return {master,bus,filter,pad,sub};
}
function schedulePluck(context,bus,note,at,pan=0,volume=.045){
 if(note==null)return;
 const osc=context.createOscillator(),tone=context.createBiquadFilter(),gain=context.createGain();
 osc.type='triangle';osc.frequency.setValueAtTime(midi(note),at);tone.type='lowpass';tone.frequency.setValueAtTime(1900,at);tone.frequency.exponentialRampToValueAtTime(820,at+.3);tone.Q.value=.7;
 gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(volume,at+.012);gain.gain.exponentialRampToValueAtTime(.0001,at+.48);
 osc.connect(tone);tone.connect(gain);
 let tail=gain;
 if(context.createStereoPanner){const stereo=context.createStereoPanner();stereo.pan.setValueAtTime(pan,at);gain.connect(stereo);tail=stereo;}
 tail.connect(bus);osc.start(at);osc.stop(at+.5);
 osc.onended=()=>{osc.disconnect();tone.disconnect();gain.disconnect();if(tail!==gain)tail.disconnect();};
}
function scheduleBass(context,bus,note,at,peak=.026,duration=.62){
 const osc=context.createOscillator(),gain=context.createGain();osc.type='sine';osc.frequency.setValueAtTime(midi(note),at);
 gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(peak,at+.025);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
 osc.connect(gain);gain.connect(bus);osc.start(at);osc.stop(at+duration+.02);osc.onended=()=>{osc.disconnect();gain.disconnect();};
}
export function makeMusicAudio(){
 let owner=null,rig=null,wasEnabled=false,next=0,step=0;
 return {
  reset(){wasEnabled=false;next=0;step=0;},
  update(context,enabled=true,intensity=0,volume=1){
   if(!context)return;
   if(owner!==context){owner=context;rig=makeRig(context);wasEnabled=false;next=0;step=0;}
   const now=context.currentTime;
   const tension=clamp(intensity);
   rig.master.gain.setTargetAtTime(enabled?(.34+tension*.055)*clamp(volume):.0001,now,enabled?.8:.22);
   rig.filter.frequency.setTargetAtTime(1450+tension*720,now,.7);
   if(!enabled){wasEnabled=false;next=now+.12;return;}
   if(!wasEnabled){wasEnabled=true;next=now+.16;}
   const interval=60/(78+tension*14)/2;
   while(next<now+.12){
    const chord=Math.floor(step/16)%CHORDS.length;
    if(step%16===0){const notes=CHORDS[chord];for(let i=0;i<rig.pad.length;i++)rig.pad[i].frequency.setTargetAtTime(midi(notes[i]),next,.8);rig.sub.frequency.setTargetAtTime(midi(ROOTS[chord]-12),next,.4);}
    const note=PLUCKS[step%PLUCKS.length];schedulePluck(context,rig.bus,note,next,step%2?.32:-.32);
    if(tension>.5&&step%8===5)schedulePluck(context,rig.bus,76,next+.08,step%2?-.2:.2,.028);
    if(step%8===0)scheduleBass(context,rig.bus,ROOTS[chord]-12,next);
    // Suspicion adds a restrained, regular low pulse beneath the stealth motif.
    if(tension>.55&&step%4===2)scheduleBass(context,rig.bus,ROOTS[chord]-12,next,.012,.22);
    next+=interval;step++;
   }
  }
 };
}
