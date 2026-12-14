import {rankFor} from './career.js';
import {PERKS} from './perks.js';

// Rank progression is derived exclusively from committed career XP.
export function promotionPreview(xp){
 const rank=rankFor(xp);
 if(rank.next===null)return null;
 const perk=PERKS.find(p=>p.rank===rank.index+1);
 return {remaining:rank.next-rank.xp,rank:rank.nextName,perk:perk?.name??null,effect:perk?.effect??null};
}
export function promotionPreviewLabel(xp){
 const preview=promotionPreview(xp);
 if(!preview)return 'Rango máximo';
 return preview.remaining+' XP para '+preview.rank+(preview.perk?' · Próximo perk: '+preview.perk:'');
}
