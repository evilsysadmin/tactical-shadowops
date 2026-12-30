// What people carry depends on where they live: police surplus, the factory in
// the next town, what an uncle left in a drawer. A region travels as the tail
// of the encounter tag ('street@iberia'), so a saved seed always arms the same.
const region=(street,guard)=>Object.freeze({street:Object.freeze(street),guard:Object.freeze(guard)});
export const REGIONS=Object.freeze({
 iberia:region(['star-s','llama-38','astra-cub'],['star-bm','llama-38','star-s','astra-600']),
 francia:region(['mab-d','fn1910','mab-d'],['mab-d','sw-10']),
 italia:region(['beretta-70','beretta-950','beretta-81'],['beretta-84','beretta-70','sidearm']),
 balcanes:region(['zastava-70','tt33'],['zastava-70','cz82','zastava-70']),
 'cono-sur':region(['taurus-82','bersa-380','ballester'],['bersa-380','taurus-82','ballester'])
});
const CITY=Object.freeze({'Barcelona':'iberia','Madrid':'iberia','Valencia':'iberia','Marbella':'iberia','Perpiñán':'francia','Marsella':'francia','Nápoles':'italia','Belgrado':'balcanes','Buenos Aires':'cono-sur','Asunción':'cono-sur'});
const TAIL=/@([a-z-]+)$/;
export const withRegion=(tier,site)=>{const name=site&&Object.hasOwn(CITY,site.city)?CITY[site.city]:null;return name?tier+'@'+name:tier;};
export const regionOf=tier=>{const name=TAIL.exec(tier??'')?.[1];return name&&Object.hasOwn(REGIONS,name)?name:null;};
// An unknown region stays in the tag, so it is still refused as a bad tag.
export const withoutRegion=tier=>regionOf(tier)?tier.replace(TAIL,''):tier;
// Three in five sidearms are the local ones; the rest came from anywhere.
export const LOCAL_CHANCE=Object.freeze({hits:3,draws:5});
