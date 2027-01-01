import {skyTiles} from './fieldWeather.js';
import {onBreak} from './guardBreaks.js';
// Out under the sky the night cuts both ways. Fog shortens every pair of eyes,
// the guards' and the crew's. Snow tells where you walked for a few turns, and
// a patrol that comes across it goes to see whose feet those are.
export const FOG_EYES=.72,TRACKS=Object.freeze({rounds:5,near:1.7,ahead:5,rest:4,most:80});
// Which floor has no roof, worked out once per mission.
export function makeOpenAir(simOf,kindAt){
 let key=null,tiles=new Set();
 return p=>{
  const sim=simOf();if(!sim||!p)return false;const now=sim.level??sim.scenario??null;
  if(key!==now){key=now;tiles=new Set(skyTiles(sim,(x,y)=>kindAt(x,y,now)).map(([x,y])=>x+','+y));}
  return tiles.has(Math.floor(p.x)+','+Math.floor(p.y));
 };
}
export const fogEyes=(state,open,a,b)=>state.sky==='fog'&&(open(a)||open(b))?FOG_EYES:1;
// Everybody of the crew on their feet leaves one mark per tile.
export function tread(state,open){
 if(state.sky!=='snow'||!state.turn)return;
 state.agents.forEach((a,i)=>{
  if(a.hp<=0||a.downed||a.hidden!=null||!open(a))return;
  const x=Math.floor(a.x)+.5,y=Math.floor(a.y)+.5,list=state.tracks??=[],last=list.findLast(t=>t.by===i);
  if(last&&last.x===x&&last.y===y){last.round=state.turn.round;return;}
  list.push({x,y,by:i,round:state.turn.round});if(list.length>TRACKS.most)list.splice(0,list.length-TRACKS.most);
 });
}
// At the end of a round: one patrol at most picks up a trail.
export function followTracks(state,{sight,path}){
 const round=state.turn?.round??0;if(!state.tracks?.length)return null;
 state.tracks=state.tracks.filter(t=>round-t.round<=TRACKS.rounds);if(!state.tracks.length){delete state.tracks;return null;}
 for(const g of state.guards){
  if(g.hp<=0||g.outside||g.surrendered||g.dozing||onBreak(g)||g.mode!=='patrol'||round<(g.tracked??-9)+TRACKS.rest)continue;
  const at=state.tracks.filter(t=>t.round<round&&Math.hypot(t.x-g.x,t.y-g.y)<=TRACKS.near&&sight(g,t)).sort((a,b)=>b.round-a.round)[0];if(!at)continue;
  const trail=state.tracks.filter(t=>t.by===at.by),to=trail[Math.min(trail.length-1,trail.indexOf(at)+TRACKS.ahead)],route=path(g,to);if(!route?.length)continue;
  g.tracked=round;g.mode='investigate';g.searchTime=4;g.lastSeen={x:to.x,y:to.y};g.route=route;g.checked=null;return g;
 }
 return null;
}
