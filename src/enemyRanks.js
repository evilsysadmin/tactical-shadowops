import {legPace} from './limbWounds.js';
// How good one individual is, apart from what kind of rival it is. Game
// balance only. Encounter seed 0 is an unseeded fixture: everyone is average.
export const RANKS=Object.freeze([
 {id:'rookie',name:'Novato',plural:'Novatos',shift:-9},
 {id:'veteran',name:'Veterano',plural:'Veteranos',shift:2},
 {id:'elite',name:'Élite',plural:'Élite',shift:12}
].map(Object.freeze));
// Percent of rookies and veterans by profile level; the rest are elite.
const ODDS=Object.freeze({1:[60,36],2:[35,52],3:[15,60],4:[0,45]});
export const RANK_SPREAD=4;
export const rankById=id=>RANKS.find(r=>r.id===id)??null;
export function rollRank(profile,draw){
 const [rookie,veteran]=ODDS[profile?.level]??ODDS[1],roll=draw(0)%100;
 const rank=RANKS[roll<rookie?0:roll<rookie+veteran?1:2],base=profile?.attributes??{};
 // Two people of one rank are never quite the same: a few points either way.
 const stat=(value,salt)=>Math.max(5,Math.min(95,(Number.isFinite(value)?value:50)+rank.shift+draw(salt)%(RANK_SPREAD*2+1)-RANK_SPREAD));
 return {rank:rank.id,ability:{marksmanship:stat(base.marksmanship,1),reflexes:stat(base.intelligence,2),mobility:stat(50,3),nerve:stat(base.resistance,4)}};
}
const score=(guard,key)=>{const n=guard?.ability?.[key];return Number.isFinite(n)?Math.max(0,Math.min(100,n)):50;};
// Sharper eyes fill the detection meter sooner; fit legs cover more ground.
export const reflexFactor=guard=>1+(score(guard,'reflexes')-50)/100;
export const paceFactor=guard=>(1+(score(guard,'mobility')-50)/125)*legPace(guard);
// Composed people look for cover before they are badly hurt.
export const coverShift=guard=>Math.round((score(guard,'nerve')-50)/2);
export const extraNerve=guard=>guard?.rank==='elite'?1:0;
export function rankFacts(guards){
 return RANKS.map(r=>({r,n:(guards??[]).filter(g=>g?.rank===r.id).length})).filter(x=>x.n).map(({r,n})=>r.plural+': '+n);
}
// Who the squad is looking at: kind and, in a seeded encounter, how good.
export const rivalLabel=guard=>[guard?.profile?.name,rankById(guard?.rank)?.name].filter(Boolean).join(' · ');
// Having a gun is not knowing how to use it. People nobody ever taught shoot at
// the shape once it is further than across a table; the best of them learned.
export const WILD_AIM=Object.freeze({from:2,hit:18});
const UNTAUGHT=new Set(['thug','gang-soldier','biker','militia','zealot']);
export function wildAim(guard,distance){return UNTAUGHT.has(guard?.profile?.id)&&guard.rank!=='elite'&&distance>WILD_AIM.from?WILD_AIM.hit:0;}
