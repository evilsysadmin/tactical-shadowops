// Nights where nothing is taken and nobody should ever know. A deed is done by
// hand in one place or several; when there is only one dose, the place matters.
export const DEEDS=Object.freeze({
 poison:Object.freeze({label:'El último café',mark:'TAZA',act:'Echar las gotas',spot:'Taza',done:'Gotas echadas',hands:'gotas en la taza de',ask:'Echad las gotas en su taza. Solo hay para una, y hay varias: ',result:'Veneno'}),
 bug:Object.freeze({label:'Micrófonos',mark:'MICRO',act:'Colocar el micro',spot:'Sitio para el micro',done:'Micro colocado',hands:'micro colocado en',ask:'Dejad un micro en ',result:'Micros'}),
 scare:Object.freeze({label:'Un recado en la almohada',mark:'ALMOHADA',act:'Dejar el recado',spot:'Almohada',done:'Recado dejado',hands:'recado dejado en',ask:'Dejad el recado en la almohada de ',result:'Recado'}),
 photo:Object.freeze({label:'Solo una foto',mark:'FOTO',act:'Hacer la foto',spot:'Lo que hay que fotografiar',done:'Foto hecha',hands:'foto hecha en',ask:'Fotografiad lo que hay en ',result:'Fotos'}),
 giveback:Object.freeze({label:'Devolverlo',mark:'SU SITIO',act:'Dejarlo en su sitio',spot:'De donde salió',done:'Devuelto',hands:'devuelto a su sitio en',ask:'Devolvedlo a su sitio en ',result:'Devolución'}),
 swap:Object.freeze({label:'Dar el cambiazo',mark:'ORIGINAL',act:'Dar el cambiazo',spot:'El original',done:'Copia en su sitio',hands:'cambiazo hecho en',ask:'Llevaos el original y dejad la copia en ',result:'Cambiazo'}),
 plant:Object.freeze({label:'El regalo',mark:'CAJÓN',act:'Dejar el arma',spot:'Su cajón',done:'Regalo entregado',hands:'arma guardada en',ask:'Dejad el arma de anoche en ',result:'Regalo'}),
 accident:Object.freeze({label:'Un accidente',mark:'COCHE',act:'Aflojar los frenos',spot:'Su coche',done:'Frenos tocados',hands:'frenos aflojados en',ask:'Aflojad los frenos del coche de ',result:'Accidente'}),
 safe:Object.freeze({label:'La caja fuerte',mark:'CAJA FUERTE',act:'Girar la rueda',spot:'Caja fuerte',done:'Abierta y vacía',hands:'caja abierta en',ask:'Abrid sin prisa ni explosivos la caja fuerte de ',result:'Caja fuerte'}),
 party:Object.freeze({label:'Una fiesta elegante',mark:'JOYA',act:'Guardárselo en el bolso',spot:'Lo que brilla',done:'Solo queda el cojín',hands:'en el bolso, de',ask:'Vais de invitados y sin armas. Salid con lo que hay en ',result:'Fiesta'}),
 mole:Object.freeze({label:'El topo',mark:'TAQUILLA',own:'SU TAQUILLA',seek:'LA TAQUILLA DEL TOPO',act:'Dejar los recibos',spot:'Taquilla',done:'Recibos dentro',hands:'recibos en la taquilla de',ask:'Dejad los recibos en la taquilla de quien habla de más. Las hay en ',right:'En su taquilla. Mañana darán con él',wrong:'No era su taquilla',result:'Topo'}),
 clean:Object.freeze({label:'Borrar la noche de otros',mark:'RASTRO',act:'Limpiar el rastro',spot:'Rastro de otros',done:'Limpio',hands:'limpio en',ask:'Borrad lo que otros dejaron en ',result:'Limpieza'})
});
export const ownOf=plan=>deedOf(plan).own??'SU TAZA';
// Rooms are named with their article: «de» and «el» meet often.
export const joined=text=>text.replace(/\bde el /g,'del ');
export const deedOf=plan=>typeof plan?.deed==='string'&&Object.hasOwn(DEEDS,plan.deed)?DEEDS[plan.deed]:null;
const list=words=>words.length<2?words.join(''):words.slice(0,-1).join(', ')+' y '+words.at(-1);
// One dose: any place ends the errand, only one of them is right.
export const validErrand=(plan,places)=>!!deedOf(plan)&&places(plan.charges)&&(plan.right===undefined||plan.charges.length>1&&plan.charges.some(c=>c.id===plan.right)&&typeof plan.tell==='string'&&typeof plan.hint==='string');
export const errandDone=(plan,spots)=>plan.right?spots.some(c=>c.hacked):spots.every(c=>c.hacked);
export const errandRight=(plan,spots)=>!plan.right||spots.some(c=>c.hacked&&c.id===plan.right);
export const errandObjective=(plan,spots)=>errandDone(plan,spots)?'HECHO · SALID SIN RUIDO':plan.right?deedOf(plan).seek??'SU TAZA':deedOf(plan).mark+' '+spots.filter(c=>c.hacked).length+'/'+spots.length;
export const errandAsks=(plan,rooms,exitRoom)=>({objective:joined(deedOf(plan).ask+list(rooms)+'.'+(plan.right?' '+plan.hint:'')),extraction:'Salid los dos por '+exitRoom+'. Nadie debe saber que habéis estado.'});
export const errandRequirement=plan=>deedOf(plan).label+(plan.right?': la suya y no otra':plan.charges.length>1?': los '+plan.charges.length+' sitios':'');
export const errandResult=(plan,spots,success)=>[deedOf(plan).result,!errandDone(plan,spots)?'Sin hacer':plan.right?(errandRight(plan,spots)?deedOf(plan).right??'En su taza. Mañana será un infarto':deedOf(plan).wrong??'No era su taza'):spots.length>1?spots.length+' de '+spots.length:'Hecho',success&&errandDone(plan,spots)&&errandRight(plan,spots)];
// A lock that gives one number at a time: each try takes its own while.
export const turnWheel=spot=>{if(!Number.isSafeInteger(spot?.steps)||spot.steps<2)return 0;spot.turned=(Number.isSafeInteger(spot.turned)?spot.turned:0)+1;return Math.max(0,spot.steps-spot.turned);};
// Nobody robbed anything, so the paper has to fill the page with something else.
const DULL=Object.freeze([
 {headline:'Una noche sin novedad',lead:'La policía municipal atendió anoche dos avisos: un gato en un tejado y un vecino que confundió a otro vecino con un ladrón.',quote:'«El gato bajó solo.» Un agente.'},
 {headline:'Las palomas ganan otra vez',lead:'El ayuntamiento retiró anoche las redes de la plaza. Las palomas han vuelto antes que los operarios.',quote:'«Nos miran mal.» Un jardinero.'},
 {headline:'Se busca dueño para un paraguas',lead:'Apareció anoche en una parada de autobús. Es negro, está seco y nadie lo ha reclamado, pese a la lluvia de la semana pasada.',quote:'«Es un buen paraguas.» La conductora.'}]);
export const dullNews=n=>DULL[Math.abs(n)%DULL.length];
// Days later, among the small print. The wrong cup makes the page as well.
export const wreck=n=>['Un vehículo se sale de la carretera en una curva que su dueño conocía bien. Los frenos, dicen en el taller, eran viejos.','Un conocido intermediario pierde la vida al volante. Había discutido con mucha gente, pero no con el coche.'][Math.abs(n)%2];
export const obituary=(right,n)=>right?['Fallece de un infarto un conocido propietario de la zona. Había desayunado como siempre.','Muere de repente, a los 61 años, un empresario muy querido por quienes le debían dinero. El médico habla del corazón.'][Math.abs(n)%2]:'Fallece de un infarto un empleado doméstico de 34 años. Su patrón, muy afectado, ha dejado el café.';
