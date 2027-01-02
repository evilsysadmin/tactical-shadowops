// The first job, told by the two who do it. One thing at a time, only when it
// matters, and it goes quiet as soon as the player has done it. New games
// only, and only until the crew has been out a few times.
export const GUIDE_KEY='tactical-shadowops.first-night.v1',UNTIL=3;
export function readGuide(storage){
 let raw=null;try{raw=JSON.parse(storage?.getItem(GUIDE_KEY)??'null');}catch{}
 return {on:raw?.on===true,done:Array.isArray(raw?.done)?raw.done.filter(k=>typeof k==='string').slice(0,60):[]};
}
export function writeGuide(storage,guide){try{storage.setItem(GUIDE_KEY,JSON.stringify({on:guide.on===true,done:[...new Set(guide.done)]}));return true;}catch{return false;}}
const up=a=>a?.hp>0&&!a.downed,mine=s=>s.mode==='turns'&&s.turn?.stage==='player';
const near=(sim,fn)=>sim.state.agents.findIndex((a,i)=>up(a)&&fn(i,a));
// `who` is the one who speaks; -1 means there is nothing to say now.
// `done` looks at what has happened since the lesson could first be given.
export const LESSONS=Object.freeze([
 {key:'seen',who:({s,sees})=>s.guards.some(g=>g.hp>0&&g.mode==='combat'&&sees(g))?near0(s):-1,done:({s})=>s.playerShots>0,text:'¡Nos ha visto! Pincha sobre él para disparar. De cerca se acierta; de lejos se gastan balas.'},
 {key:'jam',who:({s})=>s.agents.findIndex(a=>up(a)&&a.loadout?.slots?.[a.loadout.activeSlot]?.jammed===true),done:()=>false,text:'Se ha encasquillado. R para despejarla.'},
 {key:'behind',who:({sim})=>near(sim,i=>sim.previewTakedown(i)?.ok),done:({s})=>s.agents.some(a=>a.record?.takedowns>0),text:'No sabe que estoy aquí. Con T cae sin ruido… casi siempre.'},
 {key:'body',who:({sim,calm})=>calm?near(sim,i=>sim.previewSearch(i)?.ok):-1,done:({s})=>s.guards.some(g=>g.hp===0&&(g.searched||g.stashed)),text:'Clic derecho en el cuerpo: se le registra y se le quita de en medio. Si lo encuentran, avisan.'},
 {key:'door',who:({sim,calm})=>calm?near(sim,i=>{const h=sim.previewHack(i);return h?.ok&&(h.kind==='lock'||h.kind==='terminal');}):-1,done:({s})=>s.agents.some(a=>a.record?.hacks>0),text:'Esto va con corriente. Con F lo abro.'},
 {key:'got',who:({s})=>s.carrier??-1,done:()=>false,seconds:7,text:'Lo tengo, pero esto no acaba aquí: hay que salir los dos.'},
 {key:'guard',who:({s,sees,calm})=>calm&&s.guards.some(g=>g.hp>0&&sees(g))&&s.agents.some(a=>up(a)&&!a.crouch)?1:-1,done:({s})=>s.agents.some(a=>a.crouch),text:'Ahí hay uno. Con C vamos agachados y tarda más en vernos. Por detrás, mejor.'},
 {key:'move',who:({s})=>mine(s)?0:-1,done:({s,start})=>s.agents.some((a,i)=>a.route?.length||Math.hypot(a.x-start[i].x,a.y-start[i].y)>.4),text:'Pincha donde quieras que vaya. Hasta lo verde me sobran puntos para algo más; hasta lo dorado llego justa.'},
 {key:'swap',who:({s})=>mine(s)&&s.selected===0&&up(s.agents[1])?1:-1,done:({s})=>s.selected!==0,text:'Ahora yo: tecla 2, o mi retrato.'},
 {key:'end',who:({s})=>mine(s)&&s.agents.every(a=>!up(a)||a.ap<=2)?0:-1,done:({s,round})=>(s.turn?.round??0)>round,text:'Sin puntos no hay más que hacer. Espacio, y les toca a ellos.'}
].map(Object.freeze));
function near0(s){return s.agents.findIndex(up);}
export const startNight=()=>({start:null,round:null,now:null,since:0});
// Called every frame. Gives the line to keep on show, or null; keys that have
// been learnt are added to `guide.done` and reported through `learnt`.
export function nightLine(night,guide,sim,time,{sees=()=>false,learnt=()=>{}}={}){
 const s=sim.state;if(!guide.on||s.phase!=='active'||s.mode!=='turns'||s.agents.length!==2)return null;
 night.start??=s.agents.map(a=>({x:a.x,y:a.y}));night.round??=s.turn?.round??0;
 const ctx={sim,s,sees,start:night.start,round:night.round,calm:!s.lockdown&&s.guards.every(g=>g.hp<=0||g.mode!=='combat'&&g.mode!=='suspect')};
 const learn=key=>{if(!guide.done.includes(key)){guide.done.push(key);learnt(key);}if(night.now===key)night.now=null;};
 for(const l of LESSONS)if(!guide.done.includes(l.key)&&l.done(ctx))learn(l.key);
 // Nothing is explained while the others are having their turn.
 if(!mine(s)||s.agents.some(a=>a.route?.length)){return null;}
 const live=LESSONS.find(l=>!guide.done.includes(l.key)&&l.who(ctx)>=0);
 // What was on show has passed: whoever unjams a gun has understood.
 if(night.now&&night.now!==live?.key&&night.now==='jam')learn('jam');
 if(!live){night.now=null;return null;}
 if(night.now!==live.key){night.now=live.key;night.since=time;}
 if(live.seconds&&time-night.since>live.seconds){learn(live.key);return null;}
 return {key:live.key,agent:s.agents[live.who(ctx)],text:live.text};
}
// Between jobs: one line at the table, one over the plan.
export function roomLine(guide,place,wallet,{rounds=null,hurt=false,heat=0}={}){
 if(!guide.on||!wallet||wallet.settled>=UNTIL||wallet.issued>wallet.settled)return null;
 const rows=place==='briefing'?[
  {key:'plan',name:'Vega',text:'Las etiquetas del plano son por dónde entramos. La salida no se mueve. Y mira qué pide el cliente para pagar.'}
 ]:wallet.settled===0?[{key:'table',name:'Echo',text:'Los encargos están en la mesa de operaciones. Para empezar, uno de aquí y pequeño.'}]:[
  ...(rounds!==null&&rounds<12?[{key:'rounds',name:'Echo',text:'Vamos cortos de balas y no salen solas. En el mercado negro hay.'}]:[]),
  ...(hurt?[{key:'hurt',name:'Vega',text:'Con una herida se sale peor. En la enfermería se paga o se descansa.'}]:[]),
  ...(heat>=3?[{key:'heat',name:'Echo',text:'Hablan de nosotros en la radio de la policía. Un trabajo limpio, o unos días quietos, y se olvidan.'}]:[])
 ];
 return rows.find(r=>!guide.done.includes(r.key))??null;
}
// Where the words go: beside, under or over the speaker, wherever they cover
// neither of the two nor leave the screen. All in one unit; corners and sizes.
export function wordSpot(at,size,others,view,tile){
 const fit=([x,y])=>[Math.max(view.x,Math.min(view.x+view.w-size.w,x)),Math.max(view.y,Math.min(view.y+view.h-size.h,y))];
 const spots=[[at.x+tile*.6,at.y-size.h/2],[at.x-tile*.6-size.w,at.y-size.h/2],[at.x-size.w/2,at.y+tile*.95],[at.x-size.w/2,at.y-tile*.95-size.h],[at.x-size.w/2,at.y+tile*1.9]].map(fit);
 const clash=([x,y])=>[at,...others].filter(o=>x<o.x+tile*.4&&x+size.w>o.x-tile*.4&&y<o.y+tile*.7&&y+size.h>o.y-tile*.7).length;
 return [...spots].sort((a,b)=>clash(a)-clash(b))[0];
}
