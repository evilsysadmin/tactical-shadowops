// Reference identity for artwork and dossiers, never for simulation calculations.
// Family-level entries deliberately do not invent a generation or subvariant.
const reference=(manufacturer,model,kind,scope,source)=>Object.freeze({manufacturer,model,kind,scope,source});
export const WEAPON_REFERENCES=Object.freeze({
 service:reference('GLOCK','G18','Pistola','modelo','https://eu.glock.com/en/products/pistols/g18'),
 sidearm:reference('Beretta','92 FS','Pistola','modelo','https://www.beretta.com/content/dam/beretta-usa/user-manuals/90-Series-operators-manual-rev-0003.pdf'),
 'beretta-92fs-22':reference('Beretta','92 FS · .22 LR','Pistola','modelo','https://www.beretta.com/content/dam/beretta-usa/user-manuals/90-Series-operators-manual-rev-0003.pdf'),
 kyonshang:reference('Raven Arms','MP-25','Pistola','modelo','https://www.routledge.com/rsc/downloads/Cartridges_and_Firearm_Identification_-_Chapter_1.pdf'),
 glock17:reference('GLOCK','G17 Gen5','Pistola','modelo','https://us.glock.com/en/products/law-enforcement/pistols/g17-gen5'),
 'glock17-22':reference('GLOCK','G17 Gen5 · .22 LR','Pistola','modelo','https://www.advantagearms.com/mm5/merchant.mvc?Screen=CTGY&Category_Code=FitTable'),
 p226:reference('SIG SAUER','P226','Pistola','familia','https://www.sigsauer.com/media/sigsauer/resources/SOF_PistolRifle_Section.pdf'),
 usp:reference('Heckler & Koch','USP','Pistola','familia','https://www.heckler-koch.com/en/Products/Hunting%20and%20Sport/Pistols/USP'),
 mp5:reference('Heckler & Koch','MP5','Subfusil','familia','https://www.heckler-koch.com/en/Products/Military%2520and%2520Law%2520Enforcement/Submachine%2520guns/MP5'),
 'veil-4':reference('Heckler & Koch','MP5K','Subfusil','modelo','https://www.heckler-koch.com/en/Products/Military%2520and%2520Law%2520Enforcement/Submachine%2520guns/MP5'),
 uzi:reference('IMI / IWI','UZI','Subfusil','familia','https://iwi.net/uzi-submachine-gun/'),
 p90:reference('FN Herstal','FN P90','Arma de defensa personal','familia','https://fnherstal.com/en/defence/portable-weapons/fn-p90/'),
 mp7:reference('Heckler & Koch','MP7','Arma de defensa personal','familia','https://www.heckler-koch.com/en/Products/Military%20and%20Law%20Enforcement/Submachine%20guns/MP7'),
 // Street iron: decades-old cheap guns. The game uses the model's identity, never its specifications.
 'cobre-9':reference('Jennings Firearms','J-22','Pistola','modelo','https://en.wikipedia.org/wiki/Jennings_Firearms'),
 'torque-38':reference('Amadeo Rossi','Revólveres .38 Special','Revólver','familia','https://en.wikipedia.org/wiki/Amadeo_Rossi'),
 'rata-9':reference('Česká zbrojovka','Škorpion vz. 61','Subfusil','modelo','https://en.wikipedia.org/wiki/%C5%A0korpion_vz._61'),
 'star-bm':reference('Star Bonifacio Echeverría','BM','Pistola','modelo','https://en.wikipedia.org/wiki/Star_Bonifacio_Echeverria'),
 'beretta-81':reference('Beretta','Serie 81 (Cheetah)','Pistola','familia','https://en.wikipedia.org/wiki/Beretta_Cheetah'),
 'zabala-12':reference('Zabala Hermanos','Paralela recortada','Escopeta','familia','https://en.wikipedia.org/wiki/Double-barreled_shotgun'),
 r870:reference('Remington Arms','870','Escopeta de corredera','familia','https://en.wikipedia.org/wiki/Remington_Model_870'),
 ak47:reference('Kaláshnikov','AK-47 / AKM','Fusil de asalto','familia','https://en.wikipedia.org/wiki/AK-47'),
 tt33:reference('Arsenal de Tula','TT-33','Pistola','modelo','https://en.wikipedia.org/wiki/TT_pistol'),
 makarov:reference('Izhevsk','Makarov PM','Pistola','modelo','https://en.wikipedia.org/wiki/Makarov_pistol'),
 'beretta-950':reference('Beretta','Beretta 950','Pistola','modelo','https://en.wikipedia.org/wiki/Beretta_950'),
 'baby-25':reference('Browning','Baby Browning','Pistola','modelo','https://en.wikipedia.org/wiki/Baby_Browning'),
 'ppk':reference('Walther','Walther PPK','Pistola','modelo','https://en.wikipedia.org/wiki/Walther_PP'),
 'sw-10':reference('Smith & Wesson','Model 10','Revólver','modelo','https://en.wikipedia.org/wiki/Smith_%26_Wesson_Model_10'),
 'detective':reference('Colt','Detective Special','Revólver','modelo','https://en.wikipedia.org/wiki/Colt_Detective_Special'),
 'cz82':reference('Česká zbrojovka','CZ 82','Pistola','modelo','https://en.wikipedia.org/wiki/CZ_82'),
 'aps':reference('Arsenal de Tula','Stechkin APS','Pistola automática','modelo','https://en.wikipedia.org/wiki/Stechkin_automatic_pistol'),
 'cz52':reference('Česká zbrojovka','CZ 52','Pistola','modelo','https://en.wikipedia.org/wiki/CZ_52'),
 'ppsh':reference('URSS','PPSh-41','Subfusil','modelo','https://en.wikipedia.org/wiki/PPSh-41'),
 'ruger-57':reference('Ruger','Ruger-57','Pistola','modelo','https://en.wikipedia.org/wiki/Ruger-57'),
 'ucp':reference('Heckler & Koch','HK UCP','Pistola','modelo','https://en.wikipedia.org/wiki/Heckler_%26_Koch_UCP'),
 'cpw':reference('ST Kinetics','CPW','Subfusil','modelo','https://en.wikipedia.org/wiki/ST_Kinetics_CPW'),
 'm4a1':reference('Colt','M4A1','Fusil','modelo','https://en.wikipedia.org/wiki/M4_carbine'),
 'g36c':reference('Heckler & Koch','HK G36C','Fusil','modelo','https://en.wikipedia.org/wiki/Heckler_%26_Koch_G36'),
 'sks':reference('Arsenal de Tula','SKS','Carabina','modelo','https://en.wikipedia.org/wiki/SKS'),
 'vz58':reference('Česká zbrojovka','vz. 58','Fusil','modelo','https://en.wikipedia.org/wiki/Vz._58'),
 'spas12':reference('Franchi','SPAS-12','Escopeta','modelo','https://en.wikipedia.org/wiki/Franchi_SPAS-12'),
 'five-seven':reference('FN Herstal','FN Five-seveN','Pistola','modelo','https://en.wikipedia.org/wiki/FN_Five-seven'),
 'scar-l':reference('FN Herstal','FN SCAR-L','Fusil de asalto','familia','https://en.wikipedia.org/wiki/FN_SCAR')
});
export function weaponReference(id){return typeof id==='string'&&Object.hasOwn(WEAPON_REFERENCES,id)?WEAPON_REFERENCES[id]:null;}
// Named real-world art references for future catalog entries, not universal
// equipment compatibility or replacement names for the existing abstract slots.
export const EQUIPMENT_ART_REFERENCES=Object.freeze({
 suppressor:reference('B&T','PRINT-X Impuls-XM','Silenciador','modelo','https://bt-ag.ch/en/downloads/'),
 optic:reference('Aimpoint','Micro T-2','Óptica de punto rojo','modelo','https://www.aimpoint.com/products/micro-t-2-2-moa-red-dot-reflex-sight-with-standard-mount-for-weaver-picatinny/'),
 'extended-mag':reference('GLOCK','Cargadores GLOCK','Cargador','familia','https://eu.glock.com/en/Technology/Magazines'),
 gloves:reference('Mechanix Wear','The Original Covert','Guantes','modelo','https://www.mechanix.com/gb-en/gloves/collections/the-original/MG-55.html'),
 headlamp:reference('Petzl','TACTIKKA','Linterna frontal','familia','https://www.petzl.com/IN/en/Professional/News/2019-7-15/Why-you-can-always-count-on-TACTIKKA-headlamps')
});
export function equipmentArtReference(id){return typeof id==='string'&&Object.hasOwn(EQUIPMENT_ART_REFERENCES,id)?EQUIPMENT_ART_REFERENCES[id]:null;}
