import {weaponDefinition} from './loadout.js';

// Representative catalogue variants, not measurements of an individual unit.
// Raven dimensions: https://americanhistory.si.edu/collections/object/nmah_1115559
// Raven approximate weight: https://s3.amazonaws.com/NARAprodstorage/lz/presidential-libraries/clinton/systematic/2016/2016-0931-S/42-t-7367474-20160931S-018-004-2018.pdf
// Rossi 68/2: https://americanhandgunner.com/1984issues/HSO84.pdf
// Škorpion vz. 61: https://www.czfirearms.com/en-us/news/skorpion-9x19-aka-the-evo-2
// Beretta 92 FS: https://dam.beretta.com/content/dam/beretta/manuals/pistols/92-series/C60373%20003%20ING%20A4.cleaned.pdf
// G17 Gen5: https://us.glock.com/en/products/law-enforcement/pistols/g17-gen5
// P226: https://www.sigsauer.com/pub/media/sigsauer/resources/SIG_ClassicMiniManual_8501154Rev03_LR.pdf
// FN P90: https://fnherstal.com/app/uploads/Technical-Data_fnp90.pdf
const DETAILS=Object.freeze({
 'zabala-12':Object.freeze({length:'Recortada',weight:'Desconocido',variant:'Paralela · cañones recortados'}),
 kyonshang:Object.freeze({length:'12,2 cm',weight:'≈ 425 g',variant:'MP-25'}),
 'torque-38':Object.freeze({length:'17,1 cm',weight:'≈ 652 g',variant:'68/2'}),
 'rata-9':Object.freeze({length:'27 cm plegada',weight:'≈ 1,3 kg',variant:'vz. 61',introduced:'1961'}),
 sidearm:Object.freeze({length:'21,7 cm',weight:'≈ 975 g',variant:'92 FS · descargada'}),
 'beretta-92fs-22':Object.freeze({length:'Desconocida',weight:'Desconocido',variant:'92 FS · kit .22 LR'}),
 glock17:Object.freeze({length:'20,2 cm',weight:'≈ 630 g',variant:'G17 Gen5 · sin cargador'}),
 'glock17-22':Object.freeze({length:'Desconocida',weight:'Desconocido',variant:'G17 Gen5 · kit .22 LR'}),
 p226:Object.freeze({length:'19,6 cm',weight:'≈ 964 g',variant:'P226 de aleación · con cargador'}),
 p90:Object.freeze({length:'50,5 cm',weight:'≈ 2,8 kg',variant:'P90 estándar · cargador vacío'})
});

export function weaponReferenceDetails(id){
 const model=weaponDefinition(id);if(!model)return null;
 const ref=Object.hasOwn(DETAILS,id)?DETAILS[id]:null;
 return {caliber:model.caliber??'Desconocido',length:ref?.length??'Desconocida',weight:ref?.weight??'Desconocido',variant:ref?.variant??null,introduced:ref?.introduced??null,manufactured:'Desconocida'};
}
