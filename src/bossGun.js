import {BOSS_PRIZES,isUnderworld} from './enemyProfiles.js';
// The boss of the first warehouse had his letters cut into the slide. Nothing
// extra is saved: the gun already remembers the night it was picked up.
export const BOSS_GUN=Object.freeze({job:'rook-warehouse',letters:'R. M.',owner:'Ramiro Maza'});
export function bossGun(wallet){
 const done=wallet?.mercenary?.closed?.[BOSS_GUN.job];
 if(done?.success!==true||!Number.isSafeInteger(done.run))return null;
 return (wallet.weaponInstances?.items??[]).filter(u=>u.salvageRun===done.run&&BOSS_PRIZES.includes(u.model)).sort((a,b)=>BOSS_PRIZES.indexOf(b.model)-BOSS_PRIZES.indexOf(a.model)||a.serial-b.serial)[0]??null;
}
export const engraving=(unit,wallet)=>unit&&bossGun(wallet)?.serial===unit.serial?BOSS_GUN.letters:null;
export const bossGunWord=(broker,wallet)=>broker==='chata'&&bossGun(wallet)?'«Esas letras… Eso era de '+BOSS_GUN.owner+'. Dámela y esta noche es chatarra. O paséala por ahí, si os gusta que os miren.»':null;
// Street crews know that gun. Whoever carries it gets one remark a night.
export function bossGunCarrier(wallet){
 const gun=bossGun(wallet),rows=wallet?.weaponDeployment?.run===wallet?.issued?wallet.weaponDeployment?.assignments:null;
 return gun&&rows?Object.keys(rows).find(name=>Object.values(rows[name]??{}).includes(gun.serial))??null:null;
}
const KNOWN=['¡Esa es la pistola de Ramiro!','¿De dónde has sacado eso? ¡Es de Ramiro!','¡Son los que le quitaron el hierro a Ramiro!'];
export const bossGunBark=(profileId,mode,seed=0)=>mode==='combat'&&isUnderworld(profileId)?KNOWN[Math.abs(Math.trunc(seed))%KNOWN.length]:null;
