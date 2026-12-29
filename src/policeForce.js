// Who comes when somebody calls depends on the town. Looks and names only: every
// force fights the same. The page plays one mission at a time, so one is set.
const force=(name,short,...looks)=>Object.freeze({name,short,looks:Object.freeze(looks)});
const ANY=force('La policía','POLICÍA','police_officer','police_officer_b');
const LOCAL=force('La Policía Local','POLICÍA LOCAL','police_urbana','police_officer_b'),FRENCH=force('La Gendarmerie','GENDARMERIE','police_gendarme','police_gendarme','police_officer_b');
const FORCES=Object.freeze({
 'Barcelona':force("Los Mossos d'Esquadra",'MOSSOS','police_mossos','police_urbana','police_mossos'),'Valencia':LOCAL,'Marbella':LOCAL,
 'Perpiñán':FRENCH,'Marsella':FRENCH,'Nápoles':force('Los Carabinieri','CARABINIERI','police_carabiniere'),
 'Dubái':force('La policía de Dubái','POLICÍA','police_gulf'),'Buenos Aires':force('La Policía de la Ciudad','POLICÍA','police_porteno','police_officer_b')
});
export const forceOf=city=>typeof city==='string'&&Object.hasOwn(FORCES,city)?FORCES[city]:ANY;
export const POLICE_LOOKS=Object.freeze([...new Set([ANY,...Object.values(FORCES)].flatMap(f=>f.looks))]);
let current=ANY;
export const setPoliceForce=city=>{current=forceOf(city);return current;};
export const policeForce=()=>current;
