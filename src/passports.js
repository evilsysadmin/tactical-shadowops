// Somebody else's name for the two of them. It hides who they are, not what
// they carry, and it wears out: every stamp is one more person who has seen it.
// Invented people. Fictional game balance.
export const PEOPLE=Object.freeze({
 ferrer:Object.freeze({who:'Ferrer y Soler',cover:'Técnicos de ascensores'}),
 pardo:Object.freeze({who:'Hermanos Pardo',cover:'Venta de colchones'}),
 lind:Object.freeze({who:'Lind y Roth',cover:'Fotografía de bodas'}),
 costa:Object.freeze({who:'Costa y Vidal',cover:'Veterinarios rurales'}),
 nunes:Object.freeze({who:'Silva y Nunes',cover:'Representantes de vino'}),
 horak:Object.freeze({who:'Novak y Horak',cover:'Feria de antigüedades'}),
 rey:Object.freeze({who:'Méndez y Rey',cover:'Árbitros de balonmano'}),
 keller:Object.freeze({who:'Keller y Braun',cover:'Afinadores de pianos'})
});
export const MAX_PAPERS=4,BURNT=10;
const KINDS=Object.keys(PEOPLE),whole=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
export function normalizePapers(raw){
 const items=[],ids=new Set(),kinds=new Set();
 for(const i of Array.isArray(raw?.items)?raw.items:[]){
  if(items.length===MAX_PAPERS||!KINDS.includes(i?.kind)||kinds.has(i.kind)||!whole(i.id,1,1e9)||ids.has(i.id)||!whole(i.burn,0,BURNT-1))continue;
  ids.add(i.id);kinds.add(i.kind);items.push({id:i.id,kind:i.kind,burn:i.burn});
 }
 return {next:Math.max(whole(raw?.next,1,1e9)?raw.next:1,...items.map(i=>i.id+1)),items,worn:ids.has(raw?.worn)?raw.worn:null};
}
export const paperBurn=n=>n<1?'Sin estrenar':n<4?'Algún sello':n<7?'Muy vista':'Quemándose';
export const paperPrice=burn=>150-burn*18;
export function addPapers(raw,kind,burn){
 const papers=normalizePapers(raw);
 if(!KINDS.includes(kind)||papers.items.some(i=>i.kind===kind)||papers.items.length>=MAX_PAPERS||!whole(burn,0,BURNT-1))return null;
 return {...papers,next:papers.next+1,items:[...papers.items,{id:papers.next,kind,burn}]};
}
// null is their own name, which is always there.
export function wearPapers(raw,id){const papers=normalizePapers(raw);return id===null||papers.items.some(i=>i.id===id)?{...papers,worn:id}:null;}
export const papersWorn=record=>{const papers=normalizePapers(record?.papers);return papers.items.find(i=>i.id===papers.worn)??null;};
// How much of what the crew did there still sticks to them, and how the
// uniform looks at the photograph. Past the middle it is worse than nothing.
export const heatUnder=(cover,heat)=>cover?Math.round(heat*cover.burn/BURNT):heat;
export const coverFactor=cover=>cover?.7+cover.burn*.07:1;
export const coverTalk=cover=>cover?12-cover.burn*4:0;
export const BURN=Object.freeze({crossed:1,stopped:2,refused:3,caught:BURNT});
// What a crossing leaves on whoever they were. Burnt papers go in the fire.
export function usePapers(raw,burn){
 const papers=normalizePapers(raw);if(papers.worn===null||!(burn>0))return papers;
 const items=papers.items.map(i=>i.id===papers.worn?{...i,burn:i.burn+burn}:i).filter(i=>i.burn<BURNT);
 return {...papers,items,worn:items.some(i=>i.id===papers.worn)?papers.worn:null};
}
export const crossingBurn=(stop,refused=false)=>BURN.crossed+(stop?BURN.stopped:0)+(refused?BURN.refused:0);
// A loud night under that name follows the name.
export const nightBurn=gain=>Math.max(0,Math.round((gain??0)/20));
