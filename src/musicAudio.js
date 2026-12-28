// Original procedural stealth score: sparse single notes with silence between
// them. Nothing is held: a sustained sound turns into a hum. Scheduled against
// AudioContext time, never wall time.
const clamp=v=>Math.max(0,Math.min(1,v));
const midi=n=>440*Math.pow(2,(n-69)/12);
import {scoreStep,SCORE_INTERVAL} from './stealthScore.js';
function makeRig(context){
 const master=context.createGain(),bus=context.createGain(),filter=context.createBiquadFilter(),delay=context.createDelay(.6),damp=context.createBiquadFilter(),feedback=context.createGain(),wet=context.createGain();
 master.gain.value=.0001;master.connect(context.destination);
 bus.connect(master);filter.type='lowpass';filter.frequency.value=1700;filter.Q.value=.55;bus.connect(filter);
 delay.delayTime.value=.31;damp.type='lowpass';damp.frequency.value=1350;feedback.gain.value=.14;wet.gain.value=.18;filter.connect(delay);delay.connect(damp);damp.connect(feedback);feedback.connect(delay);damp.connect(wet);wet.connect(master);
 return {master,bus,filter};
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
export function makeMusicAudio(){
 let owner=null,rig=null,wasEnabled=false,next=0,step=0;
 return {
  reset(){wasEnabled=false;next=0;step=0;},
  update(context,enabled=true,intensity=0,volume=1){
   if(!context)return;
   if(owner!==context){owner=context;rig=makeRig(context);wasEnabled=false;next=0;step=0;}
   const now=context.currentTime;
   const tension=clamp(intensity);
   rig.master.gain.setTargetAtTime(enabled?(.29+tension*.045)*clamp(volume):0,now,enabled?.8:.035);
   rig.filter.frequency.setTargetAtTime(950+tension*600,now,1.5);
   if(!enabled){wasEnabled=false;next=now+.12;return;}
   if(!wasEnabled){wasEnabled=true;next=now+.16;}
   // Never replay a backlog of notes after a suspended or hidden tab.
   if(next<now-.3)next=now+.06;
   while(next<now+.12){
    const event=scoreStep(step);
    if(event.note!==null)schedulePluck(context,rig.bus,event.note,next,event.pan,.032*event.gain);
    next+=SCORE_INTERVAL;step++;
   }
  }
 };
}
