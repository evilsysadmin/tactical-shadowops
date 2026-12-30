import {assetUrl} from './assetUrl.js';
import {scenesOff} from './vanScenes.js';
import './vanScene.css';
const HOLD=3400,LEAVE=2500;let current=null;
// A van door: a dull body thump, the latch right after it.
function door(context,out,at){
 const thump=context.createOscillator(),body=context.createGain(),length=Math.ceil(context.sampleRate*.12),noise=context.createBuffer(1,length,context.sampleRate),data=noise.getChannelData(0);
 for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*Math.exp(-i/length*9);
 const latch=context.createBufferSource(),soft=context.createBiquadFilter(),level=context.createGain();
 thump.frequency.setValueAtTime(110,at);thump.frequency.exponentialRampToValueAtTime(42,at+.14);body.gain.setValueAtTime(.32,at);body.gain.exponentialRampToValueAtTime(.001,at+.22);
 latch.buffer=noise;soft.type='lowpass';soft.frequency.value=1500;level.gain.value=.28;
 thump.connect(body);body.connect(out);latch.connect(soft);soft.connect(level);level.connect(out);thump.start(at);thump.stop(at+.24);latch.start(at+.012);
}
export function playVanScene(scene,{audio=null,output=null,leaving=false,still=false}={}){
 current?.();
 if(!scene||scenesOff(globalThis.sessionStorage))return Promise.resolve(false);
 return new Promise(done=>{
  const host=document.createElement('div');host.id='van-scene';host.setAttribute('role','status');host.dataset.kind=leaving?'leave':'arrive';host.dataset.still=String(still);
  const picture=document.createElement('img'),rain=document.createElement('i'),copy=document.createElement('div');picture.alt='';picture.src=assetUrl('/art/van/'+scene.art+'-v1.webp');picture.onerror=()=>picture.remove();rain.className='van-rain';rain.hidden=/desert/.test(scene.art);
  if(scene.place||scene.time){const where=document.createElement('p');where.className='van-where';const city=document.createElement('strong'),clock=document.createElement('time');city.textContent=scene.place??'';clock.textContent=scene.time??'';where.append(city,clock);copy.append(where);}
  const line=document.createElement('p');line.className='van-line';if(scene.speaker){const who=document.createElement('b');who.textContent=scene.speaker;line.append(who,'«'+scene.line+'»');}else line.textContent=scene.line;
  copy.append(line);host.append(picture,rain,copy);document.body.append(host);
  let over=false,timer=setTimeout(()=>end(),12000);
  // The clock runs from the moment the picture is on screen: a busy computer
  // still builds the field behind it, and nobody should miss the scene.
  const seen=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{if(over)return;clearTimeout(timer);timer=setTimeout(()=>end(),leaving?LEAVE:HOLD);}));
  Promise.race([Promise.resolve(picture.decode?.()).catch(()=>{}),new Promise(r=>setTimeout(r,2500))]).then(seen);
  const end=()=>{if(over)return;over=true;clearTimeout(timer);removeEventListener('keydown',key,true);current=null;host.dataset.out='true';host.style.pointerEvents='none';setTimeout(()=>host.remove(),still?0:420);done(true);};
  const key=e=>{if(['Shift','Control','Alt','Meta'].includes(e.key))return;e.preventDefault();e.stopImmediatePropagation();end();};
  current=end;host.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();});host.addEventListener('click',e=>{e.stopPropagation();end();});addEventListener('keydown',key,true);
  if(audio&&output&&audio.state==='running'){try{const t=audio.currentTime;door(audio,output,t+(leaving?.12:1.1));door(audio,output,t+(leaving?.42:1.55));}catch{}}
 });
}
