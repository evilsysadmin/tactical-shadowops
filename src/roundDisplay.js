import {ammoQuality} from './ammunitionCatalog.js';
import {topRoundQuality,tracksRounds} from './ammoJam.js';
// What the field shows of a magazine: the round that fires next, and the
// order of the rest. Weapons without a record (older saves, pickups) show nothing.
// Short enough for a squad card.
const ABBR={surplus:'EXC',standard:'SERV',hollow:'EXP',subsonic:'SUB',piercing:'PERF',premium:'PREM'};
export function nextRound(slot){
 const q=topRoundQuality(slot),profile=ammoQuality(q);
 return profile?{quality:q,short:profile.short,abbr:ABBR[q]??profile.short,note:profile.note}:null;
}
export function magazineOrder(slot,max=10){
 if(!tracksRounds(slot))return '';
 const names=slot.magazineRounds.slice(0,max).map(q=>ammoQuality(q)?.short??'Excedente');
 return names.join(' › ')+(slot.magazineRounds.length>max?' …':'');
}
