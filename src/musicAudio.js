// Original procedural stealth score: a quiet Em-centred pad, a sparse pentatonic
// pulse and a soft sub beat. Scheduled against AudioContext time, never wall time.
const clamp=v=>Math.max(0,Math.min(1,v));
const midi=n=>440*Math.pow(2,(n-69)/12);
import {scoreStep,SCORE_INTERVAL} from './stealthScore.js';
const initial=scoreStep(0);
function makeRig(context){
 const master=context.createGain(),bus=context.createGain(),filter=context.createBiquadFilter(),delay=context.createDelay(.6),damp=context.createBiquadFilter(),feedback=context.createGain(),wet=context.createGain();
 master.gain.value=.0001;master.connect(context.destination);
 bus.connect(master);filter.type='lowpass';filter.frequency.value=1700;filter.Q.value=.55;bus.connect(filter);
 delay.delayTime.value=.31;damp.type='lowpass';damp.frequency.value=1350;feedback.gain.value=.14;wet.gain.value=.18;filter.connect(delay);delay.connect(damp);damp.connect(feedback);feedback.connect(delay);damp.connect(wet);wet.connect(master);
 const pad=[];
 for(let i=0;i<4;i++){
  const osc=context.createOscillator(),gain=context.createGain();osc.type=i===0?'sine':'triangle';gain.gain.value=i===0?.018:.009;osc.detune.value=[-3,2,-1,4][i];osc.frequency.value=midi(initial.chord[i]);osc.connect(gain);gain.connect(bus);osc.start();pad.push(osc);
 }
 const sub=context.createOscillator(),subGain=context.createGain();sub.type='sine';sub.frequency.value=midi(initial.root-12);subGain.gain.value=.006;sub.connect(subGain);subGain.connect(bus);sub.start();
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
   rig.master.gain.setTargetAtTime(enabled?(.29+tension*.045)*clamp(volume):0,now,enabled?.8:.035);
   rig.filter.frequency.setTargetAtTime(950+tension*600,now,1.5);
   if(!enabled){wasEnabled=false;next=now+.12;return;}
   if(!wasEnabled){wasEnabled=true;next=now+.16;}
   // Never replay a backlog of notes after a suspended or hidden tab.
   if(next<now-.3)next=now+.06;
   while(next<now+.12){
    const event=scoreStep(step,tension);
    if(event.chord){for(let i=0;i<rig.pad.length;i++)rig.pad[i].frequency.setTargetAtTime(midi(event.chord[i]),next,1.4);rig.sub.frequency.setTargetAtTime(midi(event.root-12),next,.8);}
    if(event.note!==null)schedulePluck(context,rig.bus,event.note,next,event.pan,.032*event.gain);
    if(event.bass)scheduleBass(context,rig.bus,event.root-12,next,event.bass,1.4);
    next+=SCORE_INTERVAL;step++;
   }
  }
 };
}
