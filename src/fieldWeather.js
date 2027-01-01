// The sky of the night, seen and heard on the map: rain that splashes where
// there is no roof, puddles, lightning, snow that keeps footprints, fog.
// Presentation only: what weather does to noise and roads is in weather.js.
const mix=(...v)=>{let n=2166136261;for(const x of v)n=Math.imul(n^x,16777619);n=Math.imul(n^(n>>>15),0x5bd1e995);return ((n^(n>>>13))>>>0)/4294967296;};
// What has no roof over it. Everything else is under cover.
const ALL=Object.freeze({all:true}),open=Object.freeze({
 'coast-road-v1':ALL,'smugglers-cove-v1':ALL,'mountain-pass-v1':{all:true,roof:[[21,6,5,4]]},
 'rail-yard-v1':{all:true,roof:[[11,6,6,4]]},
 'desert-town-v1':{kind:'sand'},'mountain-fort-v1':{kind:'sand'},'sahel-mine-v1':{kind:'sand'},
 'villa-v1':{yard:[[1,1,6,9]]},'docks-v1':{yard:[[1,1,5,11]]},'barracks-v1':{yard:[[1,6,20,3]]},
 'warehouse-expanded-v1':{yard:[[20,1,5,15],[1,13,24,3]]},'biker-den-v1':{yard:[[1,1,6,8]]},'biker-club-v1':{yard:[[1,1,5,4]]}
});
const inside=(list,x,y)=>!!list?.some(([a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h);
export function skyTiles(sim,kindAt=()=>null){
 const rule=Object.hasOwn(open,sim.scenario??'')?open[sim.scenario]:null,out=[];if(!rule)return out;
 for(let y=0;y<sim.h;y++)for(let x=0;x<sim.w;x++)if(sim.cell(x,y)!=='#'&&!sim.doorAt?.(x,y)&&!inside(rule.roof,x,y)&&(rule.all||rule.kind&&kindAt(x,y)===rule.kind||inside(rule.yard,x,y)))out.push([x,y]);
 return out;
}
export const WEATHER_ON_MAP=Object.freeze(['rain','storm','snow','fog']);
// What stays on the ground all night.
export function paintGround(g,tiles,kind,S){
 if(kind==='rain'||kind==='storm'){
  for(const [x,y] of tiles)g.fillStyle(0x0a141c,.2).fillRect(x*S,y*S,S,S);
  for(const [x,y] of tiles){
   if(mix(x,y,3)>.34)continue;
   const cx=(x+.3+.4*mix(x,y,4))*S,cy=(y+.3+.4*mix(x,y,5))*S,w=S*(.36+.4*mix(x,y,6)),h=w*(.38+.16*mix(x,y,7));
   g.fillStyle(0x0c1a24,.5).fillEllipse(cx,cy,w,h);g.fillStyle(0x5f8296,.2).fillEllipse(cx-w*.05,cy-h*.08,w*.8,h*.66);
   g.fillStyle(0xcfe6f2,.22).fillEllipse(cx-w*.17,cy-h*.2,w*.3,h*.16);
  }
 }
}
// Soft ground: smooth noise over the open tiles, thinner round whatever stands
// there and gone at the edges. One value per cell of a small picture.
export const SOFT=10;
const ease=u=>u*u*(3-2*u);
function wave(x,y,salt){const a=Math.floor(x),b=Math.floor(y),u=ease(x-a),v=ease(y-b);return (mix(a,b,salt)*(1-u)+mix(a+1,b,salt)*u)*(1-v)+(mix(a,b+1,salt)*(1-u)+mix(a+1,b+1,salt)*u)*v;}
export function softField(tiles,w,h,kind,{full=new Set(),salt=40}={}){
 const open=new Set(tiles.map(t=>t.join())),out=new Uint8ClampedArray(w*SOFT*h*SOFT*4),fog=kind==='fog',color=fog?[196,210,217]:[226,236,245];
 // 1 in the middle of the open, falling to nothing where it ends.
 const near=(x,y,set,inside)=>{let d=1;const cx=Math.floor(x),cy=Math.floor(y);for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){if(set.has((cx+u)+','+(cy+v))===inside)continue;const dx=Math.max(cx+u-x,0,x-cx-u-1),dy=Math.max(cy+v-y,0,y-cy-v-1);d=Math.min(d,Math.hypot(dx,dy));}return d;};
 // Bare ground under a tree is round, whatever its square says.
 const bare=(x,y)=>{let d=1;const cx=Math.floor(x),cy=Math.floor(y);for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)if(full.has((cx+u)+','+(cy+v)))d=Math.min(d,Math.max(0,(Math.hypot(cx+u+.5-x,cy+v+.5-y)-.34)*2.6));return d;};
 for(let py=0;py<h*SOFT;py++)for(let px=0;px<w*SOFT;px++){
  const x=(px+.5)/SOFT,y=(py+.5)/SOFT;if(!open.has(Math.floor(x)+','+Math.floor(y)))continue;
  const big=wave(x*.45,y*.45,salt),mid=wave(x*1.3,y*1.3,salt+1),fine=wave(x*4.1,y*4.1,salt+2),edge=Math.min(1,near(x,y,open,true)*(fog?1.2:5)+(fog?0:.25));let a;
  if(fog)a=Math.max(0,big*.75+mid*.35-.38)*.72*edge;
  else{const clear=bare(x,y);a=(.4+.34*big+.14*mid+.14*fine-.1)*edge*(.3+.7*clear);}
  const k=(py*w*SOFT+px)*4;out[k]=color[0];out[k+1]=color[1];out[k+2]=color[2];out[k+3]=a*255;
 }
 return {data:out,width:w*SOFT,height:h*SOFT};
}
// Lightning: one or two beats, and the thunder that comes after them.
export const STORM_EVERY=11;
export function lightningAt(now){
 const n=Math.floor(now/STORM_EVERY),at=2+mix(n,21)*6,age=now-n*STORM_EVERY-at,second=.16+mix(n,22)*.2;
 const beat=t=>t<0||t>.28?0:(1-t/.28)**2;
 return {n,age,power:Math.min(1,beat(age)+.7*beat(age-second)),thunder:at+.7+mix(n,23)*1.5,near:mix(n,24)};
}
// Everything that moves, over the people. Same picture for the same instant.
export function drawWeather(g,tiles,kind,S,now,{reduced=false}={}){
 if(!tiles.length)return;const t=reduced?0:now;
 if(kind==='rain'||kind==='storm'){
  const heavy=kind==='storm',per=heavy?3:2,fall=heavy?.34:.42,slant=heavy?15:7;
  tiles.forEach(([x,y],k)=>{for(let i=0;i<per;i++){
   const period=fall+.35+mix(x,y,i,1)*.5,phase=t/period+mix(x,y,i,2),turn=Math.floor(phase),u=(phase-turn)*period,px=(x+mix(x,y,i,turn))*S,py=(y+mix(x,y,i,turn,1))*S;
   if(u<fall){const left=1-u/fall,len=heavy?15:11,ox=-slant*left*2.2,oy=-left*54;g.lineStyle(1,0xb9d4e4,heavy?.4:.32);g.lineBetween(px+ox,py+oy,px+ox-slant*len/54,py+oy-len);}
   else{const v=(u-fall)/(period-fall);if(v<.55){g.lineStyle(1,0xcfe3ee,.38*(1-v/.55));g.strokeEllipse(px,py,2+v*13,1+v*6.5);}}
  }});
 }else if(kind==='snow'){
  tiles.forEach(([x,y])=>{for(let i=0;i<2;i++){
   const period=3.4+mix(x,y,i,1)*2.4,phase=t/period+mix(x,y,i,2),turn=Math.floor(phase),u=phase-turn,px=(x+mix(x,y,i,turn))*S+Math.sin(t*.9+i*3+x)*7,py=(y+mix(x,y,i,turn,1))*S-(1-u)*46;
   g.fillStyle(0xf6fafd,.75*Math.min(1,u*5,(1-u)*5));g.fillCircle(px,py,1+mix(x,y,i,5)*1.1);
  }});
 }
}
// Footprints in the snow: one per step, left and right, fading as it fills them.
export const PRINT_SECONDS=150,PRINT_MOST=420;
export function makePrints(){
 let last=new WeakMap(),prints=[];
 return {
  reset(){last=new WeakMap();prints=[];},
  walk(people,isSnow,now){
   for(const p of people){
    if(!(p.hp>0)||p.outside||p.hidden!=null)continue;const old=last.get(p);if(!old){last.set(p,{x:p.x,y:p.y,foot:1});continue;}
    const dx=p.x-old.x,dy=p.y-old.y,d=Math.hypot(dx,dy);if(d<.3)continue;const foot=-old.foot;last.set(p,{x:p.x,y:p.y,foot});
    if(d>1.6||!isSnow(Math.floor(p.x),Math.floor(p.y)))continue;
    prints.push({x:p.x-dy/d*.085*foot,y:p.y+.2+dx/d*.085*foot,angle:Math.atan2(dy,dx),at:now,paw:!!p.dog});
   }
   if(prints.length>PRINT_MOST)prints=prints.slice(-PRINT_MOST);
   return prints;
  },
  draw(g,S,now){
   for(const p of prints){const f=1-(now-p.at)/PRINT_SECONDS;if(f<=0)continue;const c=Math.cos(p.angle)*3.1,s=Math.sin(p.angle)*3.1,x=p.x*S,y=p.y*S;g.lineStyle(p.paw?2.4:3.6,0x53697a,.5*Math.min(1,f*2));g.lineBetween(x-c,y-s,x+c*(p.paw?-.2:1),y+s*(p.paw?-.2:1));}
  },
  count:()=>prints.length
 };
}
// Rain on the roof or on your head, and thunder. Broad noise, never a tone.
export function rainSamples(rate,seconds=4){
 const n=Math.ceil(rate*seconds),out=new Float32Array(n);let low=0,seed=7;
 const rnd=()=>{seed=Math.imul(seed^(seed>>>15),0x2c1b3c6d)+0x9e3779b9|0;return ((seed^(seed>>>12))>>>0)/2147483648-1;};
 for(let i=0;i<n;i++){const v=rnd();low+=.22*(v-low);out[i]=low*.5;}
 for(let k=0;k<seconds*70;k++){const at=Math.floor(Math.abs(rnd())*(n-400)),amp=.1+.25*Math.abs(rnd());for(let i=0;i<260;i++)out[at+i]+=rnd()*amp*Math.exp(-i/46);}
 // The ends meet, so the loop has no seam.
 const join=Math.floor(rate*.25);for(let i=0;i<join;i++){const u=i/join;out[i]=out[i]*u+out[n-join+i]*(1-u);}
 let top=0;for(const v of out)top=Math.max(top,Math.abs(v));return out.slice(0,n-join).map(v=>v/Math.max(1,top)*.9);
}
export function thunderSamples(rate,near=.5,seed0=3){
 const n=Math.ceil(rate*(2.6+near)),out=new Float32Array(n);let low=0,lower=0,seed=seed0*7919+1;
 const rnd=()=>{seed=Math.imul(seed^(seed>>>15),0x2c1b3c6d)+0x9e3779b9|0;return ((seed^(seed>>>12))>>>0)/2147483648-1;};
 for(let i=0;i<n;i++){const t=i/rate,v=rnd(),roll=.55+.45*Math.sin(t*5.1+seed0)*Math.sin(t*2.3);low+=.05*(v-low);lower+=.02*(low-lower);out[i]=Math.max(-1,Math.min(1,(lower*9+low*2.6*near*Math.exp(-t*3.4))*roll*Math.min(1,t*14)*Math.exp(-t*1.25)*Math.min(1,(n-i)/(rate*.3))));}
 return out;
}
export function makeWeatherAudio(){
 let owner=null,rain=null,gain=null,tone=null,heard=-1;
 const stop=()=>{try{rain?.stop();}catch{}rain?.disconnect();tone?.disconnect();gain?.disconnect();rain=gain=tone=null;};
 return {
  stop,
  update(context,kind,{enabled=true,covered=true,now=0,volume=1}={}){
   if(!context||context.state!=='running')return 'silent';
   if(owner!==context){stop();owner=context;}
   const wet=enabled&&(kind==='rain'||kind==='storm');
   if(!wet){if(gain){gain.gain.setTargetAtTime(0,context.currentTime,.2);if(gain.gain.value<.0005)stop();}return 'dry';}
   if(!rain){
    const samples=rainSamples(context.sampleRate),buffer=context.createBuffer(1,samples.length,context.sampleRate);buffer.copyToChannel(samples,0);
    rain=context.createBufferSource();tone=context.createBiquadFilter();gain=context.createGain();rain.buffer=buffer;rain.loop=true;tone.type='lowpass';gain.gain.value=0;rain.connect(tone);tone.connect(gain);gain.connect(context.destination);rain.start();
   }
   const storm=kind==='storm';
   tone.frequency.setTargetAtTime(covered?700:5200,context.currentTime,.4);gain.gain.setTargetAtTime((covered?.05:.075)*(storm?1.5:1)*volume,context.currentTime,.5);
   if(storm){const bolt=lightningAt(now),due=bolt.n*STORM_EVERY+bolt.thunder;if(now>=due&&heard!==bolt.n){const late=now-due>1;heard=bolt.n;if(!late){const s=thunderSamples(context.sampleRate,bolt.near,bolt.n%97),b=context.createBuffer(1,s.length,context.sampleRate),src=context.createBufferSource(),g=context.createGain();b.copyToChannel(s,0);src.buffer=b;g.gain.value=(.2+.25*bolt.near)*volume;src.connect(g);g.connect(context.destination);src.start();src.onended=()=>{src.disconnect();g.disconnect();};}}}
   return 'raining';
  }
 };
}
