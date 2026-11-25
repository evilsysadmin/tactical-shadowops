// Short original procedural arcade sounds. No downloaded audio or external assets.
export function shotSamples(sampleRate,kind='player'){
 const length=Math.ceil(sampleRate*.24),out=new Float32Array(length);
 let seed=kind==='hostile'?9157:1729,last=0;
 for(let i=0;i<length;i++){
  const t=i/sampleRate;
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const noise=seed/2147483648-1,edge=noise-last*.65;last=noise;
  const snap=edge*Math.exp(-t*65)*.44;
  const body=Math.sin(2*Math.PI*(kind==='hostile'?125:94)*t)*Math.exp(-t*32)*.30;
  const tail=noise*Math.exp(-t*24)*.09;
  const fade=Math.min(1,i/Math.max(1,sampleRate*.001), (length-1-i)/Math.max(1,sampleRate*.008));
  out[i]=Math.max(-1,Math.min(1,(snap+body+tail)*fade));
 }
 return out;
}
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
 function play(context,kind,start,volume){
  if(!buffers.has(kind)){
   const data=kind.startsWith('impact-')?impactSamples(context.sampleRate,kind.slice(7)):shotSamples(context.sampleRate,kind);
   const buffer=context.createBuffer(1,data.length,context.sampleRate);
   buffer.copyToChannel(data,0);buffers.set(kind,buffer);
  }
  const source=context.createBufferSource(),gain=context.createGain();
  source.buffer=buffers.get(kind);gain.gain.value=volume;
  source.connect(gain);gain.connect(context.destination);
  source.onended=()=>{source.disconnect();gain.disconnect();};
  source.start(start);
 }
 return {
  reset(){last=0;},
  consume(shots,context,enabled=true){
   if(owner!==context){owner=context;buffers=new Map();}
   let offset=0;
   for(const shot of shots){
    if(!Number.isInteger(shot.id)||shot.id<=last)continue;
    last=shot.id;
    if(!enabled||!context||context.state!=='running')continue;
    try{
     const kind=shot.hostile?'hostile':'player';
     const start=context.currentTime+Math.min(offset,.12);
     play(context,kind,start,.23);
     // Match the existing visual projectile flight (85 ms).
     if(shot.impact==='surface'||shot.impact==='actor'&&shot.actualDamage>0)
      play(context,'impact-'+shot.impact,start+.085,shot.impact==='surface'?.18:.13);
     offset+=.035;
    }catch{/* Audio failure must never affect a mission. */}
   }
  }
 };
}
