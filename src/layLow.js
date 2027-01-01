// Lying low: a night deliberately spent doing nothing. The crew stays off the
// street, so every city's noise cools like a clean night. It never advances a
// job, a rent month or a campaign stage — waiting is not operating. It costs
// money: food, petrol and people paid to say they saw nobody, more when hotter.
import {normalizeHeat,CLEAN_COOLS,heatLevel,heatWords} from './heat.js';
export const LAY_LOW_COOLS=CLEAN_COOLS;
export const LAY_LOW_STEP=20;
export const layLowPrice=raw=>LAY_LOW_STEP*Math.max(0,...Object.values(normalizeHeat(raw)).map(heatLevel));
export function layLowHeat(raw){
 const next={};
 for(const [city,v] of Object.entries(normalizeHeat(raw))){const left=v-LAY_LOW_COOLS;if(left>0)next[city]=left;}
 return next;
}
export function layLowLine(before,after){
 const hot=Object.entries(normalizeHeat(before)).sort((a,b)=>b[1]-a[1])[0];
 if(!hot)return 'Nada que enfriar. La noche pasa tranquila.';
 const level=heatLevel(normalizeHeat(after)[hot[0]]??0);
 return level>0?'Una noche de perfil bajo. '+hot[0]+' sigue caliente: '+heatWords(level)+'.':'Una noche de perfil bajo. En '+hot[0]+' ya casi nadie pregunta por vosotros.';
}
