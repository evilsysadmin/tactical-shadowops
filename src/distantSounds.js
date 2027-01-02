// The night beyond the walls: a dog two streets away, a goods train, somebody
// else's television. One sound, then nothing for a good while. Nothing here
// loops or holds a note, and nothing means anything: it is heard only in calm
// and never where it could be taken for something that matters.
const mix=(...v)=>{let n=2166136261;for(const x of v)n=Math.imul(n^x,16777619);n=Math.imul(n^(n>>>15),0x5bd1e995);return ((n^(n>>>13))>>>0)/4294967296;};
const noiseOf=seed=>{let s=seed|0;return ()=>{s=Math.imul(s^(s>>>15),0x2c1b3c6d)+0x9e3779b9|0;return ((s^(s>>>12))>>>0)/2147483648-1;};};
export const EVERY=48,CHANCE=.75,LOUD=.11;
const town=Object.freeze(['dog','train','television','car']);
const AROUND=Object.freeze({
 'rail-yard':['train','train','dog'],'night-train':['train','dog'],'docks':['rigging','rigging','dog','car'],'smugglers-cove':['rigging'],'coast-road':['car','car','dog'],
 'mountain-pass':['dog','car'],'desert-town':['dog'],'mountain-fort':['dog'],'sahel-mine':['dog'],'barracks':['dog','car'],'radio-station':['dog','car'],'villa':['dog','car','television'],
 'hotel':['television','television','car'],'lab':['car','train'],'bank':['car'],'mall':['car','dog']
});
const placeOf=scenario=>String(scenario??'').replace(/(-expanded)?-v\d+$/,'');
// With a dog on the premises, a dog is never just a dog.
export const soundsAround=(scenario,dogs=false)=>{const place=placeOf(scenario),list=Object.hasOwn(AROUND,place)?AROUND[place]:town;return dogs?list.filter(k=>k!=='dog'):[...list];};
// What is heard in this stretch of the night, and when. Same night, same sounds.
export function distantAt(now,scenario,dogs=false){
 const n=Math.floor(now/EVERY),list=soundsAround(scenario,dogs),salt=[...placeOf(scenario)].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7);
 if(!list.length||mix(n,salt,1)>=CHANCE)return null;
 return {n,at:n*EVERY+8+mix(n,salt,2)*(EVERY-20),kind:list[Math.floor(mix(n,salt,3)*list.length)],variant:Math.floor(mix(n,salt,4)*5),side:mix(n,salt,5)*1.6-.8};
}
const LENGTH=Object.freeze({dog:1.9,train:5.2,television:2.6,car:3.6,rigging:1.8});
export const DISTANT_KINDS=Object.freeze(Object.keys(LENGTH));
// Everything comes through air and walls, so the top end is gone.
export function distantSamples(rate,kind,variant=0){
 if(!Object.hasOwn(LENGTH,kind))throw new Error('sonido lejano desconocido: '+kind);
 const n=Math.ceil(rate*LENGTH[kind]),out=new Float32Array(n),rnd=noiseOf(variant*7919+kind.length*104729+11),pole=hz=>1-Math.exp(-2*Math.PI*hz/rate);
 const burst=(from,len,f)=>{const a=Math.floor(from*rate),m=Math.min(n-a,Math.floor(len*rate));for(let i=0;i<m;i++)out[a+i]+=f(i/rate,i/m);};
 if(kind==='dog'){
  let at=.05;for(let k=0,times=2+variant%3;k<times&&at<1.5;k++){
   const top=430+variant*35-k*18,len=.13+.03*Math.abs(rnd());let ph=0,low=0;
   burst(at,len,(t,u)=>{ph+=2*Math.PI*top*(1+.35*Math.sin(Math.PI*Math.min(1,u*1.6))-.45*u)/rate;low+=.3*(rnd()-low);return (Math.sin(ph)*.5+Math.sin(ph*2)*.34+Math.sin(ph*3)*.2+low*.9)*Math.sin(Math.PI*Math.min(1,u*1.04))**.6;});
   at+=len+.16+.3*Math.abs(rnd())*(k%2?1.6:.5);
  }
 }else if(kind==='train'){
  // Wheels over the joints, two and two, coming and going over a soft rush.
  const swell=t=>Math.sin(Math.PI*t/LENGTH.train)**1.6,gap=.62-.03*variant;let low=0;
  burst(0,LENGTH.train,t=>{low+=pole(210)*(rnd()-low);return low*1.1*swell(t);});
  for(let t0=.2;t0<LENGTH.train-.5;t0+=gap)for(const d of [0,.13]){let b=0;burst(t0+d,.11,t=>{b+=pole(520)*(rnd()-b);return (b*3.2+Math.sin(2*Math.PI*84*t)*.5)*Math.exp(-t*42)*swell(t0+d);});}
 }else if(kind==='television'){
  // An audience clapping on the other side of a wall.
  const swell=t=>Math.min(1,t/.35)*Math.max(0,1-t/LENGTH.television)**1.3;
  for(let k=0;k<210;k++){const at=Math.abs(rnd())*(LENGTH.television-.06),amp=(.3+.7*Math.abs(rnd()))*swell(at);burst(at,.03,t=>rnd()*amp*Math.exp(-t*170));}
 }else if(kind==='car'){
  let low=0,lower=0;burst(0,LENGTH.car,(t,u)=>{const v=rnd(),near=Math.exp(-(((u-.45)/.2)**2));low+=pole(260+520*near)*(v-low);lower+=pole(70)*(low-lower);return (low-lower)*2*near;});
 }else{
  // Loose rigging against a mast: short, dry, never in time.
  let at=.05;for(let k=0;k<3+variant%3&&at<1.4;k++){const f=1250+190*((k+variant)%3);burst(at,.1,t=>(Math.sin(2*Math.PI*f*t)*.5+Math.sin(2*Math.PI*f*2.76*t)*.3+rnd()*.3)*Math.exp(-t*55));at+=.16+.34*Math.abs(rnd());}
 }
 const k=pole({dog:1300,train:900,television:850,car:1000,rigging:2600}[kind]),echo=Math.floor(rate*.17);let a=0,b=0,top=0;
 for(let i=0;i<n;i++){a+=k*(out[i]-a);b+=k*(a-b);out[i]=b;}
 for(let i=n-1;i>=echo;i--)out[i]+=out[i-echo]*.22;
 for(const v of out)top=Math.max(top,Math.abs(v));
 for(let i=0;i<n;i++)out[i]=out[i]/(top||1)*.9*Math.min(1,i/(rate*.01),(n-1-i)/(rate*.08));
 return out;
}
export function makeDistantAudio(output=context=>context.destination){
 let heard=null;
 return {
  reset(){heard=null;},
  update(context,{now=0,scenario='',dogs=false,calm=true,enabled=true,volume=1}={}){
   const next=distantAt(now,scenario,dogs);if(!next||now<next.at||heard===next.n)return null;
   // Missed for whatever reason, it is gone: nothing is kept for later.
   heard=next.n;if(!enabled||!calm||now-next.at>1||!context||context.state!=='running')return null;
   const samples=distantSamples(context.sampleRate,next.kind,next.variant),buffer=context.createBuffer(1,samples.length,context.sampleRate),source=context.createBufferSource(),gain=context.createGain(),pan=context.createStereoPanner?.();
   buffer.copyToChannel(samples,0);source.buffer=buffer;gain.gain.value=LOUD*volume;source.connect(gain);if(pan){pan.pan.value=next.side;gain.connect(pan);pan.connect(output(context));}else gain.connect(output(context));
   source.onended=()=>{source.disconnect();gain.disconnect();pan?.disconnect();};source.start();return next.kind;
  }
 };
}
