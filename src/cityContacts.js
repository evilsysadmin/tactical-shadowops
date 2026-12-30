import {jobSite} from './worldMap.js';
import {weaponReferenceValue} from './armoryEconomy.js';
// Somebody in town who takes iron off your hands, no questions and no mercy.
// A first job well done there is what opens the door.
const who=(name,line)=>Object.freeze({name,line});
export const CONTACTS=Object.freeze({
 'Madrid':who('La Chata','«Trae p’acá. Y no me cuentes nada.»'),
 'Perpiñán':who('Colette','«Dámelas. Mañana están en Marsella.»'),'Marsella':who('Le Grec','«Por eso, esto. Y no me has visto.»'),
 'Basilea':who('Klaus','«Precio justo. Justo para mí.»'),'Luxemburgo':who('Klaus','«He venido en coche. Se descuenta.»'),
 'Nápoles':who('Don Ciro','«Aquí nada se tira, muchacho.»'),'Belgrado':who('Goran','«Si dispara, la compro. Si no, también.»'),
 'Estambul':who('Yusuf','«Té primero. Luego, el hierro.»'),'Dubái':who('Samir','«Un favor. Barato, pero un favor.»'),
 'Londres':who('Maureen','«Cariño, yo solo vendo relojes. Ciérrame la puerta.»'),'Bangkok':who('Lek','«Yo arreglo cosas. Esto también es una cosa.»'),
 'Buenos Aires':who('El Tano','«Dejala ahí. Te doy lo que hay.»'),'Asunción':who('Ña Rosa','«Traé nomás, mi hijo.»')
});
export const CONTACT_PAYS=.22,TRACED_PAYS=.5;
export function contactIn(state,city,jobs){
 if(!Object.hasOwn(CONTACTS,city))return null;
 return jobs.some(j=>state?.closed?.[j.id]?.success===true&&jobSite(j)?.city===city)?CONTACTS[city]:null;
}
// Worn iron is worth less, and iron with a history, half of that.
export function contactPrice(gun){
 const value=weaponReferenceValue(gun.model)??(gun.model==='kyonshang'?20:0);
 return Math.max(1,Math.floor(value*CONTACT_PAYS*(.4+.6*(gun.condition??50)/100)*(gun.traced?TRACED_PAYS:1)));
}
