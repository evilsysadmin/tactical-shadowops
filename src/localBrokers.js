import {CONTACTS,contactIn} from './cityContacts.js';
import {SIDE_JOBS} from './mercenarySideJobs.js';
// One counter per town. You meet them by turning up for a job, and
// they remember you; to deal you have to be standing in front of them.
// Fictional people, prices and stock.
const here=(id,cities,extra)=>{
 const {name}=CONTACTS[cities[0]];
 return {id,name,cities,local:true,how:'Pásate por '+cities[0],
  known:w=>(w?.brokerTies?.[id]?.trust??0)>0||cities.some(c=>w?.away?.city===c||!!contactIn(w?.mercenary,c,SIDE_JOBS)),
  blind:true,condition:[40,74],shelf:[2,3],ammo:['surplus','standard'],boxes:[2,3],markup:1.1,ammoMarkup:1,adjust:()=>1,pays:1,buys:()=>true,refuses:'«Eso no lo quiero ni regalado.»',bargain:'El dueño se ha ido sin avisar.',warm:'«Pasa. A ti te enseño lo de atrás.»',...extra};
};
export const LOCAL_BROKERS=Object.freeze([
 here('colette',['Perpiñán'],{blades:['navaja'],trade:'Hierro de frontera',greet:'«Dámelas. Mañana están en Marsella.»',quirk:'Lo que no pasa la aduana se queda en su garaje.',weapons:['mab-d','fn1910','sw-10','zabala-12','baby-25','star-s']}),
 here('legrec',['Marsella'],{appraises:{card:1.2,phone:.9},trade:'Género del puerto',greet:'«Por eso, esto. Y no me has visto.»',quirk:'Todo le llega por mar y algo oxidado.',weapons:['mab-d','beretta-70','python-357','zabala-12','uzi','sw-36'],condition:[35,68],markup:1}),
 here('klaus',['Basilea','Luxemburgo'],{appraises:{watch:1.35},trade:'Piezas alemanas',greet:'«Precio justo. Justo para mí.»',quirk:'Pocas piezas, limpias y caras. No regatea.',weapons:['p38','luger','ppk','p226','usp','mp5','p99','usp-compact'],accessories:['rotex-46','obsidian-9'],condition:[70,90],blind:false,shelf:[1,2],ammo:['standard'],markup:1.3,ammoMarkup:1.15}),
 here('ciro',['Nápoles'],{appraises:{watch:1.1,card:1.1},blades:['navaja'],trade:'Hierro de familia',greet:'«Aquí nada se tira, muchacho.»',quirk:'Italianas de toda la vida. Las suyas y las de sus primos.',weapons:['beretta-70','beretta-81','beretta-84','beretta-950','beretta-92fs-22','zabala-12','px4']}),
 here('goran',['Belgrado'],{blades:['cuchillo','machete'],trade:'Restos de guerra',greet:'«Si dispara, la compro. Si no, también.»',quirk:'Fusiles y pistolas del Este, por cajas.',weapons:['zastava-70','tt33','cz82','cz52','ppsh','vz58','ak47','cz-p10'],accessories:['pbs-1','skorpion-can'],condition:[42,70],ammoMarkup:.8,boxes:[3,4]}),
 here('yusuf',['Estambul'],{appraises:{phone:1.1,watch:1.2,card:.9},blades:['cuchillo'],trade:'Trastienda del bazar',greet:'«Té primero. Luego, el hierro.»',quirk:'De todo un poco. El precio sube si tienes prisa.',weapons:['makarov','webley','llama-38','cz75','uzi','p38']}),
 here('samir',['Dubái'],{appraises:{watch:1.3},trade:'Favores caros',greet:'«Un favor. Barato, pero un favor.»',quirk:'Material moderno, casi nuevo. Se paga.',weapons:['glock19','p320','mp5','five-seven','hk45','cpw','fn509','p365'],condition:[82,96],blind:false,shelf:[1,3],ammo:['standard'],markup:1.4,ammoMarkup:1.25}),
 here('maureen',['Londres'],{appraises:{watch:1.4,card:1.1},trade:'Casa de empeños',greet:'«Cariño, yo solo vendo relojes. Ciérrame la puerta.»',quirk:'Revólveres de otra época y poca cosa más: allí casi nadie tiene.',weapons:['webley','sw-36','sw-10','hipower','baby-25','ppk'],condition:[45,72],shelf:[1,2],markup:1.35,ammoMarkup:1.3}),
 here('lek',['Bangkok'],{appraises:{phone:1.4},blades:['cuchillo','machete'],trade:'Reparaciones',greet:'«Yo arreglo cosas. Esto también es una cosa.»',quirk:'Entre móviles abiertos siempre hay una caja que pesa más.',weapons:['m1911','hipower','cz75','detective','uzi','makarov'],condition:[42,74]}),
 here('tano',['Buenos Aires'],{appraises:{phone:1.2,watch:1,card:.9},blades:['cuchillo'],trade:'Compraventa',greet:'«Dejala ahí. Te doy lo que hay.»',quirk:'Bersas, Ballester y algún calibre gordo.',weapons:['bersa-380','ballester','hipower','taurus-82','m1911','llama-38']}),
 here('rosa',['Asunción'],{appraises:{phone:1.2},blades:['machete','navaja'],trade:'Puesto de mercado',greet:'«Traé nomás, mi hijo.»',quirk:'Debajo de la yerba siempre hay algo.',weapons:['taurus-82','bersa-380','sw-10','detective','zabala-12','ballester'],markup:.95})
]);
