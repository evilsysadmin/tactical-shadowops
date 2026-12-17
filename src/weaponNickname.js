// Cosmetic player-authored label; no effect on identification or model.
export function normalizeWeaponNickname(value){
 if(typeof value!=='string'||/[\p{Cc}\p{Cf}]/u.test(value))return null;
 const name=value.trim().normalize('NFC');
 return name.length<=32?name:null;
}
export function validWeaponNickname(value){return typeof value==='string'&&value.length>0&&normalizeWeaponNickname(value)===value;}
