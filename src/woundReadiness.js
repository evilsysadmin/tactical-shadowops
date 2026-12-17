// Fictional RPG balance: living operatives recover one fewer AP below their
// critical health threshold. Vanguard training delays the penalty, not damage.
export function woundApThreshold(skills){
 return Number.isFinite(skills?.resistance)&&skills.resistance>=65?15:25;
}
export function woundApPenalty(a){
 return Number.isFinite(a?.hp)&&Number.isFinite(a?.maxHp)&&a.hp>0&&a.maxHp>0&&a.hp*100<=a.maxHp*woundApThreshold(a.skills)?1:0;
}
export function roundActionPoints(a){
 return Math.max(0,a.apMax-woundApPenalty(a));
}
