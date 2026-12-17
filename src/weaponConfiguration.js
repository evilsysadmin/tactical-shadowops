// Game-only configuration tokens. These are abstract progression choices,
// not cartridge specifications, physical compatibility or conversion advice.
// Factory keeps the existing game balance until an explicit configuration.
export const GAME_CALIBER_PROFILES=Object.freeze([
 Object.freeze({id:'factory',label:'De serie'}),
 Object.freeze({id:'light',label:'Ligero'}),
 Object.freeze({id:'service',label:'Servicio'}),
 Object.freeze({id:'heavy',label:'Pesado'})
]);
export const GAME_MAGAZINE_PROFILES=Object.freeze([
 Object.freeze({id:'factory',label:'De serie'}),
 Object.freeze({id:'compact',label:'Compacto'}),
 Object.freeze({id:'extended',label:'Ampliado'})
]);
const calibers=new Set(GAME_CALIBER_PROFILES.map(p=>p.id));
const magazines=new Set(GAME_MAGAZINE_PROFILES.map(p=>p.id));
export const DEFAULT_WEAPON_CONFIGURATION=Object.freeze({version:1,caliber:'factory',magazine:'factory'});
export function validWeaponConfiguration(value){
 return !!value&&typeof value==='object'&&!Array.isArray(value)&&
  Object.keys(value).sort().join(',')==='caliber,magazine,version'&&
  value.version===1&&calibers.has(value.caliber)&&magazines.has(value.magazine);
}
// Unanalysed serials never expose a configuration, even if a save contains it.
export function visibleWeaponConfiguration(unit){
 if(!unit||unit.identified===false)return null;
 if(unit.configuration===undefined)return {...DEFAULT_WEAPON_CONFIGURATION};
 return validWeaponConfiguration(unit.configuration)?{...unit.configuration}:null;
}
export function sameWeaponConfiguration(a,b){
 return validWeaponConfiguration(a)&&validWeaponConfiguration(b)&&a.caliber===b.caliber&&a.magazine===b.magazine;
}

// Shared read-only UI wording. Callers must gate unidentified units before formatting.
export function weaponConfigurationLabel(configuration){
 if(!validWeaponConfiguration(configuration))return 'Configuración no disponible';
 if(configuration.caliber==='factory'&&configuration.magazine==='factory')return 'Configuración de serie';
 const profile=GAME_CALIBER_PROFILES.find(p=>p.id===configuration.caliber).label;
 const magazine=GAME_MAGAZINE_PROFILES.find(p=>p.id===configuration.magazine).label;
 return 'Perfil de juego: '+profile+' · Cargador: '+magazine+' · No activo en combate';
}
