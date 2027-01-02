// What the squad is told when the turn comes back: the last thing or two that
// happened while the others moved, rather than whose turn it is.
const TURN_LINE=/^(Fase enemiga\.|Turno de .+\.$|Turno \d+: )/;
export const NEWS_LENGTH=96;
export function newsLine(events,from=0){
 const said=[...new Set((events??[]).slice(Math.min(from,events?.length??0)).map(e=>e?.msg).filter(m=>m&&!TURN_LINE.test(m)).reverse())];
 if(!said.length)return '';
 const pair=said[1]?said[1]+' '+said[0]:said[0];return pair.length<=NEWS_LENGTH?pair:said[0];
}
